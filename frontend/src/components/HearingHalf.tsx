import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { SignToTextResponse } from '@/lib/api'

type HearingHalfProps = {
  // Prediction state — null until the first successful sign-to-text call
  prediction: SignToTextResponse | null
  // Whether TTS audio is available — false on 501 (stub) or 503 (no cached mp3 for this text)
  ttsAvailable: boolean
  // Phase 4 will wire these — Phase 2 leaves them as visual placeholders
  onMicClick?: () => void
  speechSubtitle?: string
  micStatus?: 'idle' | 'recording' | 'processing'
}

export function HearingHalf({ prediction, ttsAvailable, onMicClick, speechSubtitle, micStatus }: HearingHalfProps) {
  const micLabel =
    micStatus === 'recording'
      ? '⏹ Dừng thu âm'
      : micStatus === 'processing'
        ? '⏳ Đang xử lý...'
        : '🎤 Tôi nói'
  return (
    <div className="flex flex-col h-full p-6 gap-4">
      {/* Section label */}
      <div className="text-center text-sm font-medium text-muted-foreground tracking-wide uppercase">
        Người nghe nói
      </div>

      {/* Large translated text display */}
      <Card className="flex-1">
        <CardContent className="flex items-center justify-center h-full pt-6">
          <p
            data-testid="translated-text"
            className="text-4xl font-bold text-center text-foreground min-h-[3rem]"
          >
            {prediction ? prediction.gloss : ''}
          </p>
        </CardContent>
      </Card>

      {/* Top-3 predictions list */}
      <div data-testid="predictions-list" className="space-y-2">
        {prediction
          ? prediction.top_k.slice(0, 3).map(([gloss, conf], i) => (
              <div
                key={i}
                data-testid={`prediction-row-${i}`}
                className="flex justify-between items-center px-3 py-2 rounded-md bg-muted"
              >
                <span className="font-medium text-sm">{gloss}</span>
                <span className="text-muted-foreground text-sm tabular-nums">
                  {(conf * 100).toFixed(1)}%
                </span>
              </div>
            ))
          : // Empty state: 3 placeholder rows so layout doesn't jump
            [0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex justify-between items-center px-3 py-2 rounded-md bg-muted opacity-30"
              >
                <span className="text-sm">—</span>
                <span className="text-sm">—</span>
              </div>
            ))}
      </div>

      {/* TTS status tag — visible only when TTS is unavailable (Phase 5 stub) */}
      {!ttsAvailable && prediction && (
        <p className="text-xs text-center text-muted-foreground">(không có audio)</p>
      )}

      {/* Mic button — Phase 4 wires onMicClick + micStatus */}
      <Button
        data-testid="mic-button"
        variant="outline"
        disabled={micStatus === 'processing'}
        onClick={() => onMicClick?.()}
        className="w-full"
      >
        {micLabel}
      </Button>

      {/* Subtitle area — Phase 4 fills speechSubtitle */}
      <div
        data-testid="speech-subtitle"
        className="text-center text-sm text-muted-foreground min-h-[1.5rem]"
      >
        {speechSubtitle ?? ''}
      </div>
    </div>
  )
}
