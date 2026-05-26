# 🤖 Prompts cho Claude Code

> Copy-paste TỪNG prompt một, theo thứ tự, vào Claude Code đang mở trong repo `signbridge-vn`.
> Đợi prompt trước xong rồi mới chuyển sang prompt tiếp theo.

---

## 📦 Bước 0 — Setup (chỉ làm 1 lần)

**1.** Tải project design này về máy (ấn nút Download project ở góc preview, hoặc dùng menu Files → Export).

**2.** Giải nén, đặt cạnh repo `signbridge-vn`. Cấu trúc:
```
~/projects/
├── signbridge-vn/         ← repo gốc
└── signbridge-design/     ← thư mục vừa giải nén (chứa file design này)
```

**3.** Mở terminal trong `signbridge-vn`, chạy:
```bash
claude
```

**4.** Cho Claude Code đọc bộ design (paste vào):

```
Tao có một bộ thiết kế UI mới cho dự án này, nằm ở thư mục `./design/`.

Trước khi bắt đầu code, hãy:
1. Đọc `./design/HANDOFF.md` — tổng quan + design tokens
2. Đọc `./design/tokens.css` — design tokens chi tiết
3. Đọc `./design/shared.jsx` — Logo, Icons, AppHeader dùng chung
4. Liệt kê tất cả file trong `./design/screens/`

Sau đó, tóm tắt cho tao:
- Có bao nhiêu màn cần làm
- Design system gồm những token nào (colors, fonts, spacing, radii)
- Component nào dùng chung
- Đề xuất thứ tự refactor (làm shared trước hay theo từng màn?)

KHÔNG sửa code repo lúc này. Chỉ đọc và lên kế hoạch.
```

---

## 🎨 Bước 1 — Setup design tokens & shared components

```
Bắt đầu refactor. Bước 1: setup nền tảng.

Hãy làm các việc sau (đừng quên git diff trước khi commit):

1. Cài thêm dependencies cần thiết:
   - `lucide-react` cho icons (thay thế Ic.* trong design)
   - `react-router-dom` cho routing nhiều trang
   - `clsx` hoặc `tailwind-merge` cho conditional classes

2. Cập nhật `frontend/src/styles/globals.css`:
   - Đổi theme HSL vars theo brand mới (warm cream + navy + peach):
     • --background: 40 41% 95%
     • --foreground: 220 53% 14%
     • --primary: 226 66% 43%
     • --accent: 17 86% 62%
     • --radius: 0.875rem
   - Thêm font import: Bricolage Grotesque + DM Sans
   - Tham khảo `../signbridge-design/tokens.css` cho values

3. Cập nhật `frontend/tailwind.config.js`:
   - Mở rộng colors theo bảng trong HANDOFF.md (ink, primary, warm, cyan, success, danger, warning + soft/tint variants)
   - Đăng ký fonts: display (Bricolage Grotesque), body (DM Sans)
   - Tham khảo HANDOFF.md mục "Design tokens"

4. Tạo các file mới:
   - `src/components/Logo.tsx` — copy logo SVG từ `shared.jsx`
   - `src/components/layout/AppHeader.tsx` — copy AppHeader, dùng Lucide icons thay Ic.*, dùng react-router NavLink
   - `src/lib/icons.ts` — re-export các icons từ lucide-react với tên ngắn nếu cần

5. Verify: chạy `npm run dev` và đảm bảo build pass, không có warning về CSS vars hay font.

Khi xong, show tao diff của globals.css + tailwind.config.js để confirm.
```

---

## 🏠 Bước 2 — Layout shell + Routing

