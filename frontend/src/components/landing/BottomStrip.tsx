import { Star } from '@/lib/icons';

const AVATAR_BGS = ['#F2784B', '#2546B8', '#0EA5C4', '#0E9F6E'];
const AVATAR_INITIALS = ['MH', 'TT', 'LA', 'NK'];

const BADGES = [
  { icon: '🎓', title: 'Luận văn ĐH', sub: 'VSL400 dataset' },
  { icon: '🧠', title: 'Pose-Transformer', sub: 'MediaPipe + PhoWhisper' },
  { icon: '🇻🇳', title: 'Tiếng Việt', sub: 'TTS gMeta cache offline' },
];

export function BottomStrip() {
  return (
    <div className="mx-14 mb-8 px-7 py-5 bg-bg-surface rounded-xl border border-ink-100 shadow-brand-xs flex items-center justify-between">
      {/* Avatars + rating */}
      <div className="flex items-center gap-3">
        <div className="flex">
          {AVATAR_INITIALS.map((initials, i) => (
            <div
              key={initials}
              className={`w-8 h-8 rounded-full border-2 border-white text-white grid place-items-center text-[11px] font-bold ${
                i ? '-ml-2' : ''
              }`}
              style={{ background: AVATAR_BGS[i] }}
            >
              {initials}
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center gap-1 text-warm">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={14} fill="currentColor" />
            ))}
            <span className="text-[13px] font-semibold text-ink-900 ml-1.5">4.9</span>
          </div>
          <div className="text-xs text-ink-500">Hơn 2,400 người dùng đã trải nghiệm</div>
        </div>
      </div>

      <div className="h-8 w-px bg-ink-100" />

      {/* Trust badges */}
      <div className="flex items-center gap-8 text-xs text-ink-500">
        {BADGES.map((b) => (
          <div key={b.title} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-[6px] bg-ink-50 grid place-items-center">
              {b.icon}
            </div>
            <div>
              <div className="font-semibold text-ink-900">{b.title}</div>
              <div className="text-[11px]">{b.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BottomStrip;
