import { Play, Star } from '@/lib/icons';
import { useFavoritesStore } from '@/lib/store';
import { colorForWord } from '@/data/dictionary';
import type { DictEntry } from '@/lib/api';

type SignCardProps = {
  entry: DictEntry;
  onOpen: (entry: DictEntry) => void;
};

export function SignCard({ entry, onOpen }: SignCardProps) {
  const word = entry.vietnameseText;
  const color = colorForWord(word);
  const isFav = useFavoritesStore((store) => store.glosses.includes(word));
  const toggleFav = useFavoritesStore((store) => store.toggle);

  // Per-word offsets so the silhouette hand looks unique per card (match design).
  const handX = 80 + ((word.length * 2) % 30);
  const handY = 65 + (word.length % 4) * 4;

  return (
    <div
      onClick={() => onOpen(entry)}
      className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm overflow-hidden cursor-pointer hover:shadow-brand-md transition-shadow"
    >
      {/* Video thumbnail */}
      <div className="h-40 relative overflow-hidden bg-gradient-to-b from-ink-700 to-ink-900">
        {/* Soft color spotlight per sign — must stay inline (dynamic color) */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${color}40 0%, transparent 60%)`,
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

        {/* Fav star toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFav(word);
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
            style={{ color, boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}
          >
            <div className="ml-[3px]">
              <Play size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Card meta */}
      <div className="py-3 px-3.5">
        <div className="font-display font-semibold text-[17px] text-ink-900">{word}</div>
        <div className="mt-1.5">
          <span className="text-[11px] text-ink-500">{entry.category}</span>
        </div>
      </div>
    </div>
  );
}

export default SignCard;