```
Bước 2: setup routing + layout shell.

1. Tạo `src/main.tsx` (hoặc cập nhật) với react-router:
   - Route `/` → LandingPage (mới)
   - Route `/onboarding` → OnboardingFlow (mới, 3 steps)
   - Route `/translate` → TranslatorPage (refactor từ App.tsx hiện tại)
   - Route `/dictionary` → DictionaryPage (mới)
   - Route `/history` → HistoryPage (mới)
   - Route `/about` → AboutPage (mới — tách khỏi Dialog hiện tại)
   - Route `/settings` → SettingsPage (mới)

2. Tạo `src/components/layout/AppShell.tsx`:
   - Wrap AppHeader + Outlet của react-router
   - Một số trang (LandingPage, OnboardingFlow, Auth) KHÔNG dùng shell — chúng tự render header riêng

3. Tạo `src/lib/store.ts` — Zustand store (cài `zustand` nếu chưa có) cho:
   - history: SavedTranslation[]  (lưu vào localStorage key `signbridge:history`)
   - favorites: string[] (gloss yêu thích, key `signbridge:favorites`)
   - settings: UserSettings (key `signbridge:settings`)
   - onboarded: boolean (key `signbridge:onboarded`)

4. Trong route `/`, redirect sang `/onboarding` nếu chưa onboarded, ngược lại stay LandingPage.

Verify: navigate manual giữa các route (placeholder pages "TODO" cũng được), không crash.
```

---

## 🖼️ Bước 3 — Refactor TỪNG MÀN (làm theo thứ tự ưu tiên)

Template prompt — đổi `{N}` và `{tên màn}` cho từng lần:

```
Bước 3.{N}: Refactor màn "{tên màn}".

1. Đọc file thiết kế: `../signbridge-design/screens/{filename}.jsx`
2. Tạo (hoặc cập nhật) file React tương ứng trong repo:
   - Path: `src/pages/{PageName}.tsx`
   - Tách subcomponent ra `src/components/{module}/` nếu cần (mỗi component < 200 dòng)

3. Convert quy tắc:
   - Đổi tất cả `style={{ ... }}` inline thành Tailwind classes
   - Đổi `var(--ink-900)` → Tailwind token (VD: `text-ink-900`, `bg-ink-900`)
   - Đổi `Ic.hand` → `<Hand />` từ lucide-react (Ic.* map tới Lucide tên tương đương)
   - Giữ NGUYÊN copy tiếng Việt, không sửa
   - Giữ NGUYÊN layout, spacing, hierarchy

4. Wire data:
   - Nếu màn cần data từ store (history, favorites, ...) → đọc từ Zustand store, KHÔNG hardcode
   - Nếu màn cần state local (form input, recording state) → useState
   - Nếu màn cần backend API → reuse `lib/api.ts` hiện tại

5. Test: route đến màn này, screenshot so sánh với artboard tương ứng trong design. Báo cho tao những chỗ khác biệt nếu có.

Khi xong, show diff và đợi tao confirm trước khi sang màn tiếp theo.
```

### Thứ tự refactor đề xuất (từ dễ đến khó):

| # | Tên màn (Vietnamese) | Design file | Page file |
|---|---------------------|-------------|-----------|
| 1 | About | `screens/about.jsx` | `pages/About.tsx` |
| 2 | Landing | `screens/landing.jsx` | `pages/Landing.tsx` |
| 3 | Onboarding (3 bước) | `screens/onboarding.jsx` | `pages/Onboarding.tsx` |
| 4 | Dictionary | `screens/dictionary.jsx` | `pages/Dictionary.tsx` |
| 5 | History | `screens/history.jsx` | `pages/History.tsx` |
| 6 | Settings | `screens/settings.jsx` | `pages/Settings.tsx` |
| 7 | **Translator (core)** | `screens/translator.jsx` | `pages/Translator.tsx` |
| 8 | States (empty/error/loading) | `screens/states.jsx` | rải vào các page có dùng |
| 9 | Mobile responsive | `screens/mobile.jsx` | media queries trong Translator |

**Translator để cuối** vì phức tạp nhất — phải wire camera + mic + 4 API endpoints. Khi đến bước này, paste prompt riêng:

