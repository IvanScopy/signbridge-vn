import { Star } from '@/lib/icons';
import { cn } from '@/lib/utils';

export type QuickFilter = 'all' | 'fav';

type QuickFiltersProps = {
  quickFilter: QuickFilter;
  onQuickFilterChange: (q: QuickFilter) => void;
};

const QUICK_OPTIONS: { id: QuickFilter; label: string; icon?: 'star' }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fav', label: 'Yêu thích', icon: 'star' },
];

const chipBase =
  'inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold tracking-wide transition-colors';

export function QuickFilters({ quickFilter, onQuickFilterChange }: QuickFiltersProps) {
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
    </div>
  );
}

export default QuickFilters;
