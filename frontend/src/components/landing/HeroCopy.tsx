import { Check, Hand, Play, Shield, Sparkle, Zap } from '@/lib/icons';

export function HeroCopy() {
  return (
    <div>
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-warm-tint text-warm-deep mb-6">
        <Sparkle size={14} />
        <span>VSL400 · 89.96% Top-1</span>
      </div>

      <h1 className="text-[76px] leading-[0.95] font-semibold tracking-[-0.035em] text-ink-900">
        Cây cầu<br />
        giữa{' '}
        <span className="bg-gradient-to-br from-warm to-warm-deep bg-clip-text text-transparent italic font-display font-medium">
          thinh lặng
        </span>
        <br />
        và lời nói.
      </h1>

      <p className="text-[19px] text-ink-500 leading-relaxed mt-6 max-w-[480px]">
        Dịch ngôn ngữ ký hiệu Việt Nam và giọng nói theo thời gian thực.
        Để mỗi cuộc trò chuyện được lắng nghe — bằng mắt, bằng tai, bằng trái tim.
      </p>

      <div className="flex gap-3 mt-9">
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 bg-warm text-white px-7 py-4 rounded-full text-base font-semibold shadow-warm hover:bg-warm-deep transition-colors"
        >
          <Hand size={18} /> Bắt đầu dịch miễn phí
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 bg-bg-surface text-ink-900 px-[22px] py-3.5 rounded-full text-[15px] font-semibold border-[1.5px] border-ink-100 hover:bg-ink-50 transition-colors"
        >
          <Play size={14} /> Xem demo (2 phút)
        </button>
      </div>

      <div className="flex items-center gap-6 mt-9 text-[13px] text-ink-500">
        <div className="flex items-center gap-2">
          <Check size={16} /> Không cần đăng ký
        </div>
        <div className="flex items-center gap-2">
          <Shield size={16} /> Video xử lý trên thiết bị
        </div>
        <div className="flex items-center gap-2">
          <Zap size={16} /> &lt; 2s độ trễ
        </div>
      </div>
    </div>
  );
}

export default HeroCopy;
