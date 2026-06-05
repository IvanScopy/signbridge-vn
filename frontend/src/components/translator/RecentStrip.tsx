import { Link } from 'react-router-dom';
import { ArrowRight, Hand, Mic } from '@/lib/icons';
import { useHistoryStore } from '@/lib/store';
import { formatRelative } from '@/components/history/timeFmt';

const MAX_CHIPS = 5;

export function RecentStrip() {
  const items = useHistoryStore((s) => s.items).slice(0, MAX_CHIPS);

  return (
    <div className="border-t border-ink-100 bg-bg-surface py-3.5 px-4 lg:px-8 flex items-center gap-4">
      <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.08em]">
        Gần đây
      </div>
      <div className="flex gap-2 flex-1 overflow-x-auto">
        {items.length === 0 ? (
          <div className="text-[13px] text-ink-400">Chưa có bản dịch nào.</div>
        ) : (
          items.map((it) => {
            const isA = it.direction === 'sign-to-text';
            return (
              <div
                key={it.id}
                className="flex items-center gap-2 py-2 px-3.5 bg-bg-sunken rounded-full text-[13px] text-ink-700 border border-transparent shrink-0"
              >
                {isA ? <Hand size={12} /> : <Mic size={12} />}
                <span className="font-medium truncate max-w-[200px]">{it.result}</span>
                <span className="text-ink-400 text-[11px]">· {formatRelative(it.ts)}</span>
              </div>
            );
          })
        )}
      </div>
      <Link
        to="/history"
        className="inline-flex items-center gap-1.5 text-[13px] text-ink-700 hover:text-ink-900 transition-colors"
      >
        Xem lịch sử <ArrowRight size={14} />
      </Link>
    </div>
  );
}

export default RecentStrip;
