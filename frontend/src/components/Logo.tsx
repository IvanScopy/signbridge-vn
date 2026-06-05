type LogoProps = {
  size?: number;
  mark?: 'ink' | 'white';
  text?: boolean;
};

export function Logo({ size = 32, mark = 'ink', text = true }: LogoProps) {
  const fill = mark === 'ink' ? 'var(--ink-900)' : 'white';
  const accent = 'var(--brand-warm)';
  const wordColor = mark === 'ink' ? 'var(--ink-900)' : 'white';

  return (
    <div className="flex items-center gap-[10px]">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="11" fill={fill} />
        <path d="M12 22 V14 a2 2 0 0 1 4 0 V20" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M16 20 V12 a2 2 0 0 1 4 0 V20" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M20 20 V13 a2 2 0 0 1 4 0 V21" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path
          d="M24 21 V16 a2 2 0 0 1 4 0 V24 a4 4 0 0 1-4 4 h-3 c-2 0-3-1-4-2 l-3-4 a1.6 1.6 0 0 1 2.3-2.2 L14 23"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      {text && (
        <span
          className="font-display font-bold tracking-tight"
          style={{ fontSize: size * 0.56, color: wordColor }}
        >
          SignBridge<span style={{ color: 'var(--brand-warm)' }}>.</span>vn
        </span>
      )}
    </div>
  );
}

export default Logo;
