---
phase: "03-dictionary-speech-backend-flow-b-backend"
plan: "02"
status: complete
completed: 2026-05-25
commits:
  - a250688
  - d852af9
  - 4ae9eba
  - e9e6a4e
requirements_satisfied:
  - SPEECH-01
  - DICT-01
---

# Plan 03-02 — Summary

## Goal
Finish Flow B's backend: PhoWhisper speech transcription + dictionary-backed text-to-signs tokenization, plus an automated smoke test.

## What shipped

- `backend/services/whisper_service.py` — module-level `_pipe = None` lazy singleton mirroring `spoter_service.py`'s pattern. `_load_pipeline()` tries GPU fp16 first (`device=0`); on any exception (CUDA OOM, no CUDA, model fetch failure) falls back to CPU fp32 (`device=-1`). `transcribe(audio_path)` returns the stripped transcription string. The model is only loaded on the first call to `transcribe()`, not at import time.
- `backend/api/speech.py` — replaced the 501 stub. `POST /api/speech-to-text` with multipart field `audio: UploadFile`. Reads body, rejects >50 MB with HTTP 413. Writes to `tempfile.NamedTemporaryFile(suffix='.wav', delete=False)`, transcribes, returns `{text, latency_ms}`. Returns HTTP 500 with `{error: str(e)}` on any exception. Tempfile cleanup is unconditional in `finally`.
- `backend/api/dictionary.py` — added real `POST /api/text-to-signs`. Body is `{text}` via `Body(..., embed=True)`. Pipeline: `text.lower()` → `re.sub(r'[^\w\s]', '', cleaned)` (Unicode-aware, diacritics preserved) → `.split()` → per-token query `Sign.vietnamese_text == word AND Sign.region == 'B'`. Returns `{tokens: [{word, videoUrl|null}, ...], unmatched: [str]}`. Region 'B' is HARDCODED per PROJECT_SPEC §5.2; any `region` field in the request is silently ignored. `GET /api/dictionary/{slug}` from Plan 03-01 is byte-identical.
- `scripts/phase3_smoke.py` — three tests. (A) generates a 1-second silent WAV via `wave`+`struct`, POSTs to `/api/speech-to-text`, asserts `text` + `latency_ms` keys present and `latency_ms` is `int`. (B) POSTs `{"text": "bạn muốn xem"}` to `/api/text-to-signs`, asserts 3 tokens, at least 1 with a non-null `videoUrl`. (C) POSTs `{"text": "địa chỉ tôi"}`, asserts non-empty tokens and `tokens[0]["word"] == "địa"` (diacritics survive lowercase + regex).

## Verified end-to-end

| Check | Result |
|-------|--------|
| `from services.whisper_service import transcribe` | OK |
| `from api.speech import router` | OK |
| `_pipe is None` at import time (laziness) | True |
| Smoke Test A — `/api/speech-to-text` on silent WAV | PASS (latency_ms is int; PhoWhisper hallucinates Vietnamese from silence — known, fine) |
| Smoke Test B — `/api/text-to-signs` "bạn muốn xem" | PASS (all 3 tokens matched: W00110B.mp4, W02221B.mp4, D0192B.mp4) |
| Smoke Test C — `/api/text-to-signs` "địa chỉ tôi" | PASS (diacritics preserved; 0 matches expected — those words are not single-word B-region entries) |
| `python scripts/phase3_smoke.py` exit code | 0 ("ALL PHASE 3 SMOKE TESTS PASSED") |
| `/api/tts` | still 501 (Phase 5 territory; untouched) |
| OpenAPI `paths` enumeration | `/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/dictionary/{slug}`, `/api/text-to-signs`, `/api/health` (all 6 present) |
| Region param in body — silently ignored | confirmed: `{text: "bạn", region: "T"}` still returns the B-region row |

## Code-review changes

- `4ae9eba` — smoke Test B phrase swapped from "Buổi chiều" to "bạn muốn xem". Reason: the original phrase's tokens (buổi, chiều) do not exist as single-word B-region entries — they appear only inside multi-word phrase entries like "buổi sáng" / "buổi tối". The endpoint logic correctly implements PROJECT_SPEC §5.2 (whitespace tokenization + per-token lookup); the planner's test-data guess was wrong. Token count assertion updated from `== 2` to `== 3`.
- `e9e6a4e` — removed dead `JSONResponse` import from `dictionary.py` (was used by the old 501 stub).

## Defense-day signal — data shape gotcha

The B-region dictionary stores multi-word concepts as atomic entries (e.g. "buổi sáng", "địa chỉ"). The endpoint tokenizes by whitespace per spec, so multi-word entries are never matched as wholes. For the demo to look impressive, the practiced demo phrases (per DEFENSE-04) should consist of single-word B-region entries.

Quick way to enumerate the available demo vocabulary (run from `backend/`):
```python
from sqlalchemy import text
from db.database import engine
with engine.connect() as c:
    rows = c.execute(text("SELECT vietnamese_text FROM signs WHERE region='B' AND vietnamese_text NOT LIKE '% %'")).fetchall()
    print(len(rows), "single-word B-region entries available for demo phrases")
```

If the user wants compound phrases to "just work" in defense, options are (in priority order): (1) practice demo phrases drawn from this single-word pool, (2) future enhancement — longest-prefix phrase match before falling back to per-token lookup. (2) is out of scope for Phase 3; would belong in a Phase 5 polish slice.

## Plan-spec deviations

None on the build artifacts. One test-fixture swap (smoke Test B phrase) documented above, owing to a planner data assumption that didn't survive contact with the CSV. The endpoint behavior is exactly per spec.
