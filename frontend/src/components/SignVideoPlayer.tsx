import { useEffect, useRef, useState } from 'react'
import type { SignToken } from '@/lib/api'

type SignVideoPlayerProps = {
  tokens: SignToken[] | null
  onPlaybackComplete?: () => void
}

export function SignVideoPlayer({ tokens, onPlaybackComplete }: SignVideoPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(-1)
  const skipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (skipTimerRef.current) {
      clearTimeout(skipTimerRef.current)
      skipTimerRef.current = null
    }
    if (tokens && tokens.length > 0) {
      setCurrentIndex(0)
    } else {
      setCurrentIndex(-1)
    }
  }, [tokens])

  function advance() {
    setCurrentIndex((prev) => {
      const next = prev + 1
      if (tokens && next >= tokens.length) {
        if (onPlaybackComplete) onPlaybackComplete()
        return -1
      }
      return next
    })
  }

  useEffect(() => {
    if (currentIndex < 0 || !tokens || currentIndex >= tokens.length) return
    const token = tokens[currentIndex]
    if (token.videoUrl === null) {
      skipTimerRef.current = setTimeout(() => {
        advance()
      }, 500)
      return () => {
        if (skipTimerRef.current) clearTimeout(skipTimerRef.current)
      }
    }
  }, [currentIndex, tokens])

  if (!tokens || tokens.length === 0 || currentIndex < 0) {
    return (
      <div
        data-testid="sign-video-player"
        className="flex items-center justify-center h-full text-muted-foreground text-sm"
      >
        {tokens && tokens.length > 0
          ? 'Phát xong.'
          : 'Đang chờ ký hiệu...'}
      </div>
    )
  }

  const token = tokens[currentIndex]

  return (
    <div data-testid="sign-video-player" className="flex flex-col items-center gap-2 w-full">
      {token.videoUrl ? (
        <video
          key={token.videoUrl + currentIndex}
          src={token.videoUrl}
          autoPlay
          onEnded={advance}
          className="max-h-48 rounded"
          data-testid="sign-video-element"
        />
      ) : (
        <div className="flex items-center justify-center h-32 w-full border border-dashed border-border rounded text-muted-foreground text-sm">
          Không có ký hiệu
        </div>
      )}

      <div
        data-testid="current-word-subtitle"
        className="text-sm font-medium text-center"
      >
        {token.videoUrl ? (
          token.word
        ) : (
          <span>
            {token.word}{' '}
            <span className="text-muted-foreground text-xs">(không có ký hiệu)</span>
          </span>
        )}
      </div>

      <div className="text-xs text-muted-foreground">
        {currentIndex + 1} / {tokens.length}
      </div>
    </div>
  )
}
