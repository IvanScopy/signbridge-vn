import { cn } from '@/lib/utils';

// 0 Yếu · 1 Trung bình · 2 Tốt · 3 Mạnh
export function passwordLevel(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[A-Z]/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) score++;
  return Math.min(score, 3);
}

const LABELS = ['Yếu', 'Trung bình', 'Tốt', 'Mạnh'];
const BAR = ['bg-danger', 'bg-warning', 'bg-success', 'bg-success'];
const TEXT = ['text-danger', 'text-warning', 'text-success', 'text-success'];

/** Four-segment strength meter derived from the typed password. */
export function PasswordStrength({ password }: { password: string }) {
  const level = passwordLevel(password);
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn('flex-1 h-1 rounded-[2px]', i <= level ? BAR[level] : 'bg-ink-100')}
          />
        ))}
      </div>
      <div className="flex items-center justify-between mt-1.5 text-[11px] text-ink-500">
        <span>
          Độ mạnh mật khẩu: <b className={TEXT[level]}>{LABELS[level]}</b>
        </span>
        <span>8+ ký tự, chữ + số</span>
      </div>
    </div>
  );
}
