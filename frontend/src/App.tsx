import { useState, useCallback, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { HearingHalf } from '@/components/HearingHalf'
import { DeafHalf } from '@/components/DeafHalf'
import { AboutContent } from '@/pages/About'
import { useCameraRecorder } from '@/components/CameraRecorder'
import { useAudioRecorder } from '@/components/AudioRecorder'
import { postSignToText, postTts, postSpeechToText, postTextToSigns } from '@/lib/api'
import type { SignToTextResponse, SignToken } from '@/lib/api'

export default function App() {
  // Prediction result from the last completed sign-to-text call.
  const [prediction, setPrediction] = useState<SignToTextResponse | null>(null)

  // TTS availability flag — false until /api/tts returns non-501.
  // Initialized false because the backend stub returns 501 until Phase 5.
  const [ttsAvailable, setTtsAvailable] = useState<boolean>(false)

  // Error message shown inline if the sign-to-text pipeline fails.
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Flow B state — transcript, sign tokens, player status.
  const [transcript, setTranscript] = useState<string>('')
  const [signTokens, setSignTokens] = useState<SignToken[] | null>(null)
  const [playerStatus, setPlayerStatus] = useState<'idle' | 'playing'>('idle')

  // Play an audio blob URL. Wrapped in useCallback because it's referenced
  // from handleBlobReady — keeps identity stable for clarity.
  const playAudio = useCallback((url: string) => {
    const audio = new Audio(url)
    const revoke = () => URL.revokeObjectURL(url)
    audio.addEventListener('ended', revoke, { once: true })
    audio.addEventListener('error', revoke, { once: true })
    audio.play().catch((e) => {
      console.warn('[App] Audio play() failed (browser autoplay policy):', e)
      revoke()
    })
  }, [])

  // Hidden debug fallback: Ctrl+Shift+U opens a file picker that posts a pre-recorded
  // .webm through the SAME pipeline as live camera. For defense day camera-fail backup.
  const uploadInputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toUpperCase() === 'U') {
        e.preventDefault()
        uploadInputRef.current?.click()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Called by useCameraRecorder after recording stops and Blob is assembled.
  // Main Flow A pipeline:
  //   1. POST blob to /api/sign-to-text
  //   2. Update prediction state (HearingHalf renders top-3)
  //   3. POST top-1 gloss to /api/tts; play audio or set ttsAvailable=false
  async function handleBlobReady(blob: Blob) {
    setErrorMsg(null)
    try {
      console.log('[App] Uploading blob to /api/sign-to-text, size:', blob.size)
      const result = await postSignToText(blob)
      console.log('[App] Prediction result:', result)
      setPrediction(result)

      if (result.top_k.length > 0) {
        const top1Gloss = result.top_k[0][0]
        const audioUrl = await postTts(top1Gloss)
        if (audioUrl) {
          setTtsAvailable(true)
          playAudio(audioUrl)
        } else {
          // TTS not yet available — HearingHalf shows "(TTS chưa sẵn sàng)".
          setTtsAvailable(false)
        }
      }
    } catch (err: any) {
      const msg = err?.message ?? 'Unknown error'
      console.error('[App] Sign-to-text pipeline failed:', err)
      setErrorMsg(`Lỗi: ${msg}`)
    } finally {
      setStatusIdle()
    }
  }

  const {
    videoRef,
    recordingStatus,
    toggleRecording,
    cameraError,
    setStatusIdle,
  } = useCameraRecorder(handleBlobReady)

  // Flow B pipeline: mic → /api/speech-to-text → /api/text-to-signs → player.
  async function handleAudioBlobReady(blob: Blob) {
    setTranscript('')
    setSignTokens(null)
    setPlayerStatus('idle')
    try {
      console.log('[App] Flow B: posting audio blob, size:', blob.size)
      const speechResult = await postSpeechToText(blob)
      console.log('[App] Transcription:', speechResult.text, 'latency:', speechResult.latency_ms, 'ms')
      setTranscript(speechResult.text)

      if (!speechResult.text.trim()) {
        console.log('[App] Empty transcription; skipping text-to-signs call')
        setMicAudioStatusIdle()
        return
      }

      const signsResult = await postTextToSigns(speechResult.text)
      console.log('[App] Tokens:', signsResult.tokens)
      setSignTokens(signsResult.tokens)
      setPlayerStatus('playing')
    } catch (err: any) {
      console.error('[App] Flow B pipeline failed:', err)
      setTranscript('Lỗi nhận dạng giọng nói')
    } finally {
      setMicAudioStatusIdle()
    }
  }

  const {
    micStatus,
    toggleMicRecording,
    micError,
    setMicStatusIdle: setMicAudioStatusIdle,
  } = useAudioRecorder(handleAudioBlobReady)

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-background">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border shrink-0">
        <span className="text-lg font-bold tracking-tight">SignBridge VN</span>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" data-testid="about-link">
              Giới thiệu
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Về SignBridge VN</DialogTitle>
              <DialogDescription className="sr-only">
                Thông tin về ứng dụng SignBridge VN: độ chính xác mô hình, nguồn dữ liệu và giới hạn.
              </DialogDescription>
            </DialogHeader>
            <AboutContent />
          </DialogContent>
        </Dialog>
      </header>

      {/* Camera permission error — shown inline, no toast library */}
      {cameraError && (
        <div
          data-testid="camera-error"
          className="px-6 py-2 bg-destructive/10 text-destructive text-sm text-center"
        >
          Camera lỗi: {cameraError}
        </div>
      )}

      {/* Backend pipeline error */}
      {errorMsg && (
        <div
          data-testid="api-error"
          className="px-6 py-2 bg-destructive/10 text-destructive text-sm text-center"
        >
          {errorMsg}
        </div>
      )}

      {/* Mic permission error */}
      {micError && (
        <div
          data-testid="mic-error"
          className="px-6 py-2 bg-destructive/10 text-destructive text-sm text-center"
        >
          Mic lỗi: {micError}
        </div>
      )}

      {/* Split screen body */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* TOP HALF — rotated 180° so hearing person reads it from across the table */}
        <div
          data-testid="hearing-half"
          className="flex-1 border-b border-border overflow-hidden"
          style={{ transform: 'rotate(180deg)' }}
        >
          <HearingHalf
            prediction={prediction}
            ttsAvailable={ttsAvailable}
            onMicClick={toggleMicRecording}
            micStatus={micStatus}
          />
        </div>

        {/* BOTTOM HALF — normal orientation for the deaf person */}
        <div
          data-testid="deaf-half"
          className="flex-1 overflow-hidden"
        >
          <DeafHalf
            videoRef={videoRef}
            recordingStatus={recordingStatus}
            onToggleRecording={toggleRecording}
            transcript={transcript}
            signTokens={signTokens}
            onPlayerComplete={() => setPlayerStatus('idle')}
          />
        </div>

      </div>

      <input
        ref={uploadInputRef}
        type="file"
        accept="video/webm"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) {
            e.target.value = ''
            handleBlobReady(file)
          }
        }}
      />
    </div>
  )
}
