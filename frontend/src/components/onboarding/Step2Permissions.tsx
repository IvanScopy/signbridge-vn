import { Camera, Check, Info, Mic, Shield, Speaker, type LucideIcon } from '@/lib/icons';

type Permission = {
  icon: LucideIcon;
  title: string;
  sub: string;
  status: 'granted' | 'auto';
};

const PERMISSIONS: Permission[] = [
  { icon: Camera, title: 'Camera', sub: 'Để nhận dạng ký hiệu của bạn', status: 'granted' },
  { icon: Mic, title: 'Micro', sub: 'Để nghe lời nói khi cần thiết', status: 'granted' },
  { icon: Speaker, title: 'Loa / Tai nghe', sub: 'Để phát âm thanh bản dịch', status: 'auto' },
];

export function Step2Permissions() {
  return (
    <>
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-primary-tint text-primary mb-4">
          <Shield size={12} /> Quyền riêng tư là ưu tiên
        </div>
        <h1 className="text-[56px] leading-[1.05] tracking-[-0.03em] text-ink-900">
          Cấp quyền<br />thiết bị một lần.
        </h1>
        <p className="mt-5 text-base text-ink-500 leading-relaxed max-w-[480px]">
          Mình cần camera và micro để hoạt động. Tất cả video và âm thanh đều xử lý ngay trên máy bạn — không gửi đi đâu, không lưu lại.
        </p>

        <div className="mt-9 flex flex-col gap-2.5">
          {PERMISSIONS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs py-4 px-[18px] flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-ink-50 text-ink-900 grid place-items-center">
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-display font-semibold text-base">{p.title}</div>
                  <div className="text-[13px] text-ink-500 mt-0.5">{p.sub}</div>
                </div>
                {p.status === 'granted' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-success-soft text-success">
                    <Check size={12} />Đã cấp
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-ink-50 text-ink-700">
                    Tự động
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-bg-surface rounded-md border border-dashed border-ink-200 flex gap-3 items-start">
          <Info size={18} className="shrink-0" />
          <div className="text-[13px] text-ink-500 leading-[1.5]">
            Bạn có thể thu hồi quyền bất cứ lúc nào trong{' '}
            <b className="text-ink-900">Cài đặt → Quyền riêng tư</b>.
          </div>
        </div>
      </div>

      {/* Right: device illustration */}
      <div className="relative grid place-items-center">
        <div className="relative w-[420px] h-[280px]">
          {/* Laptop */}
          <div
            className="rounded-md p-3 bg-gradient-to-b from-ink-800 to-ink-900"
            style={{ boxShadow: '0 30px 60px -10px rgba(11,27,58,0.35)' }}
          >
            <div className="bg-bg-sunken rounded-[6px] h-[200px] relative overflow-hidden">
              {/* Camera dot */}
              <div
                className="absolute top-[6px] left-1/2 -translate-x-1/2 w-[5px] h-[5px] rounded-full bg-warm"
                style={{ boxShadow: '0 0 8px #F2784B' }}
              />

              {/* Screen content mini */}
              <div className="p-4 pt-5">
                <div className="h-2 w-20 bg-ink-100 rounded" />
                <div className="mt-2.5 h-[110px] bg-ink-900 rounded-[6px] relative grid place-items-center text-white">
                  <Camera size={32} />
                </div>
                <div className="mt-2 flex gap-1">
                  <div className="h-3.5 flex-1 bg-warm rounded-full" />
                  <div className="h-3.5 w-[30px] bg-ink-100 rounded-full" />
                </div>
              </div>
            </div>
          </div>
          {/* Base */}
          <div className="h-2 -mx-4 bg-ink-700 rounded-b-[14px]" />

          {/* Floating permission badges */}
          <div className="absolute -top-2.5 -left-10 bg-bg-surface border border-ink-100 rounded-lg shadow-brand-md py-2 px-3 flex items-center gap-2">
            <div className="w-[26px] h-[26px] rounded-lg bg-success-soft text-success grid place-items-center">
              <Camera size={14} />
            </div>
            <span className="text-xs font-semibold">Camera ✓</span>
          </div>
          <div className="absolute top-[100px] -right-[50px] bg-bg-surface border border-ink-100 rounded-lg shadow-brand-md py-2 px-3 flex items-center gap-2">
            <div className="w-[26px] h-[26px] rounded-lg bg-success-soft text-success grid place-items-center">
              <Mic size={14} />
            </div>
            <span className="text-xs font-semibold">Micro ✓</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default Step2Permissions;
