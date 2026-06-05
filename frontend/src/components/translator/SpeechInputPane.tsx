import { Mic } from '@/lib/icons';
import { cn } from '@/lib/utils';
import type { TranslatorState } from './SignInputPane';

type SpeechInputPaneProps = {
  state: TranslatorState;
  onToggleRecording: () => void;
  micError: string | null;
};

export function SpeechInputPane({ state, onToggleRecording, micError }: SpeechInputPaneProps) {
  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';

  return (
    <div className="bg-bg-surface border border-ink-100 rounded-lg shadow-brand-sm p-6 flex flex-col gap-4 min-h-0">
      {/* Pane header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-ink-900 text-white grid place-items-center">
            <Mic size={18} />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-ink-900">Lời nói</div>
            <div className="text-xs text-ink-400">Micro của bạn</div>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide',
            micError ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'
          )}
        >
          <span className={cn('w-1.5 h-1.5 rounded-full', micError ? 'bg-danger' : 'bg-success')} />
          {micError ? 'Micro lỗi' : 'Micro sẵn sàng'}
        </span>
      </div>

      {/* Mic viewport */}
      <div className="flex-1 min-h-[360px] rounded-lg grid place-items-center relative overflow-hidden bg-gradient-to-b from-primary-tint to-bg-sunken">
        <div className="relative grid place-items-center">
          {isRecording && (
            <>
              <div className="sb-ring absolute w-[180px] h-[180px] rounded-full bg-primary-soft opacity-50" />
              <div className="sb-ring delay-1 absolute w-[180px] h-[180px] rounded-full bg-primary-soft opacity-50" />
              <div className="sb-ring delay-2 absolute w-[180px] h-[180px] rounded-full bg-primary-soft opacity-50" />
            </>
          )}
          <div
            className={cn(
              'relative w-[180px] h-[180px] rounded-full grid place-items-center text-white transition-colors',
              isRecording ? 'bg-danger' : 'bg-primary'
            )}
            style={{
              boxShadow: isRecording
                ? '0 20px 40px -8px rgba(209,67,67,0.45)'
                : '0 20px 40px -8px rgba(37,70,184,0.45)',
            }}
          >
            {isRecording ? (
              <div className="flex items-center gap-1 text-white">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="sb-wave-bar"
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      height: 8 + (i % 3) * 8,
                      background: 'white',
                      width: 5,
                    }}
                  />
                ))}
              </div>
            ) : (
              <Mic size={64} />
            )}
          </div>
        </div>

        <div className="absolute bottom-7 text-center">
          <div className="font-display text-2xl font-medium text-ink-900">
            {isRecording ? 'Đang nghe...' : isProcessing ? 'Đang xử lý...' : 'Nhấn để nói'}
          </div>
          <div className="mt-1 text-[13px] text-ink-500">
            {isRecording ? 'Nói rõ và đầy đủ câu' : 'Nói tiếng Việt tự nhiên'}
          </div>
        </div>
      </div>

      {/* Record button */}
      <button
        type="button"
        onClick={onToggleRecording}
        disabled={isProcessing}
        data-testid="mic-button"
        className={cn(
          'py-[18px] px-6 rounded-full text-base font-semibold text-white flex items-center justify-center gap-2.5 transition-colors shadow-primary-glow',
          isRecording ? 'bg-danger' : 'bg-ink-900 hover:bg-ink-800',
          isProcessing && 'opacity-60 cursor-not-allowed'
        )}
      >
        {isRecording ? (
          <>
            <span className="w-3 h-3 bg-white rounded-[2px]" /> Dừng thu âm
          </>
        ) : (
          <>
            <Mic size={18} /> {isProcessing ? 'Đang xử lý...' : 'Bắt đầu nói'}
          </>
        )}
      </button>
    </div>
  );
}

export default SpeechInputPane;
