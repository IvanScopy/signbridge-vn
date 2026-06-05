import { NavLink } from 'react-router-dom';
import { Book, Clock, Settings, Swap, type LucideIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

const TABS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/translate', label: 'Dịch', icon: Swap },
  { to: '/dictionary', label: 'Từ điển', icon: Book },
  { to: '/history', label: 'Lịch sử', icon: Clock },
  { to: '/settings', label: 'Cài đặt', icon: Settings },
];

/**
 * Mobile-only bottom navigation — ported from design/screens/mobile.jsx tab bar.
 * Hidden at lg+ where AppHeader's inline nav takes over.
 */
export function MobileTabBar() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden flex justify-around bg-bg-surface border-t border-ink-100 px-5 pt-2.5 pb-6">
      {TABS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-1 transition-colors',
              isActive ? 'text-ink-900' : 'text-ink-400'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} />
              <span className={cn('text-[10px]', isActive ? 'font-semibold' : 'font-medium')}>
                {label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileTabBar;
