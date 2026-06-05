type RoadmapItem = {
  phase: string;
  title: string;
  /** Border-left color class. */
  border: string;
  /** Quarter-label color class. */
  text: string;
};

const ITEMS: RoadmapItem[] = [
  { phase: 'Q1', title: 'Mở rộng 800 từ', border: 'border-l-primary', text: 'text-primary' },
  { phase: 'Q2', title: 'Nhận diện câu', border: 'border-l-warm', text: 'text-warm' },
  { phase: 'Q3', title: 'Avatar 3D ký hiệu', border: 'border-l-cyan', text: 'text-cyan' },
  { phase: 'Q4', title: 'Mobile app', border: 'border-l-success', text: 'text-success' },
];

export function Roadmap() {
  return (
    <div className="bg-bg-surface rounded-lg border border-ink-100 shadow-brand-sm p-6">
      <div className="flex items-center justify-between mb-[18px]">
        <h2 className="text-xl text-ink-900">Đường đi tiếp theo</h2>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary-tint text-primary-deep tracking-wide">
          Roadmap 2026
        </span>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {ITEMS.map((p) => (
          <div
            key={p.phase}
            className={`p-3.5 bg-bg-sunken rounded-md border-l-[3px] ${p.border}`}
          >
            <div className={`text-[11px] font-bold tracking-[0.05em] ${p.text}`}>
              {p.phase} 2026
            </div>
            <div className="font-display font-semibold text-[15px] text-ink-900 mt-1">
              {p.title}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Roadmap;
