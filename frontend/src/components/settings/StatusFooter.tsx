import { Check, Refresh } from '@/lib/icons';

export function StatusFooter() {
  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs p-4 flex items-center justify-between mt-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-[10px] bg-success-soft text-success grid place-items-center">
          <Check size={18} />
        </div>
        <div>
          <div className="font-display font-semibold text-[15px] text-ink-900">
            Hệ thống đang chạy ổn định
          </div>
          <div className="text-xs text-ink-500 mt-0.5">
            Mô hình v1.0 · Cache TTS 400/400 file · GPU active · Phiên bản 0.4.2
          </div>
        </div>
      </div>
      <button
        type="button"
        className="inline-flex items-center gap-2 bg-bg-surface text-ink-900 py-2 px-3.5 rounded-full text-[13px] font-semibold border-[1.5px] border-ink-100 hover:bg-ink-50 transition-colors"
      >
        <Refresh size={14} /> Kiểm tra cập nhật
      </button>
    </div>
  );
}

export default StatusFooter;
