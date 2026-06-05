import { useEffect, useRef, useState } from 'react';
import { Hand, Play, Refresh } from '@/lib/icons';
import type { SignToken } from '@/lib/api';
import { cn } from '@/lib/utils';
import { LoadingState } from '@/components/states/LoadingState';
import { ErrorState } from '@/components/states/ErrorState';
import type { TranslatorState } from './SignInputPane';

type SignOutputPaneProps = {
  state: TranslatorState;
  transcript: string;
  tokens: SignToken[] | null;
  errorMsg?: string | null;
  onRetry?: () => void;
  onPlaybackComplete?: () => void;
};

const SKIP_DELAY_MS = 500;

export function SignOutputPane({
  state,
  transcript,
  tokens,
  errorMsg,
  onRetry,
  onPlaybackComplete,
}: SignOutputPaneProps) {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const skipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset/advance index when tokens change.
  useEffect(() => {
    if (skipTimerRef.current) {
      clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    setCurrentIndex(tokens && tokens.length > 0 ? 0 : -1);
  }, [tokens]);

  // If current token has no video, skip after a short delay.
  useEffect(() => {
    if (!tokens || currentIndex < 0 || currentIndex >= tokens.length) return;
    const tok = tokens[currentIndex];
    if (tok.videoUrl === null) {
      skipTimerRef.current = setTimeout(advance, SKIP_DELAY_MS);
      return () => {
        if (skipTimerRef.current) clearTimeout(skipTimerRef.current);
      };
    }
  }, [currentIndex, tokens]);

  function advance() {
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (tokens && next >= tokens.length) {
        if (onPlaybackComplete) onPlaybackComplete();
        return -1;
      }
      return next;
    });
  }

  function replay() {
    if (tokens && tokens.length > 0) setCurrentIndex(0);
  }

  const isResult = state === 'result' && tokens != null && tokens.length > 0;
  const placeholderTokens: SignToken[] = [
    { word: '—', videoUrl: null },
    { word: '—', videoUrl: null },
    { word: '—', videoUrl: null },
    { word: '—', videoUrl: null },
  ];
  const displayTokens = isResult ? tokens! : placeholderTokens;
  const currentToken = isResult && currentIndex >= 0 ? tokens![currentIndex] : null;

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm p-6 flex flex-col gap-4 min-h-0">
      {/* Pane header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-warm-tint text-warm-deep grid place-items-center">
            <Hand size={18} />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-ink-900">Ký hiệu</div>
            <div className="text-xs text-ink-400">
              {isResult && currentIndex >= 0
                ? `Đang phát ${currentIndex + 1}/${tokens!.length}`
                : state === 'processing'
                ? 'Đang nhận dạng...'
                : 'Chờ giọng nói'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={replay}
          disabled={!isResult}
          className="inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-ink-900 px-3 py-1.5 rounded-full transition-colors disabled:opacity-40"
        >
          <Refresh size={14} /> Phát lại
        </button>
      </div>

      {/* Transcript bubble */}
      {transcript && (
        <div className="py-3 px-4 bg-primary-tint rounded-md border border-primary-soft">
          <div
            className="text-[11px] font-semibold text-primary-deep uppercase tracking-[0.06em] mb-1"
          >
            Câu đã nghe
          </div>
          <div data-testid="transcript" className="text-[15px] text-ink-900">
            {transcript}
          </div>
        </div>
      )}

      {/* Big sign video */}
      <div className="flex-1 min-h-[280px] rounded-lg relative overflow-hidden grid place-items-center bg-gradient-to-b from-ink-700 to-ink-900">
        {errorMsg ? (
          <ErrorState
            testId="api-error-b"
            onDark
            title="Không nhận được giọng nói"
            message={errorMsg}
            onRetry={onRetry}
          />
        ) : state === 'processing' ? (
          <LoadingState
            onDark
            title="Đang nhận dạng giọng nói..."
            subtitle="PhoWhisper đang chuyển lời nói của bạn thành văn bản."
          />
        ) : isResult && currentToken ? (
          <>
            {currentToken.videoUrl ? (
              <video
                key={currentToken.videoUrl + currentIndex}
                src={currentToken.videoUrl}
                autoPlay
                onEnded={advance}
                data-testid="sign-video-element"
                className="absolute inset-0 w-full h-full object-contain bg-ink-900"
              />
            ) : (
              <div className="text-center text-white/70">
                <Hand size={48} className="mx-auto" />
                <div className="mt-2 text-sm">Không có ký hiệu cho "{currentToken.word}"</div>
              </div>
            )}

            {/* Top chips: Đang phát + n/total */}
            <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-white/15 text-white backdrop-blur-md">
                <Play size={12} /> Đang phát
              </div>
              <div className="bg-white/15 text-white py-1.5 px-3 rounded-full text-xs backdrop-blur-md tabular-nums">
                {currentIndex + 1} / {tokens!.length}
              </div>
            </div>

            {/* Current word big bottom */}
            <div className="absolute bottom-5 left-5 right-5 text-center">
              <div
                className="font-display text-5xl font-semibold text-white tracking-[-0.03em]"
                style={{ textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}
              >
                {currentToken.word}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-white opacity-50">
            <Hand size={32} className="mx-auto" />
            <div className="mt-3 font-display text-[22px]">Ký hiệu sẽ phát ở đây</div>
          </div>
        )}
      </div>

      {/* Token strip */}
      <div>
        <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.06em] mb-2.5">
          Chuỗi ký hiệu
        </div>
        <div className="flex gap-2">
          {displayTokens.map((t, i) => {
            const isCurrent = i === currentIndex && isResult;
            return (
              <div
                key={i}
                className={cn(
                  'flex-1 p-2.5 rounded-md flex flex-col items-center gap-1 border transition-colors',
                  isCurrent
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-bg-sunken text-ink-700 border-transparent',
                  !isResult && 'opacity-40'
                )}
              >
                <div
                  className={cn(
                    'w-6 h-6 rounded-[6px] grid place-items-center text-[11px] font-bold',
                    isCurrent ? 'bg-warm text-white' : 'bg-ink-100 text-ink-500'
                  )}
                >
                  {i + 1}
                </div>
                <div className="text-[13px] font-medium">{t.word}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SignOutputPane;
