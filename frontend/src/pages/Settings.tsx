import { useState } from 'react';
import {
  Camera,
  Globe,
  Heart,
  Info,
  Shield,
  Zap,
  type LucideIcon,
} from '@/lib/icons';
import { DeviceSection } from '@/components/settings/DeviceSection';
import { StatusFooter } from '@/components/settings/StatusFooter';
import { cn } from '@/lib/utils';

type SectionId = 'device' | 'model' | 'access' | 'privacy' | 'language' | 'about';

type NavItem = {
  id: SectionId;
  label: string;
  icon: LucideIcon;
};

const NAV: NavItem[] = [
  { id: 'device',   label: 'Thiết bị',             icon: Camera },
  { id: 'model',    label: 'Mô hình & Hiệu năng',  icon: Zap },
  { id: 'access',   label: 'Hỗ trợ tiếp cận',      icon: Heart },
  { id: 'privacy',  label: 'Quyền riêng tư',       icon: Shield },
  { id: 'language', label: 'Ngôn ngữ',             icon: Globe },
  { id: 'about',    label: 'Thông tin',            icon: Info },
];

const TITLES: Record<SectionId, string> = {
  device:   'Thiết bị & nhận dạng',
  model:    'Mô hình & Hiệu năng',
  access:   'Hỗ trợ tiếp cận',
  privacy:  'Quyền riêng tư',
  language: 'Ngôn ngữ',
  about:    'Thông tin',
};

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>('device');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] flex-1 lg:overflow-hidden">
      {/* Sidebar */}
      <aside className="border-b lg:border-b-0 lg:border-r border-ink-100 py-4 lg:py-8 px-4 bg-bg-surface lg:overflow-y-auto">
        <div className="flex lg:flex-col gap-1 lg:gap-0 overflow-x-auto lg:overflow-x-visible">
        <div className="hidden lg:block py-0 px-3 pb-3 text-[11px] font-bold text-ink-400 uppercase tracking-[0.08em]">
          Cài đặt
        </div>
        {NAV.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              className={cn(
                'shrink-0 lg:w-full flex items-center gap-2.5 py-2.5 px-3 rounded-md text-sm mb-0.5 transition-colors text-left whitespace-nowrap',
                isActive
                  ? 'bg-ink-50 text-ink-900 font-semibold'
                  : 'bg-transparent text-ink-700 font-medium hover:bg-ink-50/60'
              )}
            >
              <Icon size={16} />
              <span>{s.label}</span>
            </button>
          );
        })}
        </div>
      </aside>

      {/* Main */}
      <main className="py-6 px-4 lg:py-8 lg:px-12 overflow-auto">
        <div className="mb-7">
          <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.08em]">
            Cài đặt
          </div>
          <h1 className="text-[32px] mt-1 text-ink-900">{TITLES[active]}</h1>
        </div>

        {active === 'device' ? (
          <>
            <DeviceSection />
            <StatusFooter />
          </>
        ) : (
          <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs p-10 grid place-items-center text-center">
            <div>
              <div className="font-display text-lg font-semibold text-ink-900">
                Đang phát triển
              </div>
              <div className="text-sm text-ink-500 mt-2 max-w-md">
                Mục cài đặt này sẽ có trong bản cập nhật tiếp theo.
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
