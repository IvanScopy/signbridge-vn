# WORKFLOW — Milestone 2 (Redesign + Real Auth)

> **Mô hình 2 TRACK (đừng trộn):**
> - **TRACK A — AUTH (dùng GSD):** chỉ phần backend auth (logic + bảo mật). plan → báo cáo → execute.
> - **TRACK B — UI (KHÔNG dùng GSD):** toàn bộ giao diện. Port từng artboard 1:1 bằng PROMPT, gate bằng `/design-review` + mắt mày.
>
> **Cách dùng file:** mỗi step có khối ` ``` ` → copy → dán → gửi. Slash thuần thì gõ thẳng; prompt thì dán cả đoạn.
>
> **Luật bất di bất dịch:**
> - `master` = bản demo bảo vệ, KHÔNG đụng. Mọi việc trên branch `redesign-ui`.
> - `design/` = HỢP ĐỒNG. GSD/skill nào mâu thuẫn với artboard → artboard thắng.
> - Translator (Flow A+B) PHẢI chạy KHÔNG cần login.
> - Báo cáo docx = ngoài cả 2 track, mày tự chạy (xem cuối file).
>
> **Skill UI — đã chốt sau khi kiểm tra:**
> - ❌ KHÔNG `frontend-design` (nó tự chế aesthetic bạo → phá design của mày).
> - ❌ KHÔNG `gsd-ui-phase`, `design-html` (đẻ thiết kế riêng).
> - ✅ Builder UI = PROMPT port 1:1 (mẫu ở TRACK B). Gate = `/design-review` (chụp screenshot so artboard). KHÔNG có skill "artboard→code 1:1" — đừng đi tìm nữa.

---

# TRACK A — AUTH BACKEND (dùng GSD)

Phạm vi: bảng `users`, passlib/bcrypt, JWT/session, `/api/auth/*`, sửa CORS. **Chỉ backend** — màn login/register nằm ở TRACK B.

### A.0 — Tạo milestone (LỆNH ĐẦU TIÊN — bắt buộc trước mọi thứ)
> Project đã có `.planning/` (v1 xong) → đây là entry **brownfield** của GSD: questioning → (research) → requirements → roadmap. PHẢI chạy trước, vì chưa có phase auth trong ROADMAP thì không discuss/plan được.
```
/gsd-new-milestone Real Auth (M2)
```
Dán khi nó hỏi "what's next":
```
GSD CHỈ quản phần auth backend của Milestone 2 (users table, /api/auth/*, JWT, hash, CORS). Phần UI redesign + báo cáo làm NGOÀI GSD — ĐỪNG tạo phase cho chúng. Roadmap chỉ gồm (các) phase auth backend. Translator KHÔNG cần login.
```
✅ Xong khi: `.planning/ROADMAP.md` + `REQUIREMENTS.md` có phase auth.

### A.1 — (TÙY CHỌN) Brainstorm auth (chốt vùng xám)
```
/gsd-discuss-phase auth
```
Dán khi nó hỏi:
```
Chốt: (1) JWT vs session-cookie; (2) lưu token ở đâu (localStorage vs httpOnly cookie); (3) endpoint cần có: register, login, logout, me; (4) route nào server bắt buộc auth — KHÔNG có cái nào của Translator/Dictionary; (5) hash bcrypt + độ dài mật khẩu tối thiểu; (6) bảng users tạo bằng SQLAlchemy create_all, KHÔNG Alembic. Ghi vào CONTEXT.md.
```

### A.2 — Plan auth (chỉ plan, chưa build)
```
/gsd-plan-phase auth
```
Dán kèm:
```
Target: PLAN.md cho phase auth backend (Milestone 2). Dùng quyết định trong CONTEXT.md.
Scope: CHỈ backend (users table, /api/auth/*, hash, token, CORS). KHÔNG đụng frontend, KHÔNG đụng lib/api.ts ngoài việc thêm fetcher auth. KHÔNG bắt Translator login.
CHỈ tạo PLAN.md, KHÔNG execute.
```

### A.3 — VIẾT BÁO CÁO (mày tự làm, xem cuối file) — làm SAU khi có PLAN auth, TRƯỚC khi execute.

### A.4 — Execute auth backend
```
/gsd-execute-phase auth
```

### A.5 — Bảo mật BẮT BUỘC (auth = bề mặt tấn công thật)
```
/gsd-secure-phase auth
```
```
/cso
```

### A.6 — Chốt
```
/gsd-verify-work auth
```

> Số/tên phase: nếu GSD đánh số thay vì chữ "auth", mở `.planning/ROADMAP.md` lấy số thật thay vào.

---

# TRACK B — UI (KHÔNG dùng GSD)

`design/` là hợp đồng. Mỗi màn: port 1:1 → screenshot so artboard → mày duyệt → commit. 1 màn = 1 commit.

### B.0 — FOUNDATION (làm TRƯỚC mọi màn — nền chung)
Dán prompt:
```
Target: dựng nền cho redesign (branch redesign-ui), chưa làm màn nào.

READ: design/HANDOFF.md, design/tokens.css, design/shared.jsx.

MUST:
- Cài deps: react-router-dom, zustand, lucide-react, clsx, tailwind-merge.
- Map design/tokens.css → frontend/src/styles/globals.css (HSL vars) + tailwind.config.js (colors, radius, fonts Bricolage Grotesque + DM Sans). Token y nguyên giá trị trong tokens.css.
- Tạo Logo.tsx + layout/AppHeader.tsx từ design/shared.jsx (Ic.* → lucide), lib/icons.ts.
- Tạo router + AppShell + Zustand store (history, favorites, settings, onboarded, auth slice) theo design/CLAUDE-CODE-PROMPTS.md Bước 2.

DO NOT: KHÔNG port màn nào ở bước này. KHÔNG đổi giá trị token. KHÔNG dùng font Inter/Roboto. KHÔNG đụng master.

OUTPUT: npm run dev build pass, không warning CSS var/font. Show diff globals.css + tailwind.config.js.

Begin.
```

### B.X — PORT TỪNG MÀN (mẫu — đổi `<file>` + `<PageName>` mỗi lần)
Thứ tự đề xuất (dễ→khó): about → landing → onboarding → dictionary → history → settings → **auth (login/register)** → **translator** → states/responsive.
```
Target: chuyển artboard design/screens/<file>.jsx thành frontend/src/pages/<PageName>.tsx, KHỚP 1:1.

READ:
1. design/screens/<file>.jsx (bản gốc — hợp đồng)
2. design/tokens.css (token đã map sang Tailwind ở B.0)
3. component/lib/store hiện có để reuse

MUST:
- Port 1:1: layout, spacing, hierarchy, font, màu, radius Y NHƯ artboard.
- inline style → Tailwind class (token đã map). Ic.* → lucide. var(--) → token.
- Copy tiếng Việt GIỮ NGUYÊN từng chữ.
- Data lấy từ store/lib/api có sẵn (KHÔNG hardcode). Tách subcomponent < 200 dòng nếu cần.
- (màn auth) nối vào /api/auth/* từ TRACK A.

DO NOT:
- KHÔNG "cải thiện"/đổi màu-spacing-layout-font khác artboard.
- KHÔNG thêm animation ngoài artboard. KHÔNG dịch/paraphrase tiếng Việt.
- KHÔNG đụng master. KHÔNG sửa lib/api.ts (trừ thêm fetcher).
- (Translator) KHÔNG bắt login; giữ nguyên pipeline 4 API trong App.tsx, chỉ thay UI.

OUTPUT:
- <PageName>.tsx khớp artboard.
- Chụp screenshot bản build đặt cạnh artboard, chỉ ra điểm lệch (nếu có) TRƯỚC khi commit.

Begin.
```

### B.X-gate — Cổng kiểm tra (sau mỗi màn, BẮT BUỘC)
```
/design-review
```
→ Mày nhìn screenshot vs artboard. Lệch là bác, sửa, chụp lại. Khít mới commit + sang màn kế.

### B-context — chống quên (mỗi buổi)
```
/context-save
```
```
/context-restore
```

---

# BÁO CÁO DOCX (ngoài cả 2 track — mày tự chạy)

Làm ở bước A.3 (sau khi có PLAN auth). Dùng prompt `/review` docx kiểu cũ của mày. Khác bản v1: mô tả auth như thiết kế gốc (không nói "redesign"/"thêm sau"), gỡ auth khỏi mục out-of-scope. Báo cáo mô tả gì thì TRACK A + B phải build đúng cái đó.

---

## Thứ tự tổng (dán lên tường)
1. TRACK A: **A.0 /gsd-new-milestone (ĐẦU TIÊN)** → (A.1 discuss tùy chọn) → A.2 plan auth
2. **Viết báo cáo** (A.3)
3. TRACK A: A.4 execute → A.5 secure+cso → A.6 verify
4. TRACK B: B.0 Foundation → port từng màn (+/design-review mỗi màn) → auth UI → Translator (smoke 2 luồng, no-login) → states/responsive

*Cập nhật 2026-05-26 · branch redesign-ui · GSD chỉ cho auth · UI = prompt port + design-review, KHÔNG frontend-design/gsd-ui-phase.*
