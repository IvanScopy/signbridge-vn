import { cn } from '@/lib/utils';

type LoadingStateProps = {
  title: string;
  subtitle?: string;
  /** Pipeline step chip, e.g. "Bước 1/3 · Trích pose". */
  step?: string;
  /** Render light-on-dark for the dark video viewport (Flow B). */
  onDark?: boolean;
};

/**
 * Shared loading/processing state — ported from design/screens/states.jsx
 * ("Loading" card). Used in the translator output panes while the pipeline
 * runs (state === 'processing'). `onDark` adapts it to the dark sign-video box.
 */
export function LoadingState({ title, subtitle, step, onDark }: LoadingStateProps) {
  return (
    <div className="flex-1 min-h-[200px] grid place-items-center">
      <div className="text-center">
        <div className="relative w-[72px] h-[72px] mx-auto">
          <div
            className={cn(
              'absolute inset-0 rounded-full border-4',
              onDark ? 'border-white/20' : 'border-ink-100'
            )}
          />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-warm animate-spin" />
        </div>
        <div
          className={cn(
            'mt-4 font-display text-lg font-semibold',
            onDark ? 'text-white' : 'text-ink-900'
          )}
        >
          {title}
        </div>
        {subtitle && (
          <p
            className={cn(
              'mt-1.5 text-[13px] max-w-[260px] mx-auto leading-relaxed',
              onDark ? 'text-white/70' : 'text-ink-500'
            )}
          >
            {subtitle}
          </p>
        )}
        {step && (
          <div className="mt-[18px] flex justify-center">
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
                onDark ? 'bg-white/10 text-white/80' : 'bg-bg-sunken text-ink-500'
              )}
            >
              {step}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default LoadingState;
