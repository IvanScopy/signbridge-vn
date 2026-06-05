import { Alert, Info, Refresh } from '@/lib/icons';
import { cn } from '@/lib/utils';

type ErrorStateProps = {
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Optional secondary "Mẹo" action — only rendered when provided. */
  onTips?: () => void;
  /** Render light-on-dark for the dark video viewport (Flow B). */
  onDark?: boolean;
  /** Forwarded to data-testid so existing UAT hooks keep working. */
  testId?: string;
};

/**
 * Shared error state — ported from design/screens/states.jsx ("Error" card).
 * Used in the translator output panes when the pipeline throws. `onDark`
 * adapts it to the dark sign-video box (Flow B).
 */
export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel = 'Thử lại',
  onTips,
  onDark,
  testId,
}: ErrorStateProps) {
  return (
    <div data-testid={testId} className="flex-1 min-h-[200px] grid place-items-center">
      <div className="text-center">
        <div className="w-[72px] h-[72px] rounded-full bg-danger-soft text-danger grid place-items-center mx-auto">
          <Alert size={32} />
        </div>
        <div
          className={cn(
            'mt-4 font-display text-lg font-semibold',
            onDark ? 'text-white' : 'text-ink-900'
          )}
        >
          {title}
        </div>
        <p
          className={cn(
            'mt-1.5 text-[13px] max-w-[260px] mx-auto leading-relaxed',
            onDark ? 'text-white/70' : 'text-ink-500'
          )}
        >
          {message}
        </p>
        {(onRetry || onTips) && (
          <div className="mt-[18px] flex gap-2 justify-center">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-white text-[13px] font-semibold hover:bg-primary-deep transition-colors"
              >
                <Refresh size={14} /> {retryLabel}
              </button>
            )}
            {onTips && (
              <button
                type="button"
                onClick={onTips}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-2.5 rounded-full text-[13px] font-medium transition-colors',
                  onDark ? 'text-white/70 hover:text-white' : 'text-ink-700 hover:text-ink-900'
                )}
              >
                <Info size={14} /> Mẹo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ErrorState;
