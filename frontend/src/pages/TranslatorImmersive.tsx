import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ArrowRight, Check, Clock, Hand, Refresh, Settings, Speaker, Swap, X } from '@/lib/icons';
import { useTranslatorPipeline } from '@/components/translator/useTranslatorPipeline';
import { useHistoryStore } from '@/lib/store';
import { cn } from '@/lib/utils';

/** Relative "x phút trước" label for the recent strip. */
function timeAgo(ts: number): string {
  const min = Math.floor((Date.now() - ts) / 60000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} giờ trước`;
  return `${Math.floor(hr / 24)} ngày trước`;
}

/**
 * Immersive full-screen translator — Flow A only (sign → speech).
 * Shares the exact same pipeline as the two-pane Translator; this is a
 * presentational shell, not a second pipeline. Exit returns to /translate
 * where both directions live.
 */
export default function TranslatorImmersivePage() {
  const navigate = useNavigate();
  const p = useTranslatorPipeline();
  const recent = useHistoryStore((s) => s.items)
    .filter((i) => i.direction === 'sign-to-text')
    .slice(0, 3);

  const isRecording = p.flowAState === 'recording';
  const isProcessing = p.flowAState === 'processing';
  const isResult = p.flowAState === 'result' && p.prediction != null;
  const top3 = p.prediction?.top_k?.slice(0, 3) ?? [];
  const top1 = top3[0];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-[#051028] to-ink-900 text-white">
      {/* Real camera, full canvas */}
      <video
        ref={p.videoRef}
        autoPlay
        playsInline
        muted
        data-testid="camera-video"
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Legibility overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-900/40 via-transparent to-ink-900/75" />
      <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 200px rgba(0,0,0,0.7)' }} />

      {/* Camera error overlay */}
      {p.cameraError && (
        <div data-testid="camera-error" className="absolute inset-0 grid place-items-center p-6 text-center">
          <div className="bg-danger/90 text-white text-sm font-medium px-4 py-3 rounded-md">
            Camera lỗi: {p.cameraError}
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="relative px-6 lg:px-8 py-5 flex items-center justify-between">
        <button onClick={() => navigate('/translate')} aria-label="Thoát toàn màn hình">
          <Logo mark="white" />
        </button>

        {/* Flow indicator (sign → speech only) */}
        <div className="hidden md:flex items-center gap-3.5 px-5 py-2.5 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12]">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Hand size={16} /> Ký hiệu
          </div>
          <ArrowRight size={14} className="text-white/60" />
          <div className="flex items-center gap-2 text-white/50 text-sm font-medium">
            <Speaker size={16} /> Lời nói
          </div>
          <div className="w-px h-[18px] bg-white/15 mx-1" />
          <button
            onClick={() => navigate('/translate')}
            className="flex items-center gap-1.5 text-[13px] font-medium hover:text-warm transition-colors"
          >
            <Swap size={14} /> Đổi
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/history')}
            aria-label="Lịch sử"
            className="w-10 h-10 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] grid place-items-center hover:bg-white/15 transition-colors"
          >
            <Clock size={16} />
          </button>
          <button
            onClick={() => navigate('/settings')}
            aria-label="Cài đặt"
            className="w-10 h-10 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] grid place-items-center hover:bg-white/15 transition-colors"
          >
            <Settings size={16} />
          </button>
          <button
            onClick={() => navigate('/translate')}
            aria-label="Thoát toàn màn hình"
            data-testid="immersive-exit"
            className="w-10 h-10 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] grid place-items-center hover:bg-white/15 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Recording badge */}
      {isRecording && (
        <div className="absolute top-[88px] left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-danger/20 backdrop-blur-xl border border-danger/40 text-[13px] font-semibold">
          <span className="sb-pulse-rec w-2 h-2 rounded-full bg-danger" />
          ĐANG GHI
        </div>
      )}

      {/* Floating subtitle / result */}
      <div className="absolute bottom-[210px] left-1/2 -translate-x-1/2 w-full px-6 text-center">
        {isProcessing ? (
          <div className="text-2xl font-display font-semibold text-white/80">
            Đang nhận dạng ký hiệu…
          </div>
        ) : isResult && top1 ? (
          <>
            <div className="uppercase tracking-[0.1em] text-xs font-semibold text-white/50 mb-3">
              Vừa nhận dạng
            </div>
            <div
              data-testid="immersive-gloss"
              className="font-display font-semibold text-[64px] lg:text-[128px] tracking-[-0.04em] leading-[0.95] break-words"
              style={{ textShadow: '0 4px 40px rgba(0,0,0,0.6)' }}
            >
              {top1[0]}
            </div>
            <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0E9F6E]/20 border border-[#0E9F6E]/40 text-[#7CECC0] text-[13px] font-semibold">
                <Check size={12} /> {(top1[1] * 100).toFixed(1)}% chắc chắn
              </span>
              {p.ttsAvailable && (
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.12] text-[13px] font-medium">
                  <Speaker size={12} /> Đang phát
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="text-white/50 text-lg font-medium">
            Bấm nút đỏ bên dưới để bắt đầu ký hiệu
          </div>
        )}
      </div>

      {/* Bottom dock */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.06] backdrop-blur-2xl border border-white/10 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.5)]">
        <button
          onClick={p.toggleRecording}
          disabled={isProcessing}
          data-testid="record-button"
          aria-label={isRecording ? 'Kết thúc ký hiệu' : 'Bắt đầu ký hiệu'}
          className={cn(
            'w-[76px] h-[76px] rounded-full border-4 border-white grid place-items-center bg-danger transition-transform',
            isRecording ? 'sb-pulse-rec' : 'hover:scale-105',
            isProcessing && 'opacity-60 cursor-not-allowed'
          )}
          style={{ boxShadow: '0 10px 30px -6px rgba(209,67,67,0.5)' }}
        >
          {isRecording ? (
            <span className="w-[22px] h-[22px] bg-white rounded-[4px]" />
          ) : (
            <span className="w-[22px] h-[22px] bg-white rounded-full" />
          )}
        </button>

        <div className="w-px h-[50px] bg-white/10" />

        {/* Top-3 mini */}
        <div data-testid="immersive-top3" className="flex flex-col gap-1 min-w-[200px]">
          {(top3.length ? top3 : ([['—', 0], ['—', 0], ['—', 0]] as Array<[string, number]>)).map(
            ([word, conf], i) => (
              <div
                key={i}
                className={cn(
                  'flex items-center gap-2.5 px-2.5 py-1 rounded-md text-[13px]',
                  i === 0 && top3.length ? 'bg-warm/15 font-semibold' : 'text-white/50 font-medium'
                )}
              >
                <span
                  className={cn(
                    'w-4 h-4 rounded-[4px] grid place-items-center text-[10px] font-bold text-white',
                    i === 0 && top3.length ? 'bg-warm' : 'bg-white/[0.08]'
                  )}
                >
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{word}</span>
                <span className="text-[11px] tabular-nums">
                  {top3.length ? `${(conf * 100).toFixed(1)}%` : '—'}
                </span>
              </div>
            )
          )}
        </div>

        <div className="w-px h-[50px] bg-white/10" />

        <button
          onClick={p.startOver}
          aria-label="Bắt đầu lại"
          className="w-[52px] h-[52px] rounded-full bg-white/[0.06] border border-white/10 grid place-items-center hover:bg-white/10 transition-colors"
        >
          <Refresh size={20} />
        </button>
      </div>

      {/* Recent strip */}
      {recent.length > 0 && (
        <div className="hidden lg:block absolute top-[88px] right-8 w-[240px] p-4 rounded-lg bg-white/[0.06] backdrop-blur-xl border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold text-white/50 uppercase tracking-[0.08em]">
              Gần đây
            </span>
            <Clock size={12} />
          </div>
          {recent.map((r, i) => (
            <div
              key={r.id}
              className={cn(
                'flex items-center justify-between py-2',
                i < recent.length - 1 && 'border-b border-white/[0.06]'
              )}
            >
              <span className="text-sm font-medium truncate">{r.result}</span>
              <span className="text-[11px] text-white/40 shrink-0 ml-2">{timeAgo(r.ts)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Hidden upload input (Ctrl+Shift+U debug parity) */}
      <input
        ref={p.uploadInputRef}
        type="file"
        accept="video/webm"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            e.target.value = '';
            p.handleBlobReady(file);
          }
        }}
      />
    </div>
  );
}
