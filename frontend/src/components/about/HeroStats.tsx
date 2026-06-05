const SECONDARY_STATS: ReadonlyArray<readonly [string, string]> = [
  ['97.43%', 'Top-5'],
  ['1.8s', 'Độ trễ trung bình'],
  ['RTX 3050', 'Phần cứng test'],
];

export function HeroStats() {
  return (
    <div className="relative overflow-hidden rounded-xl p-9 text-white bg-gradient-to-b from-ink-900 to-ink-800">
      {/* Decorative blur blob */}
      <div className="absolute -top-10 -right-10 w-[200px] h-[200px] rounded-full bg-warm opacity-15 blur-[20px]" />

      <div className="relative">
        <div className="text-[11px] font-bold uppercase tracking-[0.1em] mb-2 text-white/50">
          Hiệu năng mô hình
        </div>
        <div className="font-display text-lg font-medium">
          Đánh giá trên test set VSL400
        </div>

        {/* Big accuracy number */}
        <div className="mt-9 pb-7 border-b border-white/10">
          <div className="flex items-baseline gap-3">
            <div className="font-display text-[100px] font-bold leading-[0.9] tracking-[-0.05em]">
              89<span className="text-warm">.</span>96
              <span className="text-[56px] text-warm">%</span>
            </div>
          </div>
          <div className="text-[13px] text-white/60 mt-2">
            Top-1 accuracy · 400 classes
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-6">
          {SECONDARY_STATS.map(([value, label]) => (
            <div key={label}>
              <div className="font-display font-semibold text-[22px] text-white">
                {value}
              </div>
              <div className="text-[11px] text-white/50 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroStats;
