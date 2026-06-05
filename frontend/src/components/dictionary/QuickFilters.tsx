import { Refresh, Star } from '@/lib/icons';
import { cn } from '@/lib/utils';
import type { SignLevel } from '@/data/dictionary';

export type QuickFilter = 'all' | 'fav' | 'new' | 'popular';

type QuickFiltersProps = {
  quickFilter: QuickFilter;
  onQuickFilterChange: (q: QuickFilter) => void;
  levels: Set<SignLevel>;
  onToggleLevel: (l: SignLevel) => void;
};

const QUICK_OPTIONS: { id: QuickFilter; label: string; icon?: 'star' }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fav', label: 'Yêu thích', icon: 'star' },
  { id: 'new', label: 'Mới thêm' },
  { id: 'popular', label: 'Hay học' },
];

const LEVELS: { id: SignLevel; activeClass: string }[] = [
  { id: 'Cơ bản',   activeClass: 'bg-success-soft text-success' },
  { id: 'Trung cấp', activeClass: 'bg-warning-soft text-warning' },
  { id: 'Nâng cao',  activeClass: 'bg-ink-100 text-ink-700' },
];

const chipBase =
  'inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold tracking-wide transition-colors';

export function QuickFilters({
  quickFilter,
  onQuickFilterChange,
  levels,
  onToggleLevel,
}: QuickFiltersProps) {
  return (
    <div className="flex gap-2 mb-[18px] flex-wrap items-center">
      {QUICK_OPTIONS.map((opt) => {
        const active = quickFilter === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onQuickFilterChange(opt.id)}
            className={cn(
              chipBase,
              active
                ? opt.id === 'fav'
                  ? 'bg-warm-tint text-warm-deep'
                  : 'bg-ink-900 text-white'
                : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
            )}
          >
            {opt.icon === 'star' && <Star size={12} fill="currentColor" />}
            {opt.label}
          </button>
        );
      })}

      <div className="w-px h-5 bg-ink-100 mx-1" />
      <span className="text-xs text-ink-500">Mức độ:</span>

      {LEVELS.map((l) => {
        const active = levels.has(l.id);
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onToggleLevel(l.id)}
            className={cn(
              chipBase,
              active ? l.activeClass : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
            )}
          >
            ● {l.id}
          </button>
        );
      })}

      <div className="flex-1" />

      <button
        type="button"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-ink-700 hover:text-ink-900 transition-colors"
      >
        <Refresh size={12} /> A-Z
      </button>
    </div>
  );
}

export default QuickFilters;
