import { useEffect, useMemo, useState } from 'react';
import { Search } from '@/lib/icons';
import { EmptyState } from '@/components/states/EmptyState';
import { Sidebar } from '@/components/dictionary/Sidebar';
import { QuickFilters, type QuickFilter } from '@/components/dictionary/QuickFilters';
import { SignCard } from '@/components/dictionary/SignCard';
import { SignVideoModal } from '@/components/dictionary/SignVideoModal';
import { fetchDictionary, type DictEntry } from '@/lib/api';
import { useFavoritesStore } from '@/lib/store';

export default function DictionaryPage() {
  const [category, setCategory] = useState<string>('all');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [query, setQuery] = useState('');

  const [entries, setEntries] = useState<DictEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<DictEntry | null>(null);

  const favorites = useFavoritesStore((s) => s.glosses);

  // Fetch real dictionary entries from the backend (debounced on search/category).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const cat = category === 'all' ? '' : category;
    const timer = setTimeout(() => {
      fetchDictionary(query.trim(), cat)
        .then((data) => {
          if (!cancelled) setEntries(data);
        })
        .catch(() => {
          if (!cancelled) setEntries([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, category]);

  // "Yêu thích" filter is applied client-side over fetched entries.
  const filtered = useMemo(() => {
    if (quickFilter === 'fav') {
      return entries.filter((e) => favorites.includes(e.vietnameseText));
    }
    return entries;
  }, [entries, quickFilter, favorites]);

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
              Học VSL <span className="text-ink-400 font-normal">· video thật từ kho dữ liệu</span>
            </h1>
            <p className="text-[13px] text-ink-500 mt-1.5 max-w-[580px] leading-[1.55]">
              Tra cứu ký hiệu theo từ khoá hoặc danh mục. Bấm vào một thẻ để xem video minh hoạ.
            </p>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 py-2.5 px-4 bg-bg-surface border border-ink-100 rounded-full w-full lg:w-80">
            <Search size={16} className="text-ink-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm ký hiệu... (VD: địa chỉ)"
              className="border-none outline-none flex-1 bg-transparent text-sm text-ink-900 font-body placeholder:text-ink-400"
            />
          </div>
        </div>

        <QuickFilters quickFilter={quickFilter} onQuickFilterChange={setQuickFilter} />

        {/* Grid */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="h-full grid place-items-center text-sm text-ink-500">Đang tải...</div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Không tìm thấy ký hiệu"
              description="Không có ký hiệu nào khớp với bộ lọc hiện tại. Thử bỏ bớt bộ lọc hoặc tìm từ khác nhé."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((e) => (
                <SignCard key={e.slug} entry={e} onOpen={setSelected} />
              ))}
            </div>
          )}
        </div>
      </main>

      <SignVideoModal entry={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
