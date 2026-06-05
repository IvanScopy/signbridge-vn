import {
  Row,
  Section,
  SegmentedControl,
  Select,
  Slider,
  Toggle,
} from '@/components/settings/controls';
import {
  useSettingsStore,
  type CameraQuality,
  type MaxRecordSec,
  type VoiceVariant,
} from '@/lib/store';

const CAMERA_QUALITIES = ['480p', '720p', '1080p'] as const satisfies readonly CameraQuality[];
const MAX_RECORD_SECS = [3, 5, 10] as const satisfies readonly MaxRecordSec[];
const VOICE_VARIANTS = ['Nữ Bắc', 'Nam Bắc', 'Nữ Nam'] as const satisfies readonly VoiceVariant[];

export function DeviceSection() {
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);

  return (
    <>
      <Section title="Camera" subtitle="Thiết lập webcam dùng để nhận dạng ký hiệu">
        <Row label="Camera đang dùng" hint="Chọn webcam phù hợp">
          <Select value={settings.cameraLabel} />
        </Row>
        <Row label="Chất lượng" hint="Cao hơn = chính xác hơn nhưng tốn pin">
          <SegmentedControl
            options={CAMERA_QUALITIES}
            value={settings.cameraQuality}
            onChange={(v) => update({ cameraQuality: v })}
            formatLabel={(v) => v}
          />
        </Row>
        <Row label="Lật ngang khung hình" hint="Bật để giống gương soi">
          <Toggle
            on={settings.mirrorCamera}
            onChange={(v) => update({ mirrorCamera: v })}
            label="Lật ngang khung hình"
          />
        </Row>
        <Row label="Tự động lấy nét">
          <Toggle
            on={settings.autoFocusCamera}
            onChange={(v) => update({ autoFocusCamera: v })}
            label="Tự động lấy nét"
          />
        </Row>
        <Row label="Hiển thị landmarks" hint="Cho thấy 21 điểm tay khi đang ghi" last>
          <Toggle
            on={settings.showLandmarks}
            onChange={(v) => update({ showLandmarks: v })}
            label="Hiển thị landmarks"
          />
        </Row>
      </Section>

      <Section title="Nhận dạng" subtitle="Tinh chỉnh cách mô hình hoạt động">
        <Row
          label="Ngưỡng tin cậy"
          hint={
            <>
              Chỉ hiển thị dự đoán có độ tin cậy trên ngưỡng — <b>khuyến nghị 70%</b>
            </>
          }
        >
          <Slider
            value={Math.round(settings.threshold * 100)}
            onChange={(v) => update({ threshold: v / 100 })}
          />
        </Row>
        <Row label="Thời lượng ghi tối đa" hint="Sau khoảng này sẽ tự dừng">
          <SegmentedControl
            options={MAX_RECORD_SECS}
            value={settings.maxRecordSec}
            onChange={(v) => update({ maxRecordSec: v })}
            formatLabel={(v) => `${v}s`}
          />
        </Row>
        <Row label="Hiển thị Top-3 dự đoán" hint="Tắt nếu muốn giao diện gọn">
          <Toggle
            on={settings.showTop3}
            onChange={(v) => update({ showTop3: v })}
            label="Hiển thị Top-3 dự đoán"
          />
        </Row>
        <Row label="Phát âm thanh tự động" hint="Phát TTS ngay khi có kết quả" last>
          <Toggle
            on={settings.autoPlayTts}
            onChange={(v) => update({ autoPlayTts: v })}
            label="Phát âm thanh tự động"
          />
        </Row>
      </Section>

      <Section title="Micro & giọng nói" subtitle="Thiết lập thu âm và TTS">
        <Row label="Micro đang dùng">
          <Select value={settings.micLabel} />
        </Row>
        <Row label="Khử tiếng ồn" hint="Lọc tiếng quạt, gió, ồn nền">
          <Toggle
            on={settings.noiseSuppression}
            onChange={(v) => update({ noiseSuppression: v })}
            label="Khử tiếng ồn"
          />
        </Row>
        <Row label="Giọng đọc TTS">
          <SegmentedControl
            options={VOICE_VARIANTS}
            value={settings.voiceVariant}
            onChange={(v) => update({ voiceVariant: v })}
          />
        </Row>
        <Row label="Tốc độ đọc" last>
          <Slider
            value={settings.ttsSpeed}
            onChange={(v) => update({ ttsSpeed: v })}
          />
        </Row>
      </Section>
    </>
  );
}

export default DeviceSection;