```
Bước 3.7: Refactor Translator — đây là trang quan trọng nhất.

Đọc:
1. `../signbridge-design/screens/translator.jsx` — UI mới (Safe variant)
2. `frontend/src/App.tsx` — pipeline hiện tại (giữ NGUYÊN logic)
3. `frontend/src/components/DeafHalf.tsx` — sẽ thay bằng SignInputPane + TextOutputPane
4. `frontend/src/components/HearingHalf.tsx` — sẽ thay bằng SpeechInputPane + SignOutputPane

Tạo `pages/Translator.tsx`:
- State: flow ('A'|'B'), state ('idle'|'recording'|'processing'|'result'), toàn bộ state hiện tại trong App.tsx (deafResult, hearingResult, ...)
- Layout: 2-column workspace như design (không xoay 180° nữa)
- Wire 4 API: postSignToText, postTts, postSpeechToText, postTextToSigns — copy nguyên handler từ App.tsx
- Sub-components trong `src/components/translator/`:
  • SignInputPane.tsx (camera + record button)
  • TextOutputPane.tsx (kết quả + top-3 + audio player)
  • SpeechInputPane.tsx (mic visualizer + record)
  • SignOutputPane.tsx (sign video + token strip)
  • FlowSwitcher.tsx (toggle A/B)
  • RecentStrip.tsx (chip list ở footer)

Sau khi xong: lưu mỗi translation thành công vào store.history (cập nhật ngay).

QUAN TRỌNG: KHÔNG sửa `lib/api.ts`. KHÔNG đổi response shape. Chỉ thay UI.
```

---

## ✅ Bước 4 — Polish & verify

```
Cuối cùng: polish & verify toàn bộ app.

1. A11y check:
   - Mọi icon button có `aria-label`
   - Recording badge có `role="status"` và `aria-live="polite"`
   - Focus ring rõ ràng (test bằng Tab)
   - Color contrast: text quan trọng phải đạt AA (4.5:1)

2. Vietnamese text:
   - Test render diacritics rõ ràng: "khiếm thính", "cảm ơn", "tạm biệt", "uống nước"
   - Đảm bảo `lang="vi"` trên <html>

3. Responsive:
   - Test trang Translator ở 390px (iPhone), 768px (iPad), 1440px (desktop)
   - Mobile dùng bottom tab bar (tham khảo `screens/mobile.jsx`)

4. Loading & error states:
   - Camera permission denied → hiển thị card từ States gallery
   - API timeout → toast hoặc inline error
   - Low confidence (<70%) → hiển thị suggestion list (tham khảo states.jsx)

5. Chạy lint + typecheck:
   - `npm run lint`
   - `npm run build`
   - Fix mọi warning TypeScript

6. Commit theo từng màn (đừng commit 1 cục to):
   - "feat(theme): apply new design tokens"
   - "feat(routing): add multi-page routing"
   - "feat(landing): add landing page"
   - ...

Báo cho tao khi xong.
```

---

## 🆘 Khi gặp vấn đề

Paste cho Claude Code:

```
Tao gặp vấn đề ở [mô tả]. 

Hãy:
1. Đọc lại `../signbridge-design/screens/{file liên quan}.jsx`
2. So sánh với code hiện tại
3. Đề xuất 2-3 cách fix, KHÔNG sửa ngay
4. Đợi tao chọn cách rồi mới sửa
```

---

## 💡 Mẹo dùng Claude Code hiệu quả

- **Không bao giờ paste cả 17 màn một lúc**. Làm từng màn, review từng diff.
- **Git commit thường xuyên**. Mỗi màn xong là commit. Có thể revert nếu sai.
- **Khi Claude Code hỏi "Có muốn tạo thêm component X không?"** — thường nên đồng ý nếu logic > 50 dòng.
- **Nếu Claude Code đổi copy tiếng Việt** — nhắc nó "giữ NGUYÊN copy, không dịch sang tiếng Anh, không paraphrase".
- **Nếu màn render xấu hơn design** — paste screenshot artboard kèm prompt, Claude Code sẽ so sánh và sửa.
