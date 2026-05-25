import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

type RecordingStatus = 'idle' | 'recording' | 'processing'

type DeafHalfProps = {
  videoRef: React.RefObject<HTMLVideoElement>
  recordingStatus: RecordingStatus
  onToggleRecording: () => void
  // Phase 4 placeholder props — not wired in Phase 2
  signSubtitle?: string
}

const STATUS_LABELS: Record<RecordingStatus, string> = {
  idle: 'Sẵn sàng',
  recording: '● Đang ghi...',
  processing: '⏳ Đang xử lý...',
}

const STATUS_COLORS: Record<RecordingStatus, string> = {
  idle: 'text-muted-foreground',
  recording: 'text-red-500',
  processing: 'text-yellow-500',
}

export function DeafHalf({ videoRef, recordingStatus, onToggleRecording, signSubtitle }: DeafHalfProps) {
  const isRecording = recordingStatus === 'recording'
  const isProcessing = recordingStatus === 'processing'

  return (
    <div className="flex flex-col h-full p-6 gap-4">
      {/* Section label */}
      <div className="text-center text-sm font-medium text-muted-foreground tracking-wide uppercase">
        Người khiếm thính
      </div>

      {/* Camera preview */}
      <Card className="flex-1 overflow-hidden">
        <CardContent className="p-0 h-full">
          <video
            data-testid="camera-preview"
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover rounded-md bg-muted"
          />
        </CardContent>
      </Card>

      {/* Recording status */}
      <p
        data-testid="recording-status"
        className={`text-center text-sm font-medium ${STATUS_COLORS[recordingStatus]}`}
      >
        {STATUS_LABELS[recordingStatus]}
      </p>

      {/* Toggle button */}
      <Button
        data-testid="record-toggle"
        variant={isRecording ? 'destructive' : 'default'}
        disabled={isProcessing}
        onClick={onToggleRecording}
        className="w-full"
      >
        {isRecording ? '⏹ Kết thúc ký hiệu' : '✋ Bắt đầu ký hiệu'}
      </Button>

      {/* Sign video player — Phase 4 territory; placeholder div keeps layout */}
      <div
        data-testid="sign-video-player"
        className="w-full h-24 rounded-md bg-muted flex items-center justify-center"
      >
        <span className="text-xs text-muted-foreground">(Video ký hiệu — Phase 4)</span>
      </div>

      {/* Subtitle for hearing person's speech — Phase 4 fills this */}
      <div
        data-testid="sign-subtitle"
        className="text-center text-sm text-muted-foreground min-h-[1.5rem]"
      >
        {signSubtitle ?? ''}
      </div>
    </div>
  )
}
