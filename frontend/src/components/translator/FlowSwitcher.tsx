import { ArrowRight, Hand, Mic, Speaker } from '@/lib/icons';
import { cn } from '@/lib/utils';

export type Flow = 'A' | 'B';

type FlowSwitcherProps = {
  flow: Flow;
  onFlowChange: (flow: Flow) => void;
};

export function FlowSwitcher({ flow, onFlowChange }: FlowSwitcherProps) {
  return (
    <div className="flex w-full lg:w-auto bg-bg-surface border border-ink-100 rounded-full p-[5px] shadow-brand-xs">
      <FlowTab
        active={flow === 'A'}
        onClick={() => onFlowChange('A')}
        leftIcon={<Hand size={16} />}
        leftLabel="Ký hiệu"
        rightIcon={<Speaker size={16} />}
        rightLabel="Lời nói"
      />
      <FlowTab
        active={flow === 'B'}
        onClick={() => onFlowChange('B')}
        leftIcon={<Mic size={16} />}
        leftLabel="Lời nói"
        rightIcon={<Hand size={16} />}
        rightLabel="Ký hiệu"
      />
    </div>
  );
}

type FlowTabProps = {
  active: boolean;
  onClick: () => void;
  leftIcon: React.ReactNode;
  leftLabel: string;
  rightIcon: React.ReactNode;
  rightLabel: string;
};

function FlowTab({ active, onClick, leftIcon, leftLabel, rightIcon, rightLabel }: FlowTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex flex-1 lg:flex-none items-center justify-center gap-1.5 lg:gap-2 py-2 px-3 lg:px-4 rounded-full text-[11px] lg:text-[13px] font-medium whitespace-nowrap transition-colors',
        active ? 'bg-ink-900 text-white' : 'bg-transparent text-ink-500 hover:text-ink-700'
      )}
    >
      {leftIcon}
      <span>{leftLabel}</span>
      <ArrowRight size={12} />
      {rightIcon}
      <span>{rightLabel}</span>
    </button>
  );
}

export default FlowSwitcher;
