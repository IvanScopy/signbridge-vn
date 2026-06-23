import { useCallback, useEffect, useRef, useState } from 'react';
import {
  postSignToText,
  postSpeechToText,
  postTextToSigns,
  postTts,
} from '@/lib/api';
import type { SignToTextResponse, SignToken } from '@/lib/api';
import { useCameraRecorder } from '@/components/CameraRecorder';
import { useAudioRecorder } from '@/components/AudioRecorder';
import { useHistoryStore } from '@/lib/store';
import type { TranslatorState } from './SignInputPane';

/**
 * All translator state + handlers, lifted out of the page so Translator.tsx
 * stays under the 200 LOC component budget. Pipeline logic is preserved
 * verbatim from App.tsx with two additions: (1) persist TTS URL to state for
 * replay, (2) push successful translations to useHistoryStore.
 */
export function useTranslatorPipeline() {
  const addHistory = useHistoryStore((s) => s.add);

  // Flow A state
  const [prediction, setPrediction] = useState<SignToTextResponse | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsAvailable, setTtsAvailable] = useState<boolean>(false);
  const [flowAError, setFlowAError] = useState<string | null>(null);

  // Mirror ttsAudioUrl in a ref so async handlers revoke the CURRENT url, not a
  // stale closure value captured when the handler was created at render time.
  const ttsAudioUrlRef = useRef<string | null>(null);
  useEffect(() => {
    ttsAudioUrlRef.current = ttsAudioUrl;
  }, [ttsAudioUrl]);

  // Flow B state
  const [transcript, setTranscript] = useState<string>('');
  const [signTokens, setSignTokens] = useState<SignToken[] | null>(null);
  const [flowBError, setFlowBError] = useState<string | null>(null);

  const playAudio = useCallback((url: string) => {
    const audio = new Audio(url);
    audio.play().catch((e) => {
      console.warn('[Translator] Audio play() failed (browser autoplay policy):', e);
    });
  }, []);

  // Hidden debug fallback: Ctrl+Shift+U → file picker → run blob through pipeline.
  const uploadInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toUpperCase() === 'U') {
        e.preventDefault();
        uploadInputRef.current?.click();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // ============ FLOW A PIPELINE ============
  async function handleBlobReady(blob: Blob) {
    setFlowAError(null);
    if (ttsAudioUrlRef.current) URL.revokeObjectURL(ttsAudioUrlRef.current);
    setTtsAudioUrl(null);
    try {
      console.log('[Translator] Uploading blob to /api/sign-to-text, size:', blob.size);
      const result = await postSignToText(blob);
      console.log('[Translator] Prediction result:', result);
      setPrediction(result);

      if (result.top_k.length > 0) {
        const [top1Gloss, top1Conf] = result.top_k[0];

        addHistory({
          direction: 'sign-to-text',
          source: '(ký hiệu)',
          result: top1Gloss,
          confidence: top1Conf,
          durationSec: result.latency_ms / 1000,
        });

        const audioUrl = await postTts(top1Gloss);
        if (audioUrl) {
          setTtsAvailable(true);
          setTtsAudioUrl(audioUrl);
          playAudio(audioUrl);
        } else {
          setTtsAvailable(false);
        }
      }
    } catch (err: any) {
      const msg = err?.message ?? 'Unknown error';
      console.error('[Translator] Sign-to-text pipeline failed:', err);
      setFlowAError(`Lỗi: ${msg}`);
    } finally {
      setStatusIdle();
    }
  }

  // Re-run TTS for a gloss the user picked from the low-confidence candidate list.
  async function speakGloss(gloss: string) {
    try {
      if (ttsAudioUrlRef.current) URL.revokeObjectURL(ttsAudioUrlRef.current);
      const audioUrl = await postTts(gloss);
      if (audioUrl) {
        setTtsAvailable(true);
        setTtsAudioUrl(audioUrl);
        playAudio(audioUrl);
      } else {
        setTtsAvailable(false);
      }
    } catch (err) {
      console.warn('[Translator] speakGloss failed:', err);
    }
  }

  const { videoRef, recordingStatus, toggleRecording, cameraError, setStatusIdle } =
    useCameraRecorder(handleBlobReady);

  // ============ FLOW B PIPELINE ============
  async function handleAudioBlobReady(blob: Blob) {
    setFlowBError(null);
    setTranscript('');
    setSignTokens(null);
    try {
      console.log('[Translator] Flow B: posting audio blob, size:', blob.size);
      const speechResult = await postSpeechToText(blob);
      console.log(
        '[Translator] Transcription:',
        speechResult.text,
        'latency:',
        speechResult.latency_ms,
        'ms'
      );
      setTranscript(speechResult.text);

      if (!speechResult.text.trim()) {
        console.log('[Translator] Empty transcription; skipping text-to-signs call');
        setMicStatusIdle();
        return;
      }

      const signsResult = await postTextToSigns(speechResult.text);
      console.log('[Translator] Tokens:', signsResult.tokens);
      setSignTokens(signsResult.tokens);

      addHistory({
        direction: 'speech-to-sign',
        source: speechResult.text,
        result:
          signsResult.tokens.map((t) => t.word).join(' · ') || '(không có ký hiệu)',
        durationSec: speechResult.latency_ms / 1000,
      });
    } catch (err: any) {
      console.error('[Translator] Flow B pipeline failed:', err);
      // Surface via flowBError → ErrorState in SignOutputPane (not the transcript bubble).
      setFlowBError(err?.message ?? 'Lỗi nhận dạng giọng nói');
    } finally {
      setMicStatusIdle();
    }
  }

  const { micStatus, toggleMicRecording, micError, setMicStatusIdle } =
    useAudioRecorder(handleAudioBlobReady);

  // ============ DERIVED PER-FLOW STATE ============
  const flowAState: TranslatorState =
    recordingStatus === 'recording'
      ? 'recording'
      : recordingStatus === 'processing'
      ? 'processing'
      : prediction
      ? 'result'
      : 'idle';

  const flowBState: TranslatorState =
    micStatus === 'recording'
      ? 'recording'
      : micStatus === 'processing'
      ? 'processing'
      : signTokens
      ? 'result'
      : 'idle';

  function startOver() {
    setPrediction(null);
    setFlowAError(null);
    setTranscript('');
    setSignTokens(null);
    setFlowBError(null);
    if (ttsAudioUrlRef.current) URL.revokeObjectURL(ttsAudioUrlRef.current);
    setTtsAudioUrl(null);
    setTtsAvailable(false);
  }

  return {
    // Flow A
    videoRef,
    flowAState,
    prediction,
    ttsAudioUrl,
    ttsAvailable,
    flowAError,
    cameraError,
    toggleRecording,
    // Flow B
    flowBState,
    transcript,
    signTokens,
    flowBError,
    micError,
    toggleMicRecording,
    // Shared
    uploadInputRef,
    handleBlobReady,
    speakGloss,
    startOver,
  };
}
