import { AlertTriangle, Book } from 'lucide-react';

const DATASET_CHIPS = ['400 từ', '~12,000 video', '30 người ký', '10 chủ đề'];

const LIMITATIONS = [
  "Từ vựng giới hạn 400 từ — chưa có 'xin chào', đại từ nhân xưng, từ để hỏi.",
  'Mô hình chỉ nhận 1 ký hiệu mỗi lần ghi — chưa hỗ trợ câu liên tục.',
  'Độ chính xác giảm nếu ánh sáng yếu hoặc nền phức tạp.',
  'TTS dùng cache offline — chỉ phát được những từ đã pre-generate.',
];

export function DatasetLimitations() {
  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      {/* Dataset card */}
      <div className="bg-bg-surface rounded-lg border border-ink-100 shadow-brand-sm p-6">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-[10px] bg-primary-tint text-primary grid place-items-center">
            <Book size={18} />
          </div>
          <div>
            <div className="font-display font-semibold text-[17px] text-ink-900">
              Dữ liệu VSL400
            </div>
            <div className="text-xs text-ink-500">Nguyen et al., 2024</div>
          </div>
        </div>
        <p className="text-sm text-ink-700 leading-relaxed italic">
          “VSL400: A Vietnamese Sign Language Recognition Dataset Using Pose-Based Transformer.”
        </p>
        <div className="flex gap-2 mt-4 flex-wrap">
          {DATASET_CHIPS.map((c) => (
            <span
              key={c}
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-ink-50 text-ink-700 tracking-wide"
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      {/* Limitations card */}
      <div className="rounded-lg shadow-brand-sm p-6 bg-warning-soft border border-[#F2D58F]">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-[10px] bg-white/60 text-warning grid place-items-center">
            <AlertTriangle size={18} />
          </div>
          <div>
            <div className="font-display font-semibold text-[17px] text-[#7C5703]">
              Giới hạn cần lưu ý
            </div>
            <div className="text-xs text-[#A37200]">Đây là demo nghiên cứu</div>
          </div>
        </div>
        <ul className="m-0 p-0 list-none flex flex-col gap-2">
          {LIMITATIONS.map((t) => (
            <li
              key={t}
              className="flex items-start gap-2 text-[13px] text-[#5A3F02] leading-[1.5]"
            >
              <span className="mt-[7px] w-1 h-1 rounded-full bg-warning flex-shrink-0" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default DatasetLimitations;
