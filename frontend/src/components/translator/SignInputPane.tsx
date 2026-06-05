import type { RefObject } from 'react';
import { Camera, Download, Hand, Info } from '@/lib/icons';
import { cn } from '@/lib/utils';

export type TranslatorState = 'idle' | 'recording' | 'processing' | 'result';

type SignInputPaneProps = {
  videoRef: RefObject<HTMLVideoElement>;
  state: TranslatorState;
  onToggleRecording: () => void;
  cameraError: string | null;
  onUploadClick: () => void;
};

export function SignInputPane({
  videoRef,
  state,
  onToggleRecording,
  cameraError,
  onUploadClick,
}: SignInputPaneProps) {
  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';
  const isIdle = state === 'idle';

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm p-6 flex flex-col gap-4 min-h-0">
      {/* Pane header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-ink-900 text-white grid place-items-center">
            <Hand size={18} />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-ink-900">Ký hiệu</div>
            <div className="text-xs text-ink-400">Camera của bạn</div>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide',
            cameraError ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'
          )}
        >
          <span
            className={cn('w-1.5 h-1.5 rounded-full', cameraError ? 'bg-danger' : 'bg-success')}
          />
          {cameraError ? 'Camera lỗi' : 'Camera sẵn sàng'}
        </span>
      </div>

      {/* Video viewport */}
      <div className="flex-1 min-h-[460px] relative overflow-hidden rounded-lg bg-gradient-to-b from-ink-700 to-ink-900">
        {/* Real video element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          data-testid="camera-video"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Idle placeholder overlay (shows over black video when no permission yet) */}
        {isIdle && !cameraError && (
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="text-center text-white">
              <div className="w-14 h-14 mx-auto rounded-full bg-white/10 grid place-items-center">
                <Camera size={26} />
              </div>
              <div className="mt-3.5 text-base font-medium">Đặt tay vào khung hình</div>
              <div className="mt-1.5 text-[13px] opacity-70">Bấm nút bên dưới để bắt đầu</div>
            </div>
          </div>
        )}

        {/* Camera error overlay */}
        {cameraError && (
          <div
            data-testid="camera-error"
            className="absolute inset-0 grid place-items-center pointer-events-none p-6 text-center"
          >
            <div className="bg-danger/90 text-white text-sm font-medium px-4 py-3 rounded-md">
              Camera lỗi: {cameraError}
            </div>
          </div>
        )}

        {/* Recording HUD */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3.5 py-2 rounded-full bg-ink-900/75 backdrop-blur-md text-white text-[13px] font-semibold">
            <span className="sb-pulse-rec w-2 h-2 rounded-full bg-danger" />
            ĐANG GHI
          </div>
        )}

        {/* Processing HUD */}
        {isProcessing && (
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3.5 py-2 rounded-full bg-ink-900/75 backdrop-blur-md text-white text-[13px] font-semibold">
            Đang xử lý...
          </div>
        )}

        {/* Bottom hint */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white text-xs">
          <Info size={12} /> Giữ tay trong khung hình · Ký 1 từ mỗi lần
        </div>
      </div>

      {/* Record button row */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleRecording}
          disabled={isProcessing}
          data-testid="record-button"
          className={cn(
            'flex-1 py-[18px] px-6 rounded-full text-base font-semibold tracking-[-0.01em] text-white flex items-center justify-center gap-2.5 transition-colors',
            isRecording ? 'bg-danger' : 'bg-ink-900 hover:bg-ink-800 shadow-primary-glow',
            isRecording && 'shadow-[0_10px_30px_-6px_rgba(209,67,67,0.4)]',
            isProcessing && 'opacity-60 cursor-not-allowed'
          )}
        >
          {isRecording ? (
            <>
              <span className="w-3 h-3 bg-white rounded-[2px]" /> Kết thúc ký hiệu
            </>
          ) : (
            <>
              <Hand size={18} /> {isProcessing ? 'Đang xử lý...' : 'Bắt đầu ký hiệu'}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onUploadClick}
          aria-label="Tải video lên (Ctrl+Shift+U)"
          className="w-13 h-13 w-[52px] h-[52px] rounded-full bg-bg-surface border border-ink-100 grid place-items-center text-ink-700 hover:bg-ink-50 transition-colors"
        >
          <Download size={18} />
        </button>
      </div>
    </div>
  );
}

export default SignInputPane;
