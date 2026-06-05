import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from '@/lib/icons';

type EmptyAction = {
  label: string;
  icon?: LucideIcon;
  /** Internal route — renders a <Link>. */
  to?: string;
  /** Click handler — renders a <button> (ignored if `to` is set). */
  onClick?: () => void;
};

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action?: EmptyAction;
};

/**
 * Shared empty state — ported from design/screens/states.jsx ("Empty" card).
 * Used by Dictionary (no search results) and History (no saved translations).
 * Copy is passed in by each caller so per-page Vietnamese wording is preserved.
 */
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex-1 min-h-[280px] grid place-items-center">
      <div className="text-center">
        <div className="w-[72px] h-[72px] rounded-full bg-warm-tint text-warm-deep grid place-items-center mx-auto">
          <Icon size={32} />
        </div>
        <div className="mt-4 font-display text-lg font-semibold text-ink-900">{title}</div>
        <p className="mt-1.5 text-[13px] text-ink-500 leading-relaxed max-w-[260px] mx-auto">
          {description}
        </p>
        {action && <ActionButton action={action} />}
      </div>
    </div>
  );
}

function ActionButton({ action }: { action: EmptyAction }) {
  const ActionIcon = action.icon;
  const cls =
    'inline-flex items-center gap-2 mt-[18px] px-[18px] py-2.5 rounded-full bg-warm text-white text-[13px] font-semibold shadow-warm hover:bg-warm-deep transition-colors';
  const inner = (
    <>
      {ActionIcon && <ActionIcon size={14} />}
      {action.label}
    </>
  );
  if (action.to) {
    return (
      <Link to={action.to} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={cls}>
      {inner}
    </button>
  );
}

export default EmptyState;
