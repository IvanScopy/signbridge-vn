---
phase: "01-flow-a-backend-sign-text"
plan: "01"
status: complete
completed_at: "2026-05-25"
requirements_satisfied:
  - INFRA-01
  - INFRA-02
  - INFRA-03
key_files:
  created:
    - backend/main.py
    - backend/api/__init__.py
    - backend/api/sign.py
    - backend/api/speech.py
    - backend/api/tts.py
    - backend/api/dictionary.py
commits:
  - 280954c  # feat(01-01): add backend/main.py — FastAPI app, CORS, health, router includes
  - 9073ec1  # feat(01-01): add backend/api/ package — five 501 stub routers
---

# Plan 01-01 — FastAPI Skeleton (Wave 1) — COMPLETE

## What was built

A minimal FastAPI scaffold that boots from `backend/` and exposes the five planned endpoints in Swagger. All endpoints return HTTP 501 at this stage — Plan 01-02 replaces `/api/sign-to-text` with the real MediaPipe + SPOTER pipeline.

**Files:**
- `backend/main.py` — FastAPI app, CORS middleware (locked to `http://localhost:5173`), `/api/health` inline route, four `include_router` calls with `prefix="/api"`.
- `backend/api/__init__.py` — empty package marker (0 bytes).
- `backend/api/sign.py` — `POST /api/sign-to-text` (501 placeholder, replaced in Plan 01-02).
- `backend/api/speech.py` — `POST /api/speech-to-text` (501 stub, Phase 3).
- `backend/api/tts.py` — `POST /api/tts` (501 stub, Phase 5).
- `backend/api/dictionary.py` — `POST /api/text-to-signs` + `GET /api/dictionary/{slug}` (501 stubs, Phase 3).

## Verification — all checkpoint checks PASS

Ran from a separate terminal against `uvicorn main:app --port 8000`:

| Check | Expected | Actual |
|-------|----------|--------|
| `GET /api/health` | `{"status":"ok"}` | `{"status":"ok"}` ✅ |
| OpenAPI lists 6 paths | `/api/health` + 5 endpoint paths | all 6 present ✅ |
| CORS preflight (Origin: `http://localhost:5173`) | `access-control-allow-origin: http://localhost:5173` | header present ✅ |
| `POST /api/speech-to-text` | 501 | 501 ✅ |
| `POST /api/tts` | 501 | 501 ✅ |
| `POST /api/text-to-signs` | 501 | 501 ✅ |
| `GET /api/dictionary/{slug}` | 501 | 501 ✅ |
| `POST /api/sign-to-text` (placeholder) | 501 | 501 ✅ |
| Uvicorn boots with no errors | clean startup | `Application startup complete.` ✅ |

## Notes

- TDD: each task started with a failing import/HTTP check, then made the file to pass it. Verified end-to-end with `fastapi.testclient.TestClient` and live `curl` against `uvicorn`.
- No deviations from PROJECT_SPEC §3.3 (frozen stack) or §3.4 (no auth/Docker/Celery).
- No Pydantic request models on stubs (per plan: "the simplest thing that makes FastAPI register the route").
- Spec-compliance reviewer and code-quality reviewer both approved each commit.

## What this unlocks

Plan 01-02 can now `from api.sign import router` and replace the 501 placeholder with the real `/api/sign-to-text` implementation (UploadFile → pose extraction → SPOTER → JSON).

## Self-Check: PASSED
