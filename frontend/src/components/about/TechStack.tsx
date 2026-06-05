type TechItem = {
  title: string;
  sub: string;
  desc: string;
  accent: string;
};

const ITEMS: TechItem[] = [
  {
    title: 'Pose extraction',
    sub: 'MediaPipe Hands + Pose',
    desc: 'Trích xuất 75 điểm landmark / khung hình từ webcam, không cần GPU.',
    accent: 'bg-primary',
  },
  {
    title: 'Recognition model',
    sub: 'Pose-Transformer',
    desc: '12-layer transformer trên chuỗi pose features. Inference 4MB, chạy CPU.',
    accent: 'bg-warm',
  },
  {
    title: 'Speech recognition',
    sub: 'PhoWhisper-small',
    desc: 'Whisper fine-tune cho tiếng Việt. Cache offline ~1GB.',
    accent: 'bg-cyan',
  },
  {
    title: 'Text-to-speech',
    sub: 'gTTS / VITS-VN',
    desc: '400 file MP3 cache trước cho từng gloss. Phát offline được.',
    accent: 'bg-success',
  },
];

export function TechStack() {
  return (
    <div className="mb-8">
      <h2 className="text-[22px] mb-4 text-ink-900">Cấu trúc kỹ thuật</h2>
      <div className="grid grid-cols-4 gap-4">
        {ITEMS.map((c) => (
          <div
            key={c.title}
            className="bg-bg-surface rounded-lg border border-ink-100 shadow-brand-sm p-5 overflow-hidden relative"
          >
            <div className={`w-8 h-1 rounded-[2px] mb-3.5 ${c.accent}`} />
            <div className="text-[11px] text-ink-400 font-semibold uppercase tracking-[0.06em]">
              {c.title}
            </div>
            <div className="font-display text-[17px] font-semibold text-ink-900 mt-1">
              {c.sub}
            </div>
            <p className="mt-2 text-[13px] text-ink-500 leading-[1.5]">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TechStack;
