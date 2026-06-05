import { useState, type ReactNode } from 'react';
import { Check, Eye, EyeOff, type LucideIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

type FieldProps = {
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  /** Optional element shown to the right of the label, e.g. a "Quên mật khẩu?" link. */
  hint?: ReactNode;
  /** When true, shows the dark border + success check (used for a verified email). */
  valid?: boolean;
  autoComplete?: string;
};

/** Labelled input with a leading icon. Password fields get a show/hide toggle. */
export function Field({
  label,
  icon: Icon,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  valid,
  autoComplete,
}: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (show ? 'text' : 'password') : type;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[13px] font-semibold text-ink-700">{label}</label>
        {hint}
      </div>
      <div
        className={cn(
          'flex items-center gap-2.5 px-3.5 py-3 rounded-md bg-bg-surface border-[1.5px] transition-colors focus-within:border-ink-900',
          valid ? 'border-ink-900' : 'border-ink-100'
        )}
      >
        <Icon size={16} className="text-ink-400 shrink-0" />
        <input
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent border-none outline-none text-sm text-ink-900 placeholder:text-ink-400"
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="text-ink-400 hover:text-ink-700 transition-colors shrink-0"
            aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : valid ? (
          <Check size={16} className="text-success shrink-0" />
        ) : null}
      </div>
    </div>
  );
}
