import { Hand, Mic, Sparkle, Swap, type LucideIcon } from '@/lib/icons';
import type { SavedTranslation } from '@/lib/store';

type StatCard = {
  label: string;
  val: string;
  sub: string;
  icon: LucideIcon;
  iconClass: string;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function computeStats(items: SavedTranslation[]): StatCard[] {
  const now = Date.now();
  const thisWeek = items.filter((x) => now - x.ts <= WEEK_MS);
  const flowA = items.filter((x) => x.direction === 'sign-to-text');
  const flowB = items.filter((x) => x.direction === 'speech-to-sign');
  const total = items.length;
  const confidences = flowA
    .map((x) => x.confidence)
    .filter((c): c is number => typeof c === 'number');
  const avgConf =
    confidences.length > 0
      ? confidences.reduce((s, c) => s + c, 0) / confidences.length
      : null;

  return [
    {
      label: 'Tổng bản dịch',
      val: String(total),
      sub: `${thisWeek.length} tuần này`,
      icon: Swap,
      iconClass: 'bg-ink-900/10 text-ink-900',
    },
    {
      label: 'Ký hiệu → Lời',
      val: String(flowA.length),
      sub: total ? `${Math.round((flowA.length / total) * 100)}%` : '—',
      icon: Hand,
      iconClass: 'bg-primary/10 text-primary',
    },
    {
      label: 'Lời → Ký hiệu',
      val: String(flowB.length),
      sub: total ? `${Math.round((flowB.length / total) * 100)}%` : '—',
      icon: Mic,
      iconClass: 'bg-warm/10 text-warm',
    },
    {
      label: 'Độ chính xác TB',
      val: avgConf != null ? `${(avgConf * 100).toFixed(1)}%` : '—',
      sub: avgConf != null ? 'trên Flow A' : 'chưa có dữ liệu',
      icon: Sparkle,
      iconClass: 'bg-success/10 text-success',
    },
  ];
}

export function StatsStrip({ items }: { items: SavedTranslation[] }) {
  const cards = computeStats(items);
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm p-[18px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-500">{c.label}</span>
              <div className={`w-7 h-7 rounded-lg grid place-items-center ${c.iconClass}`}>
                <Icon size={14} />
              </div>
            </div>
            <div className="mt-2 font-display text-[32px] font-bold text-ink-900 tracking-[-0.025em]">
              {c.val}
            </div>
            <div className="text-[11px] text-ink-500 mt-0.5">{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsStrip;
