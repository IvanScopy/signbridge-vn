import { Download, Sparkle } from '@/lib/icons';

export function IntroHeading() {
  return (
    <div>
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-warm-tint text-warm-deep mb-4">
        <Sparkle size={12} /> Khoá luận tốt nghiệp 2025
      </div>

      <h1 className="text-[56px] leading-none tracking-[-0.03em] text-ink-900">
        Một mô hình<br />
        <span className="bg-gradient-to-br from-warm to-warm-deep bg-clip-text text-transparent italic font-medium">
          nhỏ gọn
        </span>
        , dành cho<br />
        người Việt mình.
      </h1>

      <p className="mt-5 text-base text-ink-500 leading-relaxed max-w-[480px]">
        SignBridge VN là một thử nghiệm: liệu một mô hình nhận dạng ngôn ngữ ký hiệu
        có thể chạy ngay trên laptop, không cần GPU đắt tiền, vẫn đủ chính xác
        để dùng thật trong giao tiếp hằng ngày?
      </p>

      {/* Author card */}
      <div className="mt-8 p-5 bg-bg-surface rounded-lg border border-ink-100 flex gap-4 items-center">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-warm to-warm-deep text-white grid place-items-center font-display font-bold text-[22px]">
          TN
        </div>
        <div className="flex-1">
          <div className="font-display font-semibold text-[17px] text-ink-900">
            Tác giả &amp; Hướng dẫn
          </div>
          <div className="text-[13px] text-ink-500 mt-0.5">
            SV thực hiện · GVHD · Trường ĐH
          </div>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 bg-bg-surface text-ink-900 px-4 py-2.5 rounded-full text-[13px] font-semibold border-[1.5px] border-ink-100 hover:bg-ink-50 transition-colors"
        >
          <Download size={14} /> Tải PDF luận văn
        </button>
      </div>
    </div>
  );
}

export default IntroHeading;
