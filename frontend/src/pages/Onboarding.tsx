import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from '@/lib/icons';
import { Logo } from '@/components/Logo';
import { Step1Role, type RoleId } from '@/components/onboarding/Step1Role';
import { Step2Permissions } from '@/components/onboarding/Step2Permissions';
import { Step3Tips } from '@/components/onboarding/Step3Tips';
import { useOnboardingStore } from '@/lib/store';
import { cn } from '@/lib/utils';

type Step = 1 | 2 | 3;

export default function OnboardingFlow() {
  const navigate = useNavigate();
  const setOnboarded = useOnboardingStore((s) => s.setOnboarded);

  const [step, setStep] = useState<Step>(1);
  const [role, setRole] = useState<RoleId>('deaf');

  function finish() {
    setOnboarded(true);
    navigate('/', { replace: true });
  }

  function next() {
    if (step === 3) {
      finish();
    } else {
      setStep((s) => (s + 1) as Step);
    }
  }

  function back() {
    if (step > 1) setStep((s) => (s - 1) as Step);
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-bg-base to-warm-tint">
      {/* Minimal header */}
      <div className="px-4 lg:px-14 py-4 lg:py-6 flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={finish}
          className="inline-flex items-center px-4 py-2.5 rounded-full text-[13px] font-medium text-ink-700 hover:text-ink-900 transition-colors"
        >
          Bỏ qua giới thiệu
        </button>
      </div>

      {/* Progress */}
      <div className="px-4 lg:px-14 mb-6">
        <div className="flex gap-2 max-w-[480px]">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                'flex-1 h-1 rounded-[2px] transition-colors duration-300',
                s <= step ? 'bg-warm' : 'bg-ink-100'
              )}
            />
          ))}
        </div>
        <div className="text-xs text-ink-500 mt-2 font-medium">Bước {step} / 3</div>
      </div>

      {/* Step body */}
      <div className="flex-1 px-4 lg:px-14 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-14 items-center py-6 lg:py-0">
        {step === 1 && <Step1Role selected={role} onSelect={setRole} />}
        {step === 2 && <Step2Permissions />}
        {step === 3 && <Step3Tips />}
      </div>

      {/* Footer nav */}
      <div className="px-4 lg:px-14 py-4 lg:py-6 flex items-center justify-between">
        <button
          type="button"
          onClick={back}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium text-ink-700 hover:text-ink-900 transition-colors',
            step === 1 && 'invisible'
          )}
        >
          <ArrowLeft size={16} /> Quay lại
        </button>

        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                'w-2 h-2 rounded-full',
                s === step ? 'bg-ink-900' : 'bg-ink-200'
              )}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          className="inline-flex items-center justify-center gap-2 bg-warm text-white px-[22px] py-3 rounded-full text-sm font-semibold shadow-warm hover:bg-warm-deep transition-colors"
        >
          {step === 3 ? 'Bắt đầu sử dụng' : 'Tiếp tục'} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
