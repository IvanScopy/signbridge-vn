---
phase: 02-flow-a-frontend-camera-predictions-ui
plan: "01"
subsystem: ui
tags: [react, vite, typescript, tailwind, shadcn, layout]

requires:
  - phase: 01-flow-a-backend-sign-text
    provides: "Backend /api/sign-to-text endpoint contract — Phase 2 frontend calls it via lib/api.ts"

provides:
  - "Vite + React 18 + TypeScript + Tailwind + shadcn/ui frontend scaffold"
  - "Two-half split layout — top half rotated 180° for hearing person, bottom half normal for deaf person"
  - "HearingHalf component with translated-text Card, top-3 prediction rows (with placeholder empty state), TTS-unavailable tag, disabled mic button stub"
  - "DeafHalf component with camera video element slot, recording-status indicator, toggle button, sign-video Phase-4 placeholder, sign-subtitle slot"
  - "Header with About Dialog (stub content for Phase 5)"
  - "lib/api.ts — postSignToText(blob) and postTts(text) fetch wrappers pointing at http://localhost:8000"

affects: [02-02, 03, 04, 05]

tech-stack:
  added:
    - "react@^18.3.1, react-dom@^18.3.1"
    - "vite@^6.0.5, @vitejs/plugin-react@^4.3.4"
    - "typescript@^5.7.2 (strict=false, noImplicitAny=false)"
    - "tailwindcss@^3.4.17, autoprefixer, postcss"
    - "shadcn/ui (Button, Card, Dialog primitives via npx shadcn add)"
    - "@radix-ui/react-dialog, @radix-ui/react-slot, lucide-react, clsx, tailwind-merge, class-variance-authority, tailwindcss-animate"
  patterns:
    - "Inline style={{ transform: 'rotate(180deg)' }} on hearing-half — required by PROJECT_SPEC §5.1"
    - "Components accept Plan 02-02 props upfront (videoRef, recordingStatus, onToggleRecording) — no refactor needed when wiring"
    - "data-testid coverage on every interactive element for manual QA"
    - "Vietnamese diacritics in source verbatim (Sẵn sàng, Đang ghi, Bắt đầu ký hiệu, etc.)"

key-files:
  created:
    - frontend/package.json
    - frontend/tsconfig.json
    - frontend/vite.config.ts
    - frontend/tailwind.config.js
    - frontend/postcss.config.js
    - frontend/components.json
    - frontend/index.html
    - frontend/src/main.tsx
    - frontend/src/styles/globals.css
    - frontend/src/lib/utils.ts
    - frontend/src/lib/api.ts
    - frontend/src/pages/About.tsx
    - frontend/src/components/HearingHalf.tsx
    - frontend/src/components/DeafHalf.tsx
    - frontend/src/App.tsx
    - frontend/src/components/ui/button.tsx (shadcn)
    - frontend/src/components/ui/card.tsx (shadcn)
    - frontend/src/components/ui/dialog.tsx (shadcn)

key-decisions:
  - "shadcn init flag --base-color removed in v4.8 — components.json written manually from spec instead"
  - "Build script changed from `tsc -b && vite build` to `tsc --noEmit && vite build` because tsconfig has noEmit:true and no project references"
  - "globals.css typo --popover-color renamed to --popover-foreground to match shadcn convention"
  - "postSignToText error path uses err.detail (FastAPI HTTPException shape) before falling back to err.error"

patterns-established:
  - "Plan-prescribed prop shapes wired in advance so downstream plans (02-02) can drop in state without refactoring component contracts"
  - "Inline style transform for rotation (not Tailwind class) to satisfy spec exactly"
  - "Empty-state placeholder rows in prediction list prevent layout shift on first prediction"

requirements-completed: [UI-01, UI-02, UI-03, UI-04, UI-07]

duration: ~50min
completed: 2026-05-25
---

# Plan 02-01: Frontend scaffold + split-screen layout

**Vite + React + Tailwind + shadcn project skeleton with split-screen layout (rotated top half + normal bottom half), layout components wired to Plan 02-02 prop contracts, and api.ts wrappers ready for backend calls.**

## Performance

- **Duration:** ~50 minutes wall clock (3 implementer agents + 2 reviewers + 1 fix)
- **Completed:** 2026-05-25
- **Tasks:** 2 implementation + 2 review cycles + 2 fix commits
- **Files modified:** 18 (15 created + 3 fixed)

## Accomplishments

- Verified clean Vite + React 18 + TS + Tailwind + shadcn scaffold from scratch
- Layout renders split-screen with inline 180° rotation on top half per PROJECT_SPEC §5.1
- All `data-testid` attributes present on interactive elements (mic-button, record-toggle, camera-preview, predictions-list, hearing-half, deaf-half, etc.)
- shadcn primitives constrained to allowed set (Button, Card, Dialog) — no Tabs needed for Phase 2
- TS compiles clean (`npx tsc --noEmit` zero errors) despite Plan 02-02 setters declared-but-unused (TS strict=false)
- FastAPI error key fix landed before any UI surfaces the path

## Commits

| SHA | Message |
|-----|---------|
| `b79ad84` | feat(02-01): scaffold Vite + Tailwind + shadcn frontend project |
| `1067664` | fix(02-01): correct build script (tsc --noEmit) and popover CSS var name |
| `7869c58` | feat(02-01): split-screen layout — HearingHalf, DeafHalf, About, api.ts wrappers |
| `e3c0542` | fix(02-01): surface FastAPI HTTPException detail in postSignToText errors |

## Review notes

- Spec compliance: ✅ both tasks verbatim against plan
- Code quality: 2 important findings, both fixed (build script + FastAPI detail key); minor findings (e.g., hardcoded localhost API_BASE, redundant slice(0,3), Phase 4 prop surface area) accepted as acceptable for thesis-defense scope

## Outstanding for Plan 02-02

- App.tsx setters (`setRecordingStatus`, `setPrediction`, `setTtsAvailable`) are declared but unused — Plan 02-02 wires them
- HearingHalf `onMicClick` left optional/disabled — Phase 4 territory
- Both subtitle slots (`speechSubtitle`, `signSubtitle`) untouched — Phase 4 territory
- Plan 02-02 must also add `setStatusIdle` to the CameraRecorder hook (plan defect: Task 2 imports it but Task 1's literal spec doesn't include it — handled by adding upfront in Plan 02-02 Task 1)
