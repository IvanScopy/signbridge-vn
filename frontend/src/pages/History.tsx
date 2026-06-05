import { Fragment, useMemo } from 'react';
import { Download, Trash } from '@/lib/icons';
import { useHistoryStore } from '@/lib/store';
import { StatsStrip } from '@/components/history/StatsStrip';
import { HistoryItem } from '@/components/history/HistoryItem';
import { EmptyState } from '@/components/history/EmptyState';
import { dateLabel } from '@/components/history/timeFmt';

export default function HistoryPage() {
  const items = useHistoryStore((s) => s.items);
  const remove = useHistoryStore((s) => s.remove);
  const clear = useHistoryStore((s) => s.clear);

  /** Stable date label per item, used to insert date headers. */
  const labels = useMemo(() => items.map((it) => dateLabel(it.ts)), [items]);

  function handleClearAll() {
    if (items.length === 0) return;
    if (confirm(`Xoá toàn bộ ${items.length} bản dịch? Hành động này không thể hoàn tác.`)) {
      clear();
    }
  }

  return (
    <div className="flex-1 px-4 lg:px-14 py-6 lg:py-8 flex flex-col lg:overflow-hidden">
      {/* Header row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-6 lg:mb-7">
        <div>
          <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.08em]">
            Hoạt động
          </div>
          <h1 className="text-4xl mt-1 text-ink-900">Lịch sử dịch</h1>
          <p className="mt-2 text-sm text-ink-500">
            Tất cả bản dịch được lưu trên máy của bạn. Không có gì gửi lên cloud.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-bg-surface text-ink-900 px-4 py-2.5 rounded-full text-[13px] font-semibold border-[1.5px] border-ink-100 hover:bg-ink-50 transition-colors"
          >
            <Download size={14} /> Xuất CSV
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            disabled={items.length === 0}
            className="inline-flex items-center gap-2 bg-bg-surface text-danger px-4 py-2.5 rounded-full text-[13px] font-semibold border-[1.5px] border-danger-soft hover:bg-danger-soft transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash size={14} /> Xoá tất cả
          </button>
        </div>
      </div>

      {/* Stats */}
      <StatsStrip items={items} />

      {/* List or empty */}
      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex-1 overflow-y-auto flex flex-col gap-1.5">
          {items.map((it, i) => {
            const label = labels[i];
            const showDate = i === 0 || labels[i - 1] !== label;
            return (
              <Fragment key={it.id}>
                {showDate && (
                  <div className="pt-3 pb-1 text-[11px] font-bold text-ink-400 uppercase tracking-[0.08em]">
                    {label}
                  </div>
                )}
                <HistoryItem item={it} onDelete={remove} />
              </Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}
