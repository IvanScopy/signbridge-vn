import { NavLink } from 'react-router-dom';
import { Book, Clock, Info, Settings, Swap } from '@/lib/icons';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';

type AppHeaderProps = {
  /** Use dark variant on hero/landing pages where the nav sits on the navy background. */
  dark?: boolean;
};

const NAV = [
  { to: '/translate', label: 'Dịch', icon: Swap },
  { to: '/dictionary', label: 'Từ điển', icon: Book },
  { to: '/history', label: 'Lịch sử', icon: Clock },
  { to: '/about', label: 'Giới thiệu', icon: Info },
] as const;

export function AppHeader({ dark = false }: AppHeaderProps) {
  return (
    <header
      className={cn(
        'flex items-center justify-between px-4 lg:px-8 py-4 border-b',
        dark ? 'bg-transparent border-white/10' : 'bg-bg-surface border-ink-100'
      )}
    >
      <Logo mark={dark ? 'white' : 'ink'} />

      <nav
        className={cn(
          'hidden lg:flex gap-1 p-1 rounded-full',
          dark ? 'bg-white/5' : 'bg-bg-sunken'
        )}
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                isActive
                  ? dark
                    ? 'bg-white text-ink-900'
                    : 'bg-ink-900 text-white'
                  : dark
                  ? 'text-white/75 hover:text-white'
                  : 'text-ink-500 hover:text-ink-900'
              )
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-[10px]">
        <button
          type="button"
          aria-label="Cài đặt"
          className={cn(
            'hidden lg:grid p-[10px] rounded-full place-items-center transition-colors',
            dark ? 'text-white/75 hover:text-white' : 'text-ink-500 hover:text-ink-900'
          )}
        >
          <Settings size={18} />
        </button>
        <div
          className="w-[38px] h-[38px] rounded-full grid place-items-center text-white font-bold text-sm"
          style={{ background: 'linear-gradient(135deg, #F2784B 0%, #D85F37 100%)' }}
        >
          TN
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
