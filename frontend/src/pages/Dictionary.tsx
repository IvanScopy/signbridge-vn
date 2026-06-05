import { useMemo, useState } from 'react';
import { Search } from '@/lib/icons';
import { EmptyState } from '@/components/states/EmptyState';
import { Sidebar } from '@/components/dictionary/Sidebar';
import { QuickFilters, type QuickFilter } from '@/components/dictionary/QuickFilters';
import { SignCard } from '@/components/dictionary/SignCard';
import { CATEGORIES, SIGNS, type SignLevel } from '@/data/dictionary';
import { useFavoritesStore } from '@/lib/store';

export default function DictionaryPage() {
  const [category, setCategory] = useState<string>('all');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [levels, setLevels] = useState<Set<SignLevel>>(
    () => new Set<SignLevel>(['Cơ bản', 'Trung cấp']) // match design's two active pills
  );
  const [query, setQuery] = useState('');

  const favorites = useFavoritesStore((s) => s.glosses);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const catLabel = CATEGORIES.find((c) => c.id === category)?.label ?? 'Tất cả';

    return SIGNS.filter((s) => {
      if (category !== 'all' && !catLabel.startsWith(s.cat)) return false;
      if (levels.size > 0 && !levels.has(s.level)) return false;
      if (quickFilter === 'fav' && !favorites.includes(s.word)) return false;
      if (q && !s.word.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, levels, quickFilter, query, favorites]);

  function toggleLevel(l: SignLevel) {
    setLevels((prev) => {
      const next = new Set(prev);
      if (next.has(l)) next.delete(l);
      else next.add(l);
      return next;
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] flex-1 lg:overflow-hidden">
      <div className="hidden lg:block">
        <Sidebar selected={category} onSelect={setCategory} />
      </div>

      <main className="py-6 px-4 lg:py-7 lg:px-8 lg:overflow-hidden flex flex-col">
        {/* Title row */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between mb-3">
          <div>
            <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.08em]">
              Từ điển ngôn ngữ ký hiệu
            </div>
            <h1 className="text-[32px] mt-1 text-ink-900">
              Học VSL <span className="text-ink-400 font-normal">· 248 video minh hoạ</span>
            </h1>
            <p className="text-[13px] text-ink-500 mt-1.5 max-w-[580px] leading-[1.55]">
              Tuyển tập video do các giáo viên ngôn ngữ ký hiệu Việt Nam thực hiện. Mỗi từ kèm góc nhìn rõ, tốc độ chậm và mô tả cách thực hiện.
            </p>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 py-2.5 px-4 bg-bg-surface border border-ink-100 rounded-full w-full lg:w-80">
            <Search size={16} className="text-ink-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm ký hiệu... (VD: cảm ơn)"
              className="border-none outline-none flex-1 bg-transparent text-sm text-ink-900 font-body placeholder:text-ink-400"
            />
            <span className="text-[11px] text-ink-400 py-0.5 px-1.5 bg-bg-sunken rounded">
              ⌘ K
            </span>
          </div>
        </div>

        <QuickFilters
          quickFilter={quickFilter}
          onQuickFilterChange={setQuickFilter}
          levels={levels}
          onToggleLevel={toggleLevel}
        />

        {/* Grid */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Không tìm thấy ký hiệu"
              description="Không có ký hiệu nào khớp với bộ lọc hiện tại. Thử bỏ bớt bộ lọc hoặc tìm từ khác nhé."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((s) => (
                <SignCard key={s.word} sign={s} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
