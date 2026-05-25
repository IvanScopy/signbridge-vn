---
phase: "05-tts-polish-defense-prep"
plan: "03"
status: code-complete-pending-runtime
completed: 2026-05-25
commits:
  - b5f79fb
requirements_satisfied:
  - DEFENSE-05
  - DEFENSE-07
requirements_pending_runtime:
  - DEFENSE-04
  - DEFENSE-06
---

# Plan 05-03 — Summary

## Goal
Final code drop before defense: a hidden Ctrl+Shift+U upload fallback for camera failure, a complete README with the defense-day checklist, and the `defense_backup/` scaffolding. After this plan, only human checkpoints remain (record backup videos, offline test, Definition of Done walkthrough).

## What shipped

- `frontend/src/App.tsx` — three surgical additions:
  1. React import line extended to `useState, useCallback, useEffect, useRef`.
  2. New ref + listener block (between `playAudio` and `handleBlobReady`):
     ```ts
     const uploadInputRef = useRef<HTMLInputElement>(null)
     useEffect(() => {
       function onKeyDown(e: KeyboardEvent) {
         if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toUpperCase() === 'U') {
           e.preventDefault()
           uploadInputRef.current?.click()
         }
       }
       window.addEventListener('keydown', onKeyDown)
       return () => window.removeEventListener('keydown', onKeyDown)
     }, [])
     ```
  3. Hidden `<input type="file" accept="video/webm" style={{display:'none'}}>` placed as the last sibling inside the outermost `<div>` of the return JSX. `onChange` reads `e.target.files?.[0]`, resets `e.target.value = ''`, and calls the existing `handleBlobReady(file)` — exact same pipeline as live camera (`/api/sign-to-text` → predictions → TTS).
- `defense_backup/.gitkeep` — empty (makes git track the directory).
- `defense_backup/README.txt` (4 lines) — instructions to record 3-5 demo signs × 2 takes as `.webm`, use the same webcam, trigger via `Ctrl+Shift+U`.
- `README.md` (124 lines, repo root) — sections in order: Overview, Prerequisites, Install, Phase 0 Smoke Test, Import Sign Dictionary, Run, Pre-warm Model Caches, Pre-generate TTS Audio Cache, Offline Verification (with `HF_HUB_OFFLINE=1 uvicorn main:app --reload`), Defense Day Checklist (7 items). Plain markdown, no badges/tables.

## Verified end-to-end

| Check | Result |
|---|---|
| `npx tsc --noEmit` (frontend) | 0 errors |
| `grep "uploadInputRef\|ctrlKey\|metaKey\|accept=\"video/webm\"" App.tsx` | all 4 patterns present |
| `python3 -c "assert os.path.exists('defense_backup/.gitkeep')"` etc. | all files present |
| `grep -c "HF_HUB_OFFLINE\|pregenerate_tts\|warmup_caches\|Defense Day\|Ctrl+Shift+U" README.md` | 9 matches |
| Aggregate diff `52b8417..HEAD --stat` | 11 files, +399/-29, no formatting churn |

## Code-review notes

Combined spec + quality reviewer: APPROVED. No spec deviations and no quality issues. The `e.target.value = ''` reset before the async `handleBlobReady(file)` call is intentional — allows re-picking the same file in a subsequent shortcut press; `file` is captured before the reset.

## Threat model coverage

| ID | Status |
|---|---|
| T-05-09 (non-webm upload) | mitigated; `accept="video/webm"` + backend's existing 50MB cap + imageio/av failure path |
| T-05-10 (README discloses architecture) | accepted; thesis project |
| T-05-11 (keyboard shortcut conflict) | accepted; `preventDefault()` guarded; Ctrl/Cmd+Shift+U is not a reserved Chrome shortcut on Linux/Mac |
| T-05-SC (no new packages) | confirmed |

## Defense-day notes

- The upload input is fully invisible — only the Ctrl+Shift+U shortcut can trigger it. If an examiner asks where the upload came from, the answer is "hidden debug fallback for camera failure, identical pipeline to live camera."
- `defense_backup/` is gitignored only by virtue of having no files (the `.gitkeep` is tracked); the actual `.webm` recordings are intentionally NOT committed (user records them at the checkpoint).

## Plan-spec deviations

None.

## Open follow-ups (runtime, not code)

These are the FINAL human checkpoints before defense:

1. **DEFENSE-04 (record backup videos)** — open the app, record 3-5 demo signs × 2 takes each via a screen recorder (the browser MediaRecorder doesn't expose blobs to disk directly). Save as `.webm` into `defense_backup/`. Target: `ls defense_backup/*.webm | wc -l >= 6`.
2. **Ctrl+Shift+U smoke test** — open the app, press Ctrl+Shift+U, pick a saved `.webm` from `defense_backup/`. Predictions should appear in the hearing half and TTS should play (live edge-tts or cached mp3).
3. **DEFENSE-06 (offline verification)** — disable wifi, run `HF_HUB_OFFLINE=1 uvicorn main:app --reload` + `npm run dev`, test both flows. Watch console for `[tts_service] Cache hit for ...` confirming cache fallback (NOT live edge-tts).
4. **Definition of Done walkthrough (PROJECT_SPEC §10)** — review every item with the user; only sign off as DEFENSE READY when all gates are GREEN.
