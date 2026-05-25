import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { HearingHalf } from '@/components/HearingHalf'
import { DeafHalf } from '@/components/DeafHalf'
import { AboutContent } from '@/pages/About'
import type { SignToTextResponse } from '@/lib/api'

export default function App() {
  // These state vars will be wired to CameraRecorder in plan 02-02.
  // Declare them here so HearingHalf and DeafHalf already accept correct props.
  const videoRef = useRef<HTMLVideoElement>(null)
  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'processing'>('idle')
  const [prediction, setPrediction] = useState<SignToTextResponse | null>(null)
  const [ttsAvailable, setTtsAvailable] = useState<boolean>(false)

  // Placeholder toggle handler — plan 02-02 replaces this with real MediaRecorder logic
  function handleToggleRecording() {
    // TODO plan 02-02: wire CameraRecorder
    console.log('[App] handleToggleRecording called — not wired yet')
  }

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
            </DialogHeader>
            <AboutContent />
          </DialogContent>
        </Dialog>
      </header>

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
            onToggleRecording={handleToggleRecording}
          />
        </div>

      </div>
    </div>
  )
}
