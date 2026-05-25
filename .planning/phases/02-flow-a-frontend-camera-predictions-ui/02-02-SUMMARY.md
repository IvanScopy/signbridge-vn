---
phase: 02-flow-a-frontend-camera-predictions-ui
plan: "02"
subsystem: ui
tags: [react, mediarecorder, getusermedia, webcam, hooks, pipeline]

requires:
  - phase: 02-01
    provides: "Layout components (HearingHalf, DeafHalf) with prop contracts, lib/api.ts wrappers"
  - phase: 01
    provides: "Backend /api/sign-to-text endpoint (returns gloss + top_k + latency_ms)"

provides:
  - "useCameraRecorder hook — getUserMedia + MediaRecorder + chunk-blob assembly + setStatusIdle exposure"
  - "App.tsx Flow A pipeline — record → POST /api/sign-to-text → render top-3 → POST /api/tts → play audio or show '(TTS chưa sẵn sàng)' tag"
  - "Inline error banners for camera permission failures and backend errors (no toast library)"
  - "Camera permission deferred to first toggle click (no popup on page load)"
  - "Audio blob URL revocation on playback ended/error to avoid leak across demo takes"

affects: [03, 04, 05]

tech-stack:
  added: []  # No new npm packages; reuses Plan 02-01 stack
  patterns:
    - "Hook with internal ref-stash of caller callback (onBlobReady) — keeps consumer's toggleRecording stable without forcing useCallback on the caller"
    - "MediaRecorder timeslice 250ms — emits ondataavailable periodically, so even short recordings produce chunks"
    - "Async pipeline status machine: idle → recording → processing → idle, with setStatusIdle invoked in finally for both success and failure paths"

key-files:
  created:
    - frontend/src/components/CameraRecorder.tsx
  modified:
    - frontend/src/App.tsx

key-decisions:
  - "Added setStatusIdle to the hook upfront in Task 1 instead of amending mid-Task-2 (fixed plan defect proactively)"
  - "onBlobReady stashed in ref inside the hook so callers can pass an inline async function without useCallback"
  - "cameraError cleared at top of initCamera so deny→retry→allow recovers the UI"
  - "Audio blob URL revoked on ended/error/play-rejection to prevent leak"
  - "FastAPI HTTPException uses 'detail' key (not 'error') — error surface in postSignToText updated to read both"

patterns-established:
  - "Pipeline ergonomics: state transitions are driven by hook + finally block — UI never gets stuck in 'processing'"
  - "Graceful degradation: postTts returning null is a first-class success path, surfaced as a small Vietnamese tag rather than an error"

requirements-completed: [UI-06, SIGN-02, SIGN-03]

duration: ~45min
completed: 2026-05-25
---

# Plan 02-02: Camera + recording + prediction pipeline

**End-to-end Flow A loop working: camera preview, MediaRecorder, /api/sign-to-text, top-3 prediction display, /api/tts call with graceful 501 degradation.**

## Performance

- **Duration:** ~45 minutes wall clock (2 implementer agents + 2 reviewers + 2 fix commits)
- **Completed:** 2026-05-25
- **Tasks:** 2 implementation + 2 review cycles + 2 fix commits
- **Files modified:** 2 (CameraRecorder.tsx created, App.tsx rewritten)

## Accomplishments

- `useCameraRecorder` hook owns getUserMedia, MediaRecorder lifecycle, chunk blob assembly, and exposes a small return surface (`videoRef`, `recordingStatus`, `toggleRecording`, `cameraError`, `setStatusIdle`)
- App.tsx now drives the full Flow A pipeline with inline error banners (no toast lib)
- TS compiles clean throughout
- Plan defect (`setStatusIdle` absent in Task 1 literal spec) handled proactively — no churn
- Quality-review-driven fixes landed: camera retry, stable toggleRecording, audio URL revocation

## Commits

| SHA | Message |
|-----|---------|
| `1d61256` | feat(02-02): useCameraRecorder hook — getUserMedia + MediaRecorder + setStatusIdle |
| `98826f5` | fix(02-02): camera retry + stable toggleRecording across App renders |
| `8948260` | feat(02-02): wire App.tsx to useCameraRecorder + sign-to-text + TTS pipeline |
| `6717f43` | fix(02-02): revoke audio blob URL after playback to avoid leak across takes |

## Review notes

- Spec compliance: ✅ verbatim against plan (treating agreed-upon `setStatusIdle` upfront amendment as required)
- Code quality: 3 findings addressed (camera retry, callback stability, audio URL revocation); minors (sticky prior prediction on error, useCallback nit) accepted for thesis scope
- No new npm dependencies; no test framework added (banned)

## Verified behaviors

- Camera permission deferred to first toggle (no popup on page load)
- MIME logged: `[CameraRecorder] Using MIME: video/webm;codecs=vp8,opus`
- Status transitions: idle → recording → processing → idle
- Top-3 predictions render in the rotated hearing half within ~3s
- TTS 501 path: `(TTS chưa sẵn sàng)` tag shows; no audio plays; no crash
- Error banners: `Camera lỗi: …` and `Lỗi: …` render above the split screen body when applicable

## Outstanding for Phase 4

- HearingHalf `onMicClick` still a no-op (Phase 4 wires Vietnamese-speech recognition)
- DeafHalf `signSubtitle` and HearingHalf `speechSubtitle` slots still empty
- Top-1 confidence threshold gate (SIGN-04) not enforced — out of Phase 2 scope; Phase 3+ may revisit
