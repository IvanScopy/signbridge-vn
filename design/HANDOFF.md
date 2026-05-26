# SignBridge VN — Design Handoff Package

> Bộ tài liệu thiết kế UI hoàn chỉnh cho repo [signbridge-vn](https://github.com/IvanScopy/signbridge-vn).
> Mục tiêu: dùng Claude Code để lift design này sang React + Tailwind trong repo gốc.

---

## 📦 Trong gói này có gì?

| File / folder | Mục đích |
|---|---|
| **`SignBridge VN - Redesign.html`** | Mở file này để xem 19 artboards trực quan (pan/zoom, click vào artboard để focus fullscreen) |
| **`CLAUDE-CODE-PROMPTS.md`** | 👈 **Bắt đầu từ đây.** Prompts copy-paste từng bước cho Claude Code |
| **`tokens.css`** | Design tokens (colors, fonts, radii, shadows) — dùng làm nguồn cho `globals.css` + `tailwind.config.js` |
| **`shared.jsx`** | Logo, Icons (Ic.*), AppHeader, BrowserChrome — components dùng chung |
| **`screens/`** | 11 file JSX, mỗi file là 1 màn — tham khảo cấu trúc + copy structure khi refactor |
| `design-canvas.jsx` | Wrapper canvas — KHÔNG cần lift sang repo, chỉ dùng để preview |
| `HANDOFF.md` | (file này) Tổng quan |

---

## 🎨 Tóm tắt design philosophy

- **Vibe**: warm + welcoming. Sản phẩm dành cho người khuyết tật → cần cảm giác thân thiện, không lạnh lùng tech.
- **Layout web thực tế**: bỏ split-screen rotated 180° (concept hay nhưng không thực tế cho web). Thay bằng layout 2-column input/output tiêu chuẩn.
- **Brand color**: navy primary + cream surface + **peach/coral accent** cho mọi CTA và moment cảm xúc.
- **Typography**: `Bricolage Grotesque` cho display (rounded, humanist), `DM Sans` cho body. Cả 2 đều hỗ trợ tiếng Việt đầy đủ.

---

## 🎨 Design tokens (cho `tailwind.config.js`)

```js
// frontend/tailwind.config.js — extend.colors
colors: {
  bg: { base: '#F7F3EC', surface: '#FFFFFF', sunken: '#EFE9DF', ink: '#0B1B3A' },
  ink: { 900: '#0B1B3A', 800: '#142A52', 700: '#1E3A66', 500: '#4A5E84',
         400: '#6B7C9E', 300: '#94A4BF', 200: '#C7D0E0', 100: '#E2E7F1', 50: '#F0F2F8' },
  primary: { DEFAULT: '#2546B8', deep: '#1A338A', soft: '#DCE5FB', tint: '#EEF2FD' },
  warm:    { DEFAULT: '#F2784B', deep: '#D85F37', soft: '#FFE6D6', tint: '#FFF1E6' },
  cyan:    { DEFAULT: '#0EA5C4', soft: '#CFEEF5' },
  success: { DEFAULT: '#0E9F6E', soft: '#D7F3E5' },
  danger:  { DEFAULT: '#D14343', soft: '#FCDCD7' },
  warning: { DEFAULT: '#D08700', soft: '#FBEAC1' },
},
fontFamily: {
  display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'sans-serif'],
  body:    ['"DM Sans"', 'ui-sans-serif', 'sans-serif'],
},
borderRadius: {
  xs: '6px', sm: '10px', md: '14px', lg: '20px', xl: '28px', '2xl': '36px',
},
```

Cài Google Fonts trong `frontend/index.html`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

## 📑 19 màn (mapping với repo)

### Trong scope luận văn (17 màn)

| # | Màn | File design | File repo cần làm | Loại |
|---|-----|-------------|--------------------|------|
| 01 | Landing | `screens/landing.jsx` | `pages/Landing.tsx` | MỚI |
| 02-04 | Onboarding (3 bước) | `screens/onboarding.jsx` | `pages/Onboarding.tsx` | MỚI |
| 05-10 | Translator (6 states) | `screens/translator.jsx` | `pages/Translator.tsx` | THAY `App.tsx` |
| 11 | Immersive Mode | `screens/translator-immersive.jsx` | tuỳ chọn | MỚI (creative) |
| 12 | Dictionary | `screens/dictionary.jsx` | `pages/Dictionary.tsx` | MỚI |
| 13 | History | `screens/history.jsx` | `pages/History.tsx` | MỚI |
| 14 | About | `screens/about.jsx` | `pages/About.tsx` | NÂNG CẤP |
| 15 | Settings | `screens/settings.jsx` | `pages/Settings.tsx` | MỚI |
| 16 | States Gallery | `screens/states.jsx` | rải vào các page | TEMPLATE |
| 17 | Mobile | `screens/mobile.jsx` | responsive cho Translator | TEMPLATE |

### Future scope — KHÔNG bắt buộc (2 màn)

| # | Màn | File design | Lưu ý |
|---|-----|-------------|-------|
| 18-19 | Đăng nhập / Đăng ký | `screens/auth.jsx` | Repo hiện tại stateless, không có auth backend. Chỉ làm khi muốn mở rộng có user accounts |

---

## ⚙️ Component mapping (jsx → React+Tailwind)

| Trong design này | Tương đương trong repo |
|------|----|
| `<AppHeader active="translate" />` | Tạo mới — `components/layout/AppHeader.tsx` |
| `<Logo />` | Tạo mới — `components/Logo.tsx` (SVG inline) |
| `Ic.hand`, `Ic.mic`, ... | Cài `lucide-react`, dùng `<Hand />`, `<Mic />`, ... |
| `<SignInputPane />`, `<TextOutputPane />` | Thay thế `DeafHalf.tsx` |
| `<SpeechInputPane />`, `<SignOutputPane />` | Thay thế `HearingHalf.tsx` |
| Camera viewport (dark gradient + landmarks) | Bọc `<video>` từ `CameraRecorder.tsx`, overlay landmarks |
| Mic visualizer (concentric rings) | Mới — animate khi `micStatus === 'recording'` |
| TTS audio player (waveform + play button) | Thay `new Audio(url).play()` bằng custom player UI |
| Top-3 predictions list | Refactor list trong `HearingHalf.tsx` — thêm progress bar + rank badge |
| Sign video player (token strip) | Refactor `SignVideoPlayer.tsx` — thêm token strip ở dưới |

---

## 🔌 Backend wiring — KHÔNG ĐỔI

Mọi API contract trong `lib/api.ts` giữ nguyên:
- `postSignToText(blob) → SignToTextResponse`
- `postTts(gloss) → audio url`
- `postSpeechToText(blob) → { text, latency_ms }`
- `postTextToSigns(text) → { tokens: SignToken[] }`

Chỉ giao diện thay đổi. Pipeline trong `App.tsx` (`handleBlobReady`, `handleAudioBlobReady`) copy nguyên sang `pages/Translator.tsx`.

---

## 📁 Local storage cần thêm

- `signbridge:history` — array bản dịch (cho màn History)
- `signbridge:favorites` — array gloss yêu thích (cho Dictionary)
- `signbridge:settings` — object prefs (camera id, threshold, voice, ...)
- `signbridge:onboarded` — bool, redirect /onboarding nếu false

Đề xuất dùng **Zustand** cho store (nhẹ hơn Redux).

---

## ⚠️ Lưu ý quan trọng về Dictionary

Video trong màn Dictionary là **tài liệu học** (do giáo viên ngôn ngữ ký hiệu quay), **KHÔNG phải training data của mô hình VSL400**.

→ Khi implement:
- Tạo schema/folder riêng cho dictionary videos (VD: `public/dictionary/{gloss}.mp4`)
- Mỗi entry có metadata: `{ word, category, duration, teacher, level }`
- KHÔNG trỏ tới file training data — đó là 2 dataset độc lập

---

## 🚀 Cách bắt đầu

Mở [`CLAUDE-CODE-PROMPTS.md`](./CLAUDE-CODE-PROMPTS.md) và làm theo từng bước.
