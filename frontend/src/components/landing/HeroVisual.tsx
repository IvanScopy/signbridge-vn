import { Book, Camera, Check } from '@/lib/icons';

const LANDMARKS: ReadonlyArray<readonly [number, number]> = [
  [50, 28], [42, 32], [58, 32], [35, 42], [45, 46], [55, 46], [65, 42],
  [40, 68], [48, 70], [60, 70], [68, 68], [30, 86], [52, 100],
];

/**
 * Right side of the landing hero — stacked product mock with:
 *   1. Camera preview card (REC pulse + hand silhouette + landmark dots)
 *   2. Floating result card (top-right, slight CW rotation)
 *   3. Floating stat card (bottom-left, slight CCW rotation)
 *   4. Soft warm + primary radial glow behind everything
 */
export function HeroVisual() {
  return (
    <div className="relative">
      {/* Soft radial glow */}
      <div
        className="absolute -inset-10 z-0 blur-[20px]"
        style={{
          background:
            'radial-gradient(circle at 60% 40%, rgba(242,120,75,0.25), transparent 60%), radial-gradient(circle at 30% 80%, rgba(37,70,184,0.18), transparent 60%)',
        }}
      />

      <div className="relative z-10">
        {/* Camera preview card */}
        <div className="bg-bg-surface border border-ink-100 p-[18px] rounded-xl shadow-brand-md">
          <div className="flex items-center justify-between mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-ink-900 text-white">
              <Camera size={12} /> Đang ghi ký hiệu
            </div>
            <div className="flex items-center gap-2 text-danger text-xs font-semibold">
              <span className="sb-pulse-rec w-2 h-2 rounded-full bg-danger" />
              REC 0:03
            </div>
          </div>

          {/* Video stand-in */}
          <div className="aspect-[16/10] rounded-md relative overflow-hidden grid place-items-center bg-gradient-to-b from-ink-700 to-ink-900">
            {/* Hand silhouette */}
            <svg width="160" height="200" viewBox="0 0 100 120" fill="none" className="opacity-55">
              <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <path
                d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Landmark dots — percent-positioned, so left/top stay inline */}
            {LANDMARKS.map(([x, y], i) => (
              <div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-warm"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  boxShadow: '0 0 8px rgba(242,120,75,0.8)',
                }}
              />
            ))}

            {/* Skeleton lines */}
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
            >
              <path
                d="M50 28 L42 32 M50 28 L58 32 M42 32 L35 42 M58 32 L65 42 M50 28 L48 70 M35 42 L40 68 M65 42 L60 70 M40 68 L30 86 M60 70 L52 100"
                stroke="#F2784B"
                strokeWidth="0.4"
                opacity="0.6"
              />
            </svg>
          </div>
        </div>

        {/* Floating: result card */}
        <div className="absolute -right-[30px] top-[60px] w-60 p-[18px] rounded-lg rotate-2 bg-bg-surface border border-ink-100 shadow-brand-lg">
          <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-[0.06em]">
            Dịch ra
          </div>
          <div className="font-display text-[38px] font-semibold text-ink-900 mt-1.5 tracking-[-0.03em]">
            xin chào
          </div>
          <div className="flex items-center gap-1.5 text-xs text-success mt-1 font-semibold">
            <Check size={12} /> 94.2% chắc chắn
          </div>
          <div className="mt-3 flex items-center justify-between px-3 py-2 bg-warm-tint rounded-full">
            <span className="text-xs text-warm-deep font-semibold">🔊 Phát âm thanh</span>
            <div className="flex items-center gap-0.5 text-warm-deep">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="sb-wave-bar"
                  style={{ animationDelay: `${i * 0.1}s`, height: i % 2 ? 14 : 8 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating: stat card */}
        <div className="absolute -left-[30px] -bottom-[30px] py-3.5 px-[18px] rounded-lg -rotate-[1.5deg] bg-bg-surface border border-ink-100 shadow-brand-md flex items-center gap-3.5">
          <div className="w-[42px] h-[42px] rounded-md bg-primary-tint text-primary grid place-items-center">
            <Book size={20} />
          </div>
          <div>
            <div className="text-[22px] font-display font-bold text-ink-900 leading-none">
              400
            </div>
            <div className="text-xs text-ink-500">ký hiệu VSL</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroVisual;
