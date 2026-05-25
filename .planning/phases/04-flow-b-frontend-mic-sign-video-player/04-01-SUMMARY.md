---
phase: "04-flow-b-frontend-mic-sign-video-player"
plan: "01"
status: complete
completed: 2026-05-25
commits:
  - 8d0e472
  - f078590
  - 77d89bc
  - 0953650
requirements_satisfied:
  - SPEECH-02
  - DICT-03
---

# Plan 04-01 — Summary

## Goal
Wire the Flow B frontend pipeline end-to-end: hearing user presses mic → speaks Vietnamese → transcript appears in the deaf half → matched dictionary videos play sequentially from R2 with per-word subtitles.

## What shipped

- `frontend/src/components/AudioRecorder.tsx` — `useAudioRecorder(onBlobReady)` hook mirroring Phase 2 `CameraRecorder.tsx`. `getUserMedia({audio:true, video:false})`, MIME preference `audio/webm;codecs=opus` with `audio/webm` fallback (logged). MediaRecorder with `start(250)` timeslice. Caches the stream in `streamRef` (persistent across recordings — no re-prompt). Returns `{micStatus, toggleMicRecording, micError, setMicStatusIdle}`. Uses an `onBlobReadyRef` stable-callback pattern so non-memoized parent handlers don't re-init the hook.
- `frontend/src/components/SignVideoPlayer.tsx` — sequential video queue. `currentIndex` state + `onEnded={advance}` chain. For matched tokens: `<video key={url+idx} src autoPlay onEnded>`; for unmatched (`videoUrl===null`): dashed placeholder + "(không có ký hiệu)" annotation + `setTimeout(advance, 500)`. Calls `onPlaybackComplete?.()` and resets `currentIndex` to -1 at end. Idle state shows "Đang chờ ký hiệu...", post-playback shows "Phát xong." Skip timer is cleared on tokens-prop change and on unmount. data-testids: `sign-video-player`, `sign-video-element`, `current-word-subtitle`.
- `frontend/src/lib/api.ts` — extended with `postSpeechToText(blob)` (multipart `audio` field, `recording.webm` filename) and `postTextToSigns(text)` (JSON body). Both use the existing `API_BASE` constant. Throws with `status + body` on non-200. New types: `SpeechToTextResponse`, `SignToken`, `TextToSignsResponse`. Phase 2 exports (`postSignToText`, `postTts`, `SignToTextResponse`) byte-identical.
- `frontend/src/components/HearingHalf.tsx` — added `micStatus?` prop. Mic button (previously disabled placeholder) now: `onClick={() => onMicClick?.()}`, labels driven by `micStatus` (`"🎤 Tôi nói"` / `"⏹ Dừng thu âm"` / `"⏳ Đang xử lý..."`), `disabled` only when `micStatus === 'processing'`. No layout change.
- `frontend/src/components/DeafHalf.tsx` — `<SignVideoPlayer tokens={signTokens ?? null} onPlaybackComplete={onPlayerComplete}>` replaces the Phase 2 placeholder div in the sign-video slot (the player itself emits the same `data-testid="sign-video-player"`). Adds a transcript paragraph (`data-testid="transcript-subtitle"`, conditional render). New props: `transcript?`, `signTokens?`, `onPlayerComplete?`.
- `frontend/src/App.tsx` — Flow B pipeline. `handleAudioBlobReady` async: resets transcript/tokens/playerStatus → `postSpeechToText` → if empty transcription, log + idle + early return → `postTextToSigns` → setSignTokens + setPlayerStatus('playing'). `catch` sets a fixed user-facing Vietnamese string ("Lỗi nhận dạng giọng nói"); raw error is `console.error`'d for diagnostics. `finally` resets mic to idle. `useAudioRecorder` destructures `setMicStatusIdle` as `setMicAudioStatusIdle` to avoid future-collision with Flow A. Inline `mic-error` block placed beside the existing camera-error block (outside the rotated hearing-half so it reads upright).

## Verified end-to-end

| Check | Result |
|---|---|
| `npx tsc --noEmit` (frontend) | 0 errors |
| Plan automated `<verify>` structure checks for Task 1 + Task 2 | PASS |
| No new npm packages (`frontend/package.json` diff in Phase 4) | clean |
| Manual mic → transcript → video playback in desktop Chrome (Steps 1-6 of plan checkpoint) | approved by user |
| Flow A regression (camera → top-3 predictions) | intact |
| Backend route shapes match (`/api/speech-to-text` multipart `audio`; `/api/text-to-signs` JSON `{text}` → `{tokens, unmatched}`) | yes |

## Code-review changes

- `f078590` — Task 1 follow-up. Code quality review flagged: (1) Important — `postSpeechToText`/`postTextToSigns` hardcoded `http://localhost:8000` instead of using the file-local `API_BASE` constant. Fixed. (2) Minor pattern-mirror — AudioRecorder didn't use the `onBlobReadyRef` stable-callback pattern that `CameraRecorder` uses; also missing `setMicError(null)` at `initMic` entry. Both fixed.
- `0953650` — Task 2 follow-up. Code quality review flagged: (1) Minor UX — Flow B `catch` block set `setTranscript(\`Lỗi: ${msg}\`)` which would leak raw fetch internals (e.g. `"/api/speech-to-text returned 500: ..."`) into the user-facing subtitle. Replaced with fixed "Lỗi nhận dạng giọng nói" string. (2) Minor cleanliness — `playerStatus` prop declared on `DeafHalfProps` but never read inside DeafHalf (state still lives in App and cycles via `onPlayerComplete`). Removed the dead prop pass-through. Note: Flow A's pre-existing `setErrorMsg(\`Lỗi: ${msg}\`)` for camera errors was left alone per surgical-changes discipline — outside Phase 4 scope.

## Threat model coverage

| ID | Status |
|---|---|
| T-04-01 (audio blob DoS) | backend 50MB cap from Phase 3; frontend uncapped per plan |
| T-04-02 (transcript XSS) | React text node; no innerHTML |
| T-04-03 (videoUrl tampering) | URL from backend SQLite; `<video src>` only; no eval |
| T-04-04 (R2 spoofing) | accepted; localhost thesis context |
| T-04-05 (micError disclosure) | browser permission strings only |
| T-04-SC (no new packages) | confirmed |

## Defense-day notes

- The hardcoded `streamRef` mic stream persists across recordings — leaves a small persistent mic indicator in Chrome's tab/address bar. Cosmetic. If an examiner asks, the answer is "intentional — avoids re-prompting permission between turns."
- `playerStatus` state in App.tsx now cycles `idle → playing → idle` but is not displayed in the UI. If a Phase 5 polish slice wants a "playing" indicator (e.g. a small badge), the hook is already there.
- Same defense-day data-shape gotcha as Phase 3 applies: only single-word B-region dictionary entries match (multi-word phrases like "buổi sáng" are atomic and won't tokenize). Practiced demo phrases must be drawn from the single-word pool.

## Plan-spec deviations

None. The two code-review follow-up commits implemented spec-aligned polish; no spec was reinterpreted.
