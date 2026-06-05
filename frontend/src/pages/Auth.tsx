import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import {
  Sparkle, Mail, Lock, User, ArrowRight, Hand, Shield, Refresh, Alert,
} from '@/lib/icons';
import { Field } from '@/components/auth/Field';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { SocialButton } from '@/components/auth/SocialButton';
import { BrandPanel } from '@/components/auth/BrandPanel';
import { useAuthStore } from '@/lib/store';
import { registerUser, loginUser, fetchMe } from '@/lib/auth';
import { cn } from '@/lib/utils';

const gradientText: CSSProperties = {
  background: 'linear-gradient(135deg, #F2784B 0%, #D85F37 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontStyle: 'italic',
  fontWeight: 500,
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const isSignup = mode === 'signup';
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [ten, setTen] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(!isSignup); // signup requires explicit consent
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;

    // Client-side validation with plain Vietnamese messages.
    if (isSignup && !ten.trim()) return setError('Vui lòng nhập tên hiển thị.');
    if (!isEmail(email)) return setError('Email chưa hợp lệ.');
    if (isSignup && password.length < 8) return setError('Mật khẩu cần tối thiểu 8 ký tự.');
    if (!password) return setError('Vui lòng nhập mật khẩu.');
    if (isSignup && !agree) return setError('Bạn cần đồng ý với Điều khoản và Bảo mật.');

    setError(null);
    setLoading(true);
    try {
      if (isSignup) await registerUser({ email, ten: ten.trim(), password });
      const token = await loginUser({ email, password });
      const user = await fetchMe(token);
      setAuth(token, user);
      navigate('/translate', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  function handleSocial(label: string) {
    setError(`Đăng nhập bằng ${label} sẽ sớm có. Vui lòng dùng email.`);
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] bg-bg-base">
      {/* ============ LEFT: FORM ============ */}
      <div className="flex flex-col px-6 lg:px-20 py-8 lg:py-10">
        {/* Header: logo + toggle */}
        <div className="flex items-center justify-between">
          <Logo />
          <div className="text-[13px] text-ink-500">
            {isSignup ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="text-ink-900 font-semibold underline underline-offset-[3px]"
            >
              {isSignup ? 'Đăng nhập' : 'Đăng ký miễn phí'}
            </Link>
          </div>
        </div>

        {/* Center block */}
        <div className="flex-1 flex flex-col justify-center max-w-[440px] mx-auto w-full py-8">
          <span className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-tint text-warm-deep text-xs font-semibold mb-4">
            <Sparkle size={12} />
            {isSignup ? 'Bắt đầu miễn phí' : 'Chào mừng quay lại'}
          </span>

          <h1 className="font-display text-[36px] lg:text-[44px] leading-[1.05] tracking-[-0.03em] text-ink-900">
            {isSignup ? (
              <>Tạo tài khoản<br />để <span style={gradientText}>kết nối</span> nhanh hơn.</>
            ) : (
              <>Mừng bạn<br /><span style={gradientText}>quay lại</span>, Minh Hoàng.</>
            )}
          </h1>

          <p className="mt-3.5 text-[15px] text-ink-500 leading-[1.55]">
            {isSignup
              ? 'Lưu lịch sử dịch, từ vựng yêu thích và đồng bộ giữa các thiết bị. Không bao giờ chia sẻ với bên thứ ba.'
              : 'Lịch sử dịch và từ vựng yêu thích của bạn vẫn ở đó. Đăng nhập để tiếp tục.'}
          </p>

          {/* Social auth */}
          <div className="mt-7 grid grid-cols-2 gap-2.5">
            <SocialButton provider="google" label="Google" onClick={() => handleSocial('Google')} />
            <SocialButton provider="apple" label="Apple" onClick={() => handleSocial('Apple')} />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-[22px] text-xs font-medium text-ink-400">
            <div className="flex-1 h-px bg-ink-100" />
            <span>hoặc dùng email</span>
            <div className="flex-1 h-px bg-ink-100" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
            {isSignup && (
              <Field
                label="Tên hiển thị"
                icon={User}
                value={ten}
                onChange={setTen}
                placeholder="VD: Minh Hoàng"
                autoComplete="name"
              />
            )}
            <Field
              label="Email"
              icon={Mail}
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="ban@example.com"
              valid={isEmail(email)}
              autoComplete="email"
            />
            <Field
              label="Mật khẩu"
              icon={Lock}
              type="password"
              value={password}
              onChange={setPassword}
              placeholder={isSignup ? 'Tối thiểu 8 ký tự' : 'Mật khẩu của bạn'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              hint={
                !isSignup && (
                  <button
                    type="button"
                    onClick={() => setError('Tính năng đặt lại mật khẩu sẽ sớm có.')}
                    className="text-primary text-xs font-semibold"
                  >
                    Quên mật khẩu?
                  </button>
                )
              }
            />

            {isSignup && password.length > 0 && <PasswordStrength password={password} />}

            {error && (
              <div
                data-testid="auth-error"
                className="flex items-center gap-2 px-3.5 py-3 rounded-md bg-danger-soft text-danger text-[13px] font-medium"
              >
                <Alert size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Checkbox row */}
            <button
              type="button"
              onClick={() => setAgree((v) => !v)}
              className="flex items-center gap-2.5 mt-1 text-left text-[13px] text-ink-700"
            >
              <span
                className={cn(
                  'w-[18px] h-[18px] rounded-[5px] grid place-items-center shrink-0 transition-colors',
                  agree ? 'bg-ink-900 text-white' : 'border-[1.5px] border-ink-200'
                )}
              >
                {agree && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </span>
              <span>
                {isSignup ? (
                  <>Tôi đồng ý với <span className="text-ink-900 font-semibold underline underline-offset-2">Điều khoản</span> và <span className="text-ink-900 font-semibold underline underline-offset-2">Bảo mật</span></>
                ) : (
                  <>Ghi nhớ tôi trong 30 ngày</>
                )}
              </span>
            </button>

            {/* CTA */}
            <button
              type="submit"
              disabled={loading}
              className="mt-3 inline-flex items-center justify-center gap-2 w-full px-6 py-4 rounded-full bg-warm text-white text-[15px] font-semibold shadow-warm hover:bg-warm-deep transition-colors disabled:opacity-70"
            >
              {loading ? (
                <><Refresh size={16} className="animate-spin" /> Đang xử lý...</>
              ) : isSignup ? (
                <><Hand size={16} /> Tạo tài khoản &amp; Bắt đầu</>
              ) : (
                <><ArrowRight size={16} /> Đăng nhập</>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-5 flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-bg-surface border border-ink-100">
            <Shield size={16} className="text-ink-400 shrink-0" />
            <span className="text-xs text-ink-500">
              Camera và micro chỉ xử lý trên máy bạn. Tài khoản chỉ lưu lịch sử + tuỳ chỉnh.
            </span>
          </div>
        </div>

        {/* Bottom legal */}
        <div className="flex items-center justify-between text-xs text-ink-400">
          <span>© 2026 SignBridge VN · Khoá luận tốt nghiệp</span>
          <div className="hidden sm:flex gap-4">
            <span className="cursor-default">Trợ giúp</span>
            <span className="cursor-default">Bảo mật</span>
            <span className="cursor-default">Liên hệ</span>
          </div>
        </div>
      </div>

      {/* ============ RIGHT: BRAND VISUAL ============ */}
      <BrandPanel />
    </div>
  );
}
