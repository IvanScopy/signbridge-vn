---
phase: "05-tts-polish-defense-prep"
plan: "01"
status: complete
completed: 2026-05-25
commits:
  - ca9fb30
  - caa3c1f
requirements_satisfied:
  - TTS-01
  - TTS-02
---

# Plan 05-01 — Summary

## Goal
Replace the Phase 1 `/api/tts` 501 stub with the real edge-tts → cache → 503 pipeline; wire frontend audio playback on HTTP 200 and surface "(không có audio)" when audio is unavailable.

## What shipped

- `backend/services/tts_service.py` (new, 56 lines) — exposes `synthesize(text) -> bytes|None`, `get_cached_mp3(text) -> bytes|None`, and module-level `GLOSS_TO_ID` (400 entries built from `models/spoter/demo_final/data/gloss.csv` via a `Path(__file__)`-rooted resolution so it works regardless of `uvicorn` CWD). Voice `vi-VN-HoaiMyNeural` is hardcoded inside an async `_generate(text)` helper driven by `asyncio.run`. Cache directory `backend/static/tts_cache/` is created at import via `CACHE_DIR.mkdir(parents=True, exist_ok=True)`. Cache lookup: first by lowercased gloss → `class_id`, then by `sha256(text)[:8]`. Print-based logging only (matches `whisper_service.py`).
- `backend/api/tts.py` (full rewrite) — `class TtsRequest(BaseModel)` with single `text: str` field (no voice parameter). Handler chains `await run_in_threadpool(synthesize, req.text)` → fallback `run_in_threadpool(get_cached_mp3, req.text)` → `JSONResponse(503)` on double-miss → `Response(audio_bytes, media_type="audio/mpeg")` on success. `run_in_threadpool` isolates `synthesize`'s `asyncio.run` from the FastAPI event loop.
- `frontend/src/lib/api.ts` — `postTts` body replaced. Signature unchanged (`Promise<string|null>`). On 200: `res.blob()` → `URL.createObjectURL(blob)` → returned string URL. On 501: warns ("Phase 5 backend not deployed"). On 503: warns ("no cached mp3 for this text"). On other non-ok / network error: warns/errors and returns null. Uses the file-local `API_BASE`. All sibling fetchers untouched.
- `frontend/src/components/HearingHalf.tsx` — JSX literal `'(TTS chưa sẵn sàng)'` → `'(không có audio)'`. `ttsAvailable` prop name and conditional rendering preserved. JSDoc on the prop updated to note the label now also covers 503 cache miss.

## Verified end-to-end

| Check | Result |
|---|---|
| `python3 -c "from services.tts_service import GLOSS_TO_ID; assert len(GLOSS_TO_ID)==400"` | PASS |
| `python3 -c "from api.tts import router; assert '/tts' in [r.path for r in router.routes]"` | PASS |
| `npx tsc --noEmit` (frontend) | 0 errors |
| `grep "không có audio"` in HearingHalf.tsx | found at line 71; `TTS chưa sẵn sàng` absent from JSX |
| `App.tsx` `postTts` caller behavior | unchanged (still truthy-checks `audioUrl`, plays via `playAudio`) |

## Code-review notes

- Spec compliance reviewer: both commits clean, no MISSING/WRONG/EXTRA.
- Code quality reviewer flagged one observation (non-blocking): `get_cached_mp3`'s sha256 fallback hashes the raw `text`, not the normalized lowercase key, so future writers must use the same convention to avoid cache thrash. Plan 05-02 only writes to `{class_id}.mp3` paths (not sha256 prefixes), so this is irrelevant for defense.

## Threat model coverage

| ID | Status |
|---|---|
| T-05-01 (req.text → Microsoft edge-tts) | accepted; gloss text only |
| T-05-02 (edge-tts blocking event loop) | mitigated via `run_in_threadpool` |
| T-05-03 (path traversal via req.text) | mitigated; `class_id` is int from trusted CSV, sha256 hex prefix has no separators |
| T-05-04 (mp3 spoofing) | accepted |
| T-05-SC (no new packages) | confirmed |

## Defense-day notes

- `tts_service.py` prints `[tts_service] Cache hit/miss for ...` on every request — useful at the defense console to confirm offline operation.
- The 503 JSON body is intentionally English ("TTS unavailable — edge-tts failed and no cached mp3 found...") since it's not user-facing; the user-facing label "(không có audio)" comes from the frontend.

## Plan-spec deviations

None.

## Open follow-ups (handled by 05-02)

- Generate the actual 400 mp3s into `backend/static/tts_cache/` so the cache fallback path has data to serve when wifi is off.
