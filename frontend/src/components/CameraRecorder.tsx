import { useRef, useState, useCallback } from 'react'

type RecordingStatus = 'idle' | 'recording' | 'processing'

type UseCameraRecorderResult = {
  videoRef: React.RefObject<HTMLVideoElement>
  recordingStatus: RecordingStatus
  toggleRecording: () => void
  // Error message if camera permission was denied or setup failed
  cameraError: string | null
  // Allows App.tsx to return 'processing' -> 'idle' after the async pipeline finishes.
  setStatusIdle: () => void
}

// Preferred MIME type per PROJECT_SPEC §5.3.
// Falls back to video/webm if the browser does not support vp8+opus codec string.
const PREFERRED_MIME = 'video/webm;codecs=vp8,opus'
const FALLBACK_MIME = 'video/webm'

function chooseMime(): string {
  if (MediaRecorder.isTypeSupported(PREFERRED_MIME)) {
    console.log('[CameraRecorder] Using MIME:', PREFERRED_MIME)
    return PREFERRED_MIME
  }
  console.log('[CameraRecorder] Preferred MIME not supported, falling back to:', FALLBACK_MIME)
  return FALLBACK_MIME
}

export function useCameraRecorder(
  // Callback fired when the Blob is ready after recording stops.
  // App.tsx passes its onBlobReady handler here.
  onBlobReady: (blob: Blob) => void
): UseCameraRecorderResult {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle')
  const [cameraError, setCameraError] = useState<string | null>(null)

  // Stash the latest onBlobReady in a ref so toggleRecording stays referentially
  // stable across App renders even when the caller passes an inline function.
  const onBlobReadyRef = useRef(onBlobReady)
  onBlobReadyRef.current = onBlobReady

  // Refs for MediaRecorder and chunk accumulation — not state because updates
  // don't need to trigger re-renders.
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  // Keep stream in a ref so we can reuse it across recordings without
  // calling getUserMedia on every toggle.
  const streamRef = useRef<MediaStream | null>(null)

  // Initialize camera stream and attach to video element.
  // Called once on first toggle if stream not yet acquired.
  async function initCamera(): Promise<MediaStream | null> {
    if (streamRef.current) return streamRef.current
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false, // audio: false — camera mic is not needed for sign recognition
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      return stream
    } catch (err: any) {
      const msg = err?.message ?? 'Camera permission denied'
      console.error('[CameraRecorder] getUserMedia failed:', err)
      setCameraError(msg)
      return null
    }
  }

  const toggleRecording = useCallback(async () => {
    if (recordingStatus === 'recording') {
      // ---- STOP RECORDING ----
      // Stopping the MediaRecorder triggers its 'stop' event, which fires onBlobReady.
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        setRecordingStatus('processing')
        mediaRecorderRef.current.stop()
      }
    } else if (recordingStatus === 'idle') {
      // ---- START RECORDING ----
      const stream = await initCamera()
      if (!stream) return // camera error already set

      const mime = chooseMime()
      const recorder = new MediaRecorder(stream, { mimeType: mime })
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      recorder.onstop = () => {
        // All chunks collected; build the Blob and hand it to App.tsx.
        const blob = new Blob(chunksRef.current, { type: mime })
        console.log('[CameraRecorder] Recording stopped. Blob size:', blob.size, 'bytes')
        onBlobReadyRef.current(blob)
        // Status will be set back to idle by App.tsx via setStatusIdle after the API call completes.
      }

      recorder.onerror = (e: any) => {
        console.error('[CameraRecorder] MediaRecorder error:', e)
        setRecordingStatus('idle')
      }

      // timeslice=250ms: collect data chunks every 250ms so we get data
      // even for short recordings. Without timeslice, ondataavailable only
      // fires once after stop().
      recorder.start(250)
      setRecordingStatus('recording')
    }
    // If status is 'processing', button is disabled — this branch is never reached.
  }, [recordingStatus])

  const setStatusIdle = useCallback(() => {
    setRecordingStatus('idle')
  }, [])

  return { videoRef, recordingStatus, toggleRecording, cameraError, setStatusIdle }
}
