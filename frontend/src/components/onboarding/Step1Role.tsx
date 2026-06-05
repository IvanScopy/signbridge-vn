import { Book, Check, Hand, Heart, Speaker, type LucideIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

type RoleId = 'deaf' | 'hearing' | 'learner' | 'helper';

type Role = {
  id: RoleId;
  icon: LucideIcon;
  title: string;
  sub: string;
  /** Tailwind classes for icon container when this role is NOT selected. */
  iconIdle: string;
};

const ROLES: Role[] = [
  {
    id: 'deaf',
    icon: Hand,
    title: 'Tôi khiếm thính',
    sub: 'Tôi muốn nói chuyện với người nghe được',
    iconIdle: 'bg-ink-900/10 text-ink-900',
  },
  {
    id: 'hearing',
    icon: Speaker,
    title: 'Tôi nghe được',
    sub: 'Tôi muốn nói chuyện với người khiếm thính',
    iconIdle: 'bg-primary/10 text-primary',
  },
  {
    id: 'learner',
    icon: Book,
    title: 'Tôi đang học VSL',
    sub: 'Tôi muốn học và luyện tập ngôn ngữ ký hiệu',
    iconIdle: 'bg-warm/10 text-warm',
  },
  {
    id: 'helper',
    icon: Heart,
    title: 'Tôi là người thân / hỗ trợ',
    sub: 'Tôi cần công cụ giúp người thân giao tiếp',
    iconIdle: 'bg-cyan/10 text-cyan',
  },
];

type Step1RoleProps = {
  selected: RoleId;
  onSelect: (id: RoleId) => void;
};

export function Step1Role({ selected, onSelect }: Step1RoleProps) {
  return (
    <>
      <div>
        <h1 className="text-[64px] leading-none tracking-[-0.035em] text-ink-900">
          Xin chào!<br />
          <span className="bg-gradient-to-br from-warm to-warm-deep bg-clip-text text-transparent italic font-medium">
            Rất vui
          </span>{' '}
          được gặp bạn.
        </h1>
        <p className="mt-5 text-[17px] text-ink-500 leading-relaxed max-w-[460px]">
          Trước khi bắt đầu, bạn hãy cho mình biết bạn là ai để mình giúp đỡ tốt hơn nhé.
        </p>

        <div className="mt-9 flex flex-col gap-3">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const active = selected === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect(r.id)}
                className={cn(
                  'flex items-center gap-4 py-4 px-[18px] rounded-lg border text-left transition-all',
                  active
                    ? 'bg-ink-900 text-white border-ink-900 shadow-brand-md'
                    : 'bg-bg-surface text-ink-900 border-ink-100 shadow-brand-xs hover:border-ink-200'
                )}
              >
                <div
                  className={cn(
                    'w-11 h-11 rounded-xl grid place-items-center shrink-0',
                    active ? 'bg-warm text-white' : r.iconIdle
                  )}
                >
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-display font-semibold text-base">{r.title}</div>
                  <div
                    className={cn(
                      'text-[13px] mt-0.5',
                      active ? 'text-white/70' : 'text-ink-500'
                    )}
                  >
                    {r.sub}
                  </div>
                </div>
                {active && (
                  <div className="w-7 h-7 rounded-full bg-warm grid place-items-center text-white shrink-0">
                    <Check size={16} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right illustration */}
      <div className="relative grid place-items-center h-full">
        <div
          className="w-[480px] h-[480px] rounded-2xl grid place-items-center text-white relative overflow-hidden bg-gradient-to-br from-warm to-warm-deep"
          style={{ boxShadow: '0 30px 80px -20px rgba(242,120,75,0.5)' }}
        >
          <svg width="280" height="280" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.1)" />
            <path
              d="M30 60 V40 a3 3 0 0 1 6 0 V56 M36 56 V36 a3 3 0 0 1 6 0 V56 M42 56 V38 a3 3 0 0 1 6 0 V58 M48 58 V44 a3 3 0 0 1 6 0 V72 a8 8 0 0 1-8 8 h-4 a8 8 0 0 1-7-4 l-6-10 a2.5 2.5 0 0 1 4-3 L34 64"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="rgba(255,255,255,0.1)"
            />
          </svg>

          {/* Floating chip */}
          <div className="absolute top-10 right-10 bg-bg-surface border border-ink-100 rounded-lg shadow-brand-md py-2.5 px-3.5">
            <div className="flex items-center gap-2 text-[13px] text-ink-900 font-semibold">
              <span className="w-2 h-2 rounded-full bg-success" />
              2,400 người đang dùng
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export type { RoleId };
export default Step1Role;
