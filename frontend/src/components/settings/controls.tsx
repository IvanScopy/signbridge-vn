import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// ----- Section + Row layout primitives -----

type SectionProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function Section({ title, subtitle, children }: SectionProps) {
  return (
    <div className="mb-8">
      <div className="mb-3.5">
        <div className="font-display text-lg font-semibold text-ink-900">{title}</div>
        <div className="text-[13px] text-ink-500 mt-[3px]">{subtitle}</div>
      </div>
      <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs py-1">
        {children}
      </div>
    </div>
  );
}

type RowProps = {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  /** Drop the bottom border (last row in a section). */
  last?: boolean;
};

export function Row({ label, hint, children, last }: RowProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 py-4 px-5',
        !last && 'border-b border-ink-50'
      )}
    >
      <div className="flex-1">
        <div className="text-sm font-medium text-ink-900">{label}</div>
        {hint && <div className="text-xs text-ink-500 mt-[3px]">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

// ----- Toggle -----

type ToggleProps = {
  on: boolean;
  onChange: (next: boolean) => void;
  label?: string;
};

export function Toggle({ on, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        'w-11 h-[26px] rounded-full p-[3px] transition-colors',
        on ? 'bg-ink-900' : 'bg-ink-200'
      )}
    >
      <div
        className={cn(
          'w-5 h-5 rounded-full bg-white shadow-brand-xs transition-transform',
          on ? 'translate-x-[18px]' : 'translate-x-0'
        )}
      />
    </button>
  );
}

// ----- Segmented control -----

type SegmentedControlProps<T extends string | number> = {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  formatLabel?: (v: T) => string;
};

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  formatLabel,
}: SegmentedControlProps<T>) {
  return (
    <div className="flex bg-bg-sunken p-[3px] rounded-lg">
      {options.map((o) => {
        const active = o === value;
        return (
          <button
            key={String(o)}
            type="button"
            onClick={() => onChange(o)}
            className={cn(
              'py-1.5 px-3.5 rounded-[6px] text-[13px] font-medium transition-colors',
              active
                ? 'bg-white text-ink-900 shadow-brand-xs'
                : 'bg-transparent text-ink-500 hover:text-ink-700'
            )}
          >
            {formatLabel ? formatLabel(o) : String(o)}
          </button>
        );
      })}
    </div>
  );
}

// ----- Slider -----

type SliderProps = {
  value: number; // 0-100
  onChange: (v: number) => void;
  width?: number;
};

export function Slider({ value, onChange, width = 220 }: SliderProps) {
  return (
    <div className="flex items-center gap-3" style={{ width }}>
      <div className="flex-1">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="sb-range w-full"
          style={
            {
              '--sb-range-pct': `${value}%`,
            } as React.CSSProperties
          }
        />
      </div>
      <span className="text-[13px] font-semibold text-ink-900 min-w-8 text-right tabular-nums">
        {value}%
      </span>
    </div>
  );
}

// ----- Select (placeholder — read-only display for now) -----

type SelectProps = {
  value: string;
  onChange?: (v: string) => void;
};

export function Select({ value }: SelectProps) {
  // NOTE: device enumeration (mediaDevices.enumerateDevices) requires permission and
  // is hardware-dependent. Until wired, render the stored label as a static-looking dropdown.
  return (
    <div className="flex items-center gap-2 py-2 px-3.5 rounded-lg bg-bg-surface border border-ink-200 text-[13px] text-ink-900 font-medium cursor-pointer hover:border-ink-300 transition-colors min-w-[240px]">
      <span className="flex-1">{value}</span>
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path
          d="M3 5l3 3 3-3"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
