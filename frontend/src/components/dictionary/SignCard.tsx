import { Play, Star } from '@/lib/icons';
import { useFavoritesStore } from '@/lib/store';
import type { SignEntry } from '@/data/dictionary';

type SignCardProps = {
  sign: SignEntry;
};

export function SignCard({ sign: s }: SignCardProps) {
  const isFav = useFavoritesStore((store) => store.glosses.includes(s.word));
  const toggleFav = useFavoritesStore((store) => store.toggle);

  // Per-word offsets so the silhouette hand looks unique per card (match design).
  const handX = 80 + ((s.word.length * 2) % 30);
  const handY = 65 + (s.word.length % 4) * 4;

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm overflow-hidden cursor-pointer hover:shadow-brand-md transition-shadow">
      {/* Video thumbnail */}
      <div className="h-40 relative overflow-hidden bg-gradient-to-b from-ink-700 to-ink-900">
        {/* Soft color spotlight per sign — must stay inline (dynamic color) */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${s.color}40 0%, transparent 60%)`,
          }}
        />

        {/* Demonstrator silhouette: head + shoulders + hand */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 200 160"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="absolute inset-0"
        >
          <circle cx="100" cy="50" r="22" fill="white" opacity="0.18" />
          <path d="M50 130 Q100 95 150 130 L150 160 L50 160 Z" fill="white" opacity="0.12" />
          <g transform={`translate(${handX}, ${handY})`}>
            <path d="M0 30 V12 a3 3 0 0 1 6 0 V26" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M6 26 V8 a3 3 0 0 1 6 0 V26" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M12 26 V10 a3 3 0 0 1 6 0 V28" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M18 28 V16 a3 3 0 0 1 6 0 V42 a8 8 0 0 1-8 8 h-3 c-3 0-4-1-6-3 l-4-5 a1.6 1.6 0 0 1 2.5-2 L6 32"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        {/* Duration badge */}
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white py-0.5 px-2 rounded text-[11px] font-semibold tabular-nums">
          {s.duration}
        </div>

        {/* Fav star toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFav(s.word);
          }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md grid place-items-center transition-colors"
          style={{ color: isFav ? '#F2784B' : 'white' }}
          aria-label={isFav ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        >
          <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
        </button>

        {/* Play overlay */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div
            className="w-12 h-12 rounded-full bg-white/95 grid place-items-center"
            style={{ color: s.color, boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}
          >
            <div className="ml-[3px]">
              <Play size={20} />
            </div>
          </div>
        </div>

        {/* Level pill */}
        <div
          className="absolute bottom-2 right-2 py-0.5 px-2 text-white rounded text-[10px] font-bold"
          style={{
            background:
              s.level === 'Cơ bản'
                ? 'rgba(14,159,110,0.9)'
                : s.level === 'Trung cấp'
                ? 'rgba(208,135,0,0.9)'
                : 'rgba(74,94,132,0.9)',
          }}
        >
          {s.level}
        </div>
      </div>

      {/* Card meta */}
      <div className="py-3 px-3.5">
        <div className="font-display font-semibold text-[17px] text-ink-900">{s.word}</div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[11px] text-ink-500">{s.cat}</span>
          <span className="text-[11px] text-ink-400 flex items-center gap-1">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            {s.teacher}
          </span>
        </div>
      </div>
    </div>
  );
}

export default SignCard;
