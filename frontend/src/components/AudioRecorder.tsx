import { useRef, useState, useCallback, useEffect } from 'react'

type MicStatus = 'idle' | 'recording' | 'processing'

type UseAudioRecorderResult = {
  micStatus: MicStatus
  toggleMicRecording: () => void
  micError: string | null
  setMicStatusIdle: () => void
}

const PREFERRED_AUDIO_MIME = 'audio/webm;codecs=opus'
const FALLBACK_AUDIO_MIME = 'audio/webm'

function chooseAudioMime(): string {
  if (MediaRecorder.isTypeSupported(PREFERRED_AUDIO_MIME)) {
    console.log('[AudioRecorder] Using MIME:', PREFERRED_AUDIO_MIME)
    return PREFERRED_AUDIO_MIME
  }
  console.log('[AudioRecorder] Preferred MIME not supported, falling back to:', FALLBACK_AUDIO_MIME)
  return FALLBACK_AUDIO_MIME
}

export function useAudioRecorder(
  onBlobReady: (blob: Blob) => void
): UseAudioRecorderResult {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle')
  const [micError, setMicError] = useState<string | null>(null)

  const onBlobReadyRef = useRef(onBlobReady)
  useEffect(() => {
    onBlobReadyRef.current = onBlobReady
  }, [onBlobReady])

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  async function initMic(): Promise<MediaStream | null> {
    if (streamRef.current) return streamRef.current
    setMicError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      })
      streamRef.current = stream
      return stream
    } catch (err: any) {
      const msg = err?.message ?? 'Microphone permission denied'
      console.error('[AudioRecorder] getUserMedia(audio) failed:', err)
      setMicError(msg)
      return null
    }
  }

  const toggleMicRecording = useCallback(async () => {
    if (micStatus === 'recording') {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        setMicStatus('processing')
        mediaRecorderRef.current.stop()
      }
    } else if (micStatus === 'idle') {
      const stream = await initMic()
      if (!stream) return

      const mime = chooseAudioMime()
      const recorder = new MediaRecorder(stream, { mimeType: mime })
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime })
        console.log('[AudioRecorder] Recording stopped. Blob size:', blob.size, 'bytes')
        onBlobReadyRef.current(blob)
      }

      recorder.onerror = (e: any) => {
        console.error('[AudioRecorder] MediaRecorder error:', e)
        setMicStatus('idle')
      }

      recorder.start(250)
      setMicStatus('recording')
    }
  }, [micStatus])

  return {
    micStatus,
    toggleMicRecording,
    micError,
    setMicStatusIdle: () => setMicStatus('idle'),
  }
}
