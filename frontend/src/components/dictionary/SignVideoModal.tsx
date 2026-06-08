import { useEffect } from 'react';
import type { DictEntry } from '@/lib/api';

type SignVideoModalProps = {
  entry: DictEntry | null;
  onClose: () => void;
};

// Fullscreen modal that plays a dictionary sign's real R2 video.
export function SignVideoModal({ entry, onClose }: SignVideoModalProps) {
  // Close on Escape.
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-bg-surface rounded-xl overflow-hidden shadow-brand-lg w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between py-3 px-4 border-b border-ink-100">
          <div>
            <div className="font-display font-semibold text-[18px] text-ink-900">
              {entry.vietnameseText}
            </div>
            <div className="text-[12px] text-ink-500">{entry.category}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-9 h-9 rounded-full grid place-items-center text-ink-500 hover:bg-ink-50 hover:text-ink-900 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Video */}
        <video
          key={entry.videoUrl}
          src={entry.videoUrl}
          autoPlay
          controls
          loop
          playsInline
          className="w-full bg-black aspect-video"
        />
      </div>
    </div>
  );
}

export default SignVideoModal;
