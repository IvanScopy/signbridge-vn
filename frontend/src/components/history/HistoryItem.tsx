import { ArrowRight, Dots, Hand, Mic, Refresh } from '@/lib/icons';
import type { SavedTranslation } from '@/lib/store';
import { formatRelative } from './timeFmt';
import { cn } from '@/lib/utils';

const LOW_CONFIDENCE = 0.85;

type HistoryItemProps = {
  item: SavedTranslation;
  onDelete: (id: string) => void;
};

export function HistoryItem({ item, onDelete }: HistoryItemProps) {
  const flowA = item.direction === 'sign-to-text';
  const low = item.confidence != null && item.confidence < LOW_CONFIDENCE;

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs py-3.5 px-[18px] flex items-center gap-4">
      {/* Flow badge */}
      <div
        className={cn(
          'w-11 h-11 rounded-xl text-white grid place-items-center shrink-0',
          flowA ? 'bg-ink-900' : 'bg-warm'
        )}
      >
        {flowA ? <Hand size={20} /> : <Mic size={20} />}
      </div>

      {/* From → To */}
      <div className="flex-1 grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
        <div>
          <div className="text-[11px] text-ink-400 uppercase font-semibold tracking-[0.06em]">
            {flowA ? 'Ký hiệu' : 'Lời nói'}
          </div>
          <div className="text-[15px] text-ink-700 mt-0.5">{item.source}</div>
        </div>
        <ArrowRight size={20} className="text-ink-400" />
        <div>
          <div className="text-[11px] text-ink-400 uppercase font-semibold tracking-[0.06em]">
            {flowA ? 'Lời nói' : 'Ký hiệu'}
          </div>
          <div className="font-display text-lg font-semibold text-ink-900 mt-0.5">
            {item.result}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3">
        {item.confidence != null && (
          <span
            className={cn(
              'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide',
              low ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success'
            )}
          >
            {Math.round(item.confidence * 100)}%
          </span>
        )}
        {item.durationSec != null && (
          <span className="text-xs text-ink-500 tabular-nums">
            {item.durationSec.toFixed(1)}s
          </span>
        )}
        <span className="text-xs text-ink-500 min-w-[90px]">{formatRelative(item.ts)}</span>
      </div>

      {/* Actions */}
      <div className="flex gap-1 shrink-0">
        <button
          type="button"
          aria-label="Dịch lại"
          className="w-8 h-8 rounded-lg bg-transparent border border-ink-100 grid place-items-center text-ink-500 hover:text-ink-900 hover:bg-ink-50 transition-colors"
        >
          <Refresh size={14} />
        </button>
        <button
          type="button"
          aria-label="Xoá bản dịch này"
          onClick={() => onDelete(item.id)}
          className="w-8 h-8 rounded-lg bg-transparent border border-ink-100 grid place-items-center text-ink-500 hover:text-danger hover:border-danger-soft hover:bg-danger-soft transition-colors"
        >
          <Dots size={14} />
        </button>
      </div>
    </div>
  );
}

export default HistoryItem;
