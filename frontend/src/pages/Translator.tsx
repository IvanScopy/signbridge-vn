import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Expand, Refresh, Swap } from '@/lib/icons';
import { FlowSwitcher, type Flow } from '@/components/translator/FlowSwitcher';
import { SignInputPane } from '@/components/translator/SignInputPane';
import { TextOutputPane } from '@/components/translator/TextOutputPane';
import { SpeechInputPane } from '@/components/translator/SpeechInputPane';
import { SignOutputPane } from '@/components/translator/SignOutputPane';
import { RecentStrip } from '@/components/translator/RecentStrip';
import { useTranslatorPipeline } from '@/components/translator/useTranslatorPipeline';

export default function TranslatorPage() {
  const [flow, setFlow] = useState<Flow>('A');
  const navigate = useNavigate();
  const p = useTranslatorPipeline();

  return (
    <div className="flex-1 flex flex-col lg:overflow-hidden">
      {/* Flow switcher row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between px-4 lg:px-8 pt-4 lg:pt-6 pb-4">
        <div className="hidden lg:block">
          <div className="text-xs font-semibold text-ink-400 uppercase tracking-[0.08em]">
            Trình dịch
          </div>
          <h1 className="text-[26px] mt-1 text-ink-900">Chọn hướng dịch</h1>
        </div>

        <FlowSwitcher flow={flow} onFlowChange={setFlow} />

        <div className="hidden lg:flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/translate/immersive')}
            className="inline-flex items-center gap-2 bg-ink-900 text-white px-4 py-2.5 rounded-full text-[13px] font-semibold hover:bg-ink-800 transition-colors"
          >
            <Expand size={14} /> Toàn màn hình
          </button>
          <button
            type="button"
            onClick={() => setFlow((f) => (f === 'A' ? 'B' : 'A'))}
            className="inline-flex items-center gap-2 bg-bg-surface text-ink-900 px-4 py-2.5 rounded-full text-[13px] font-semibold border-[1.5px] border-ink-100 hover:bg-ink-50 transition-colors"
          >
            <Swap size={14} /> Đổi chiều
          </button>
          <button
            type="button"
            onClick={p.startOver}
            className="inline-flex items-center gap-2 bg-transparent text-ink-700 px-3.5 py-2.5 rounded-full text-[13px] font-medium hover:text-ink-900 transition-colors"
          >
            <Refresh size={14} /> Bắt đầu lại
          </button>
        </div>
      </div>

      {/* Workspace */}
      <div className="flex-1 px-4 lg:px-8 pb-6 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 lg:overflow-hidden">
        {flow === 'A' ? (
          <>
            <SignInputPane
              videoRef={p.videoRef}
              state={p.flowAState}
              onToggleRecording={p.toggleRecording}
              cameraError={p.cameraError}
              onUploadClick={() => p.uploadInputRef.current?.click()}
            />
            <TextOutputPane
              state={p.flowAState}
              prediction={p.prediction}
              ttsAudioUrl={p.ttsAudioUrl}
              ttsAvailable={p.ttsAvailable}
              errorMsg={p.flowAError}
              onRetry={p.startOver}
              onPickGloss={p.speakGloss}
            />
          </>
        ) : (
          <>
            <SpeechInputPane
              state={p.flowBState}
              onToggleRecording={p.toggleMicRecording}
              micError={p.micError}
            />
            <SignOutputPane
              state={p.flowBState}
              transcript={p.transcript}
              tokens={p.signTokens}
              errorMsg={p.flowBError}
              onRetry={p.startOver}
            />
          </>
        )}
      </div>

      <RecentStrip />

      {/* Hidden file picker triggered by Ctrl+Shift+U or upload button */}
      <input
        ref={p.uploadInputRef}
        type="file"
        accept="video/webm"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            e.target.value = '';
            p.handleBlobReady(file);
          }
        }}
      />
    </div>
  );
}
