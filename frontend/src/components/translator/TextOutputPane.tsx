import { useEffect, useState } from 'react';
import { Alert, Check, Globe, Info, Play, Refresh, Speaker, Sparkle } from '@/lib/icons';
import type { SignToTextResponse } from '@/lib/api';
import { useSettingsStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { LoadingState } from '@/components/states/LoadingState';
import { ErrorState } from '@/components/states/ErrorState';
import type { TranslatorState } from './SignInputPane';

type TextOutputPaneProps = {
  state: TranslatorState;
  prediction: SignToTextResponse | null;
  ttsAudioUrl: string | null;
  ttsAvailable: boolean;
  errorMsg: string | null;
  onRetry?: () => void;
  /** Speak a chosen candidate (used when the user corrects a low-confidence guess). */
  onPickGloss?: (gloss: string) => void;
};

// Pre-computed wave bar heights — static visual, not bound to playback position.
const WAVE_HEIGHTS = Array.from({ length: 36 }, (_, i) => 4 + Math.abs(Math.sin(i * 0.7)) * 18);

export function TextOutputPane({
  state,
  prediction,
  ttsAudioUrl,
  ttsAvailable,
  errorMsg,
  onRetry,
  onPickGloss,
}: TextOutputPaneProps) {
  const threshold = useSettingsStore((s) => s.settings.threshold);
  const isResult = state === 'result' && prediction != null;
  const top1 = prediction?.top_k?.[0];

  // Which top-k candidate the user has selected. Resets whenever a new prediction lands.
  const [chosenIndex, setChosenIndex] = useState(0);
  useEffect(() => {
    setChosenIndex(0);
  }, [prediction]);

  function handlePlay() {
    if (!ttsAudioUrl) return;
    // Fresh Audio each play: ttsAudioUrl changes on every new prediction, so a
    // cached element would point at an already-revoked blob URL after the first.
    const audio = new Audio(ttsAudioUrl);
    audio.play().catch(() => {
      // Browser autoplay policy or revoked URL — silently ignore.
    });
  }

  const top3: Array<[string, number, boolean]> = isResult
    ? (prediction!.top_k.slice(0, 3).map(([g, c], i) => [g, c, i === chosenIndex]) as Array<[string, number, boolean]>)
    : [
        ['—', 0, false],
        ['—', 0, false],
        ['—', 0, false],
      ];

  // Low confidence: top guess is below the user's threshold → invite them to pick.
  const lowConf = isResult && top1 != null && top1[1] < threshold;
  const chosen = isResult ? top3[chosenIndex] ?? top3[0] : undefined;

  function pick(index: number, gloss: string) {
    setChosenIndex(index);
    onPickGloss?.(gloss);
  }

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm p-6 flex flex-col gap-4 min-h-0">
      {/* Pane header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-warm-tint text-warm-deep grid place-items-center">
            <Speaker size={18} />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-ink-900">Lời nói</div>
            <div className="text-xs text-ink-400">Tiếng Việt</div>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-ink-900 px-3 py-1.5 rounded-full transition-colors"
        >
          <Globe size={14} /> VI
        </button>
      </div>

      {/* Big result */}
      <div className="flex-1 min-h-[220px] rounded-lg p-8 flex flex-col justify-center relative bg-gradient-to-b from-warm-tint to-bg-surface border border-warm-soft">
        {errorMsg ? (
          <ErrorState
            testId="api-error"
            title="Không nhận được tay"
            message={errorMsg}
            onRetry={onRetry}
          />
        ) : state === 'processing' ? (
          <LoadingState
            title="Đang nhận dạng ký hiệu..."
            subtitle="Mô hình đang phân tích 75 điểm landmark trên tay của bạn."
            step="Bước 1/3 · Trích pose"
          />
        ) : isResult && chosen ? (
          <>
            {lowConf ? (
              <div
                data-testid="low-confidence"
                className="flex gap-2.5 mb-4 px-3.5 py-3 rounded-md bg-warning-soft border border-[#F2D58F]"
              >
                <Alert size={18} className="shrink-0 text-warning" />
                <div>
                  <div className="text-[13px] font-semibold text-[#7C5703]">
                    Độ tin cậy thấp ({(top1![1] * 100).toFixed(0)}%)
                  </div>
                  <div className="text-xs text-[#A37200] mt-0.5">
                    Mình không chắc lắm về ký hiệu này. Bạn có thể chọn từ các gợi ý dưới đây?
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-success-soft text-success">
                  <Check size={12} />
                  Chắc chắn {(chosen[1] * 100).toFixed(1)}%
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-white text-ink-500">
                  {(prediction!.latency_ms / 1000).toFixed(1)}s xử lý
                </span>
              </div>
            )}
            <div
              data-testid="prediction-gloss"
              className="font-display text-[52px] lg:text-[96px] font-semibold text-ink-900 tracking-[-0.04em] leading-[0.95] break-words"
            >
              {chosen[0]}
            </div>

            {/* Audio player */}
            <div className="mt-6 flex items-center gap-3.5 py-3 px-4 bg-white rounded-full shadow-brand-xs border border-ink-100">
              <button
                type="button"
                onClick={handlePlay}
                disabled={!ttsAudioUrl}
                aria-label="Phát lại âm thanh"
                className="w-10 h-10 rounded-full bg-warm text-white grid place-items-center shadow-warm hover:bg-warm-deep transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={16} />
              </button>
              <div className="flex-1 h-6 flex items-center gap-0.5">
                {WAVE_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className={cn('w-[3px] rounded-[2px]', i < 14 ? 'bg-warm' : 'bg-ink-200')}
                    style={{ height: h }}
                  />
                ))}
              </div>
              <div className="text-xs text-ink-500 tabular-nums">
                {ttsAvailable ? '0:00 / 0:02' : '(TTS chưa sẵn sàng)'}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center opacity-50">
            <Sparkle size={28} className="mx-auto" />
            <div className="mt-3 font-display text-[22px] text-ink-500">
              Kết quả sẽ hiện ở đây
            </div>
          </div>
        )}
      </div>

      {/* Top-3 predictions */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.06em]">
            {lowConf ? 'Chọn ký hiệu đúng' : 'Top dự đoán khác'}
          </div>
          <button
            type="button"
            className="flex items-center gap-1 text-xs text-ink-500 hover:text-ink-900 transition-colors"
          >
            <Info size={12} /> Mô hình hoạt động ra sao?
          </button>
        </div>
        <div data-testid="top-3-list" className="flex flex-col gap-1.5">
          {top3.map(([word, conf, isChosen], i) => (
            <div
              key={i}
              role={lowConf ? 'button' : undefined}
              onClick={lowConf && isResult ? () => pick(i, word) : undefined}
              className={cn(
                'flex items-center gap-3 py-2.5 px-3.5 rounded-md',
                isChosen ? 'bg-ink-50' : 'bg-bg-sunken',
                !isResult && 'opacity-40',
                lowConf && isResult && 'cursor-pointer hover:bg-ink-100',
                lowConf && isChosen && 'border-[1.5px] border-warm bg-white'
              )}
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-[6px] grid place-items-center text-[11px] font-bold',
                  isChosen ? (lowConf ? 'bg-warm text-white' : 'bg-ink-900 text-white') : 'bg-ink-100 text-ink-500'
                )}
              >
                {i + 1}
              </div>
              <span className={cn('flex-1 text-sm', isChosen ? 'font-semibold' : 'font-medium')}>
                {word}
              </span>
              <div className="w-[120px] h-1.5 bg-ink-100 rounded-[3px] overflow-hidden">
                <div
                  className={cn('h-full', isChosen ? 'bg-warm' : 'bg-ink-300')}
                  style={{ width: `${conf * 100}%` }}
                />
              </div>
              <span className="w-[50px] text-right text-xs text-ink-500 tabular-nums font-semibold">
                {isResult ? `${(conf * 100).toFixed(1)}%` : '—'}
              </span>
            </div>
          ))}
        </div>

        {lowConf && (
          <button
            type="button"
            onClick={onRetry}
            data-testid="low-confidence-retry"
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-ink-700 hover:text-ink-900 py-2 transition-colors"
          >
            <Refresh size={12} /> Không phải từ nào, thử lại
          </button>
        )}
      </div>
    </div>
  );
}

export default TextOutputPane;
