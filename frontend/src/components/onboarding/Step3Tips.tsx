import { Sparkle } from '@/lib/icons';

const TIPS = [
  {
    num: '01',
    title: 'Ánh sáng tốt',
    desc: 'Đảm bảo phòng sáng. Ánh sáng nên chiếu từ phía trước, không phải sau lưng.',
  },
  {
    num: '02',
    title: 'Khoảng cách 60-80cm',
    desc: 'Ngồi cách webcam một sải tay để cả bàn tay và phần trên cơ thể vào khung hình.',
  },
  {
    num: '03',
    title: 'Nền đơn giản',
    desc: 'Tường trống hoặc nền đồng màu giúp mô hình nhận dạng chính xác hơn.',
  },
  {
    num: '04',
    title: 'Ký một từ mỗi lần',
    desc: "Demo hiện tại nhận từng từ. Hãy bấm 'Kết thúc' sau mỗi ký hiệu để xem kết quả.",
  },
];

export function Step3Tips() {
  return (
    <>
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-warm-tint text-warm-deep mb-4">
          <Sparkle size={12} /> Mẹo dùng tốt hơn
        </div>
        <h1 className="text-[56px] leading-[1.05] tracking-[-0.03em] text-ink-900">
          Vài lưu ý<br />để dịch chính xác hơn.
        </h1>
        <p className="mt-4 text-base text-ink-500 leading-relaxed max-w-[460px]">
          Mô hình hoạt động tốt nhất trong điều kiện sau:
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {TIPS.map((t) => (
          <div
            key={t.num}
            className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-xs p-[22px]"
          >
            <div className="font-display text-[36px] font-bold text-warm tracking-[-0.03em] leading-none">
              {t.num}
            </div>
            <div className="mt-3 font-display text-lg font-semibold text-ink-900">
              {t.title}
            </div>
            <p className="mt-1.5 text-[13px] text-ink-500 leading-[1.5]">{t.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default Step3Tips;
