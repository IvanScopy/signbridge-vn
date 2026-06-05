// Decorative right-hand panel on the auth screen: testimonial, hand visual, trust stats.
// Hidden on mobile (the form takes the full width there).

const LANDMARKS: [number, number][] = [
  [50, 28], [42, 32], [58, 32], [35, 42], [45, 46], [55, 46], [65, 42],
  [40, 68], [48, 70], [60, 70], [68, 68], [30, 86], [52, 100],
];

const STATS: [string, string][] = [
  ['89.96%', 'Độ chính xác'],
  ['400', 'Ký hiệu VSL'],
  ['<2s', 'Độ trễ'],
];

export function BrandPanel() {
  return (
    <div
      className="relative overflow-hidden flex-col justify-between p-14 text-white hidden lg:flex"
      style={{ background: 'linear-gradient(160deg, #0B1B3A 0%, #142A52 60%, #1E3A66 100%)' }}
    >
      {/* Decorative blobs */}
      <div className="absolute -top-24 -right-24 w-[400px] h-[400px] rounded-full bg-warm opacity-[0.18] blur-[40px]" />
      <div className="absolute -bottom-28 -left-20 w-[320px] h-[320px] rounded-full bg-primary opacity-25 blur-[50px]" />

      {/* Top: testimonial */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-white/60">
          <div className="w-6 h-px bg-warm" />
          Lời từ người dùng
        </div>
        <p className="mt-4 font-display text-[26px] font-normal leading-[1.3] tracking-[-0.02em] max-w-[460px]">
          "Lần đầu mình thấy có công cụ Việt thực sự hiểu được ngôn ngữ ký hiệu của tụi mình. Cảm ơn các bạn đã không bỏ quên cộng đồng khiếm thính."
        </p>
        <div className="mt-6 flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-full grid place-items-center font-bold text-base"
            style={{ background: 'linear-gradient(135deg, #F2784B 0%, #D85F37 100%)' }}
          >
            LT
          </div>
          <div>
            <div className="font-semibold text-sm">Lê Thuỷ</div>
            <div className="text-xs text-white/50">Giáo viên trường Khiếm thính Lái Thiêu</div>
          </div>
        </div>
      </div>

      {/* Middle: hand visual + floating cards */}
      <div className="relative z-10 grid place-items-center flex-1 py-10">
        <div className="relative">
          <svg width="280" height="350" viewBox="0 0 100 120" fill="none" className="opacity-50">
            <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          {LANDMARKS.map((p, i) => (
            <div
              key={i}
              className="absolute w-[9px] h-[9px] rounded-full bg-warm -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p[0]}%`, top: `${p[1]}%`, boxShadow: '0 0 14px #F2784B' }}
            />
          ))}
        </div>

        {/* Floating "vừa dịch" card */}
        <div className="absolute -right-5 top-10 px-[18px] py-3 rounded-lg rotate-3 bg-white/[0.08] border border-white/[0.12] backdrop-blur-xl">
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/50">Vừa dịch</div>
          <div className="font-display text-[28px] font-semibold mt-0.5">cảm ơn</div>
        </div>

        {/* Floating "đang kết nối" pill */}
        <div className="absolute -left-7 bottom-16 px-3.5 py-2.5 rounded-full -rotate-2 flex items-center gap-2 bg-white/[0.08] border border-white/[0.12] backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span className="text-xs font-semibold">2,400+ người đang kết nối</span>
        </div>
      </div>

      {/* Bottom: trust stats */}
      <div className="relative z-10 grid grid-cols-3 gap-6 pt-6 border-t border-white/10">
        {STATS.map(([value, label]) => (
          <div key={label}>
            <div className="font-display text-[28px] font-bold tracking-[-0.025em] leading-none">{value}</div>
            <div className="text-xs text-white/50 mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
