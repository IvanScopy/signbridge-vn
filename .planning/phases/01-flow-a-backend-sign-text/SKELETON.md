# Walking Skeleton — Phase 1: Flow A Backend

> Walking Skeleton for signbridge-vn Phase 1.
> Scope: backend-only thin slice. The UI half of the end-to-end slice lands in Phase 2 by
> deliberate roadmap design — the build order (Phase 0 → 1 Backend → 2 Frontend) was locked
> by the user before planning began. This skeleton is NOT incomplete; it is intentionally
> backend-only per the locked roadmap.

---

## What This Skeleton Delivers

A FastAPI server that a developer can target with curl or the Phase 1 smoke script and receive
a real top-K gloss prediction from the SPOTER model. The server also exposes placeholder
surfaces for all five planned endpoints so the Swagger UI documents the full API contract.

The thinnest possible end-to-end slice for Phase 1:

  HTTP POST /api/sign-to-text (webm file)
    → imageio/pyav decode frames
    → MediaPipe Holistic extract 54 keypoints (T, 54, 2)
    → SPOTER forward pass
    → gloss.csv lookup
    → rule-based assembly (capitalize + period)
    → JSON response: { gloss, top_k, latency_ms }

The frontend half (camera recording → blob POST → display predictions) lands in Phase 2.

---

## Architectural Decisions (locked for subsequent phases)

### Runtime environment

| Decision | Value | Rationale |
|----------|-------|-----------|
| Entry point | `uvicorn main:app --reload` from `backend/` | Simplest FastAPI launch; no gunicorn needed for demo |
| Python version | 3.10+ | Required by mediapipe 0.10.14 + transformers 4.41.2 |
| Working directory | `backend/` | All relative imports and from_pretrained paths assume this cwd |

### Framework

| Decision | Value | Rationale |
|----------|-------|-----------|
| Web framework | FastAPI | Frozen stack (PROJECT_SPEC §3.3); async endpoints, auto-Swagger |
| Router prefix | `/api` | All data endpoints share this prefix; `/docs` and `/api/health` are at root |
| CORS | `allow_origins=["http://localhost:5173"]` | Vite dev server origin only; `allow_credentials=False` (no auth) |

### Model loading

| Decision | Value | Rationale |
|----------|-------|-----------|
| SPOTER load path (Option A) | `from_pretrained("services/spoter_pkg")` | Relative to `backend/` cwd; avoids relative-import issues in the checkpoint's nested `model/` directory |
| Lazy initialization | Module-level `_model = None` singleton in spoter_service.py | Keeps `uvicorn --reload` fast; model loads on first POST |
| GPU/CPU | Torch default device (inherits from from_pretrained) | SPOTER is 25MB — fits on RTX 3050 4GB with room for MediaPipe |

### Preprocessing

| Decision | Value | Rationale |
|----------|-------|-----------|
| Video decode | `imageio.v3` + `plugin="pyav"` | cv2.VideoCapture lacks vp9 decoder on this machine; PyAV handles webm correctly |
| Pose extraction | `mediapipe.solutions.holistic.Holistic` (legacy API) | Same library used during SPOTER training; pinned to 0.10.14 |
| Joint indices | 12 body (BODY_INDICES from Phase 0 smoke) + 21 left hand + 21 right hand = 54 | Verified working in Phase 0 Check 4; pose_service.py inherits these exactly |
| Normalization | Body bbox normalize → per-hand wrist-anchor normalize → shift -0.5 | Matches SPOTER training pipeline (PROJECT_SPEC §4.4) |

### Gloss assembly

| Decision | Value | Rationale |
|----------|-------|-----------|
| Method | Rule-based only: capitalize first char + period | PROJECT_SPEC §3.2 — neural translation is out of scope; user swaps in NLP module post-defense |
| Gloss names | Loaded from `models/spoter/demo_final/data/gloss.csv` | 400-class CSV; path resolved via `os.path.abspath(__file__)` to be cwd-independent |

### Security (thesis-scope mitigations)

| Decision | Value | Rationale |
|----------|-------|-----------|
| Max upload | 50 MB hard limit in sign.py | Prevents OOM on 4GB GPU from large synthetic uploads |
| Temp file naming | `tempfile.NamedTemporaryFile(suffix=".webm", delete=False)` | OS-generated name — no user-controlled path component |
| Temp file cleanup | `finally: os.unlink(tmp_path)` | No blobs left in /tmp on any code path |
| Error exposure | `{"error": str(e)}` in HTTP 500 | Acceptable: localhost-only demo, not a public API |

### Directory layout (established by this phase)

```
backend/
├── main.py                        ← app, CORS, health, router includes
├── api/
│   ├── __init__.py
│   ├── sign.py                    ← POST /api/sign-to-text (real, Phase 1)
│   ├── speech.py                  ← POST /api/speech-to-text (501 stub, Phase 3)
│   ├── tts.py                     ← POST /api/tts (501 stub, Phase 5)
│   └── dictionary.py              ← POST /api/text-to-signs + GET /api/dictionary/{slug} (501 stubs, Phase 3)
├── services/
│   ├── spoter_pkg/                ← Copied in Phase 0 (modelling.py, configuration.py, config.json, model.safetensors, __init__.py)
│   ├── pose_service.py            ← MediaPipe Holistic + 54-keypoint pipeline (Phase 1)
│   └── spoter_service.py          ← SPOTER lazy-load + predict + gloss assembly (Phase 1)
└── requirements.txt               ← Pinned deps from Phase 0
```

**Files deliberately NOT created in this phase (anti-pattern: no empty placeholders):**
- `backend/services/whisper_service.py` — Phase 3
- `backend/services/tts_service.py` — Phase 5
- `backend/db/` — Phase 3
- `frontend/` — Phase 2

---

## UI Deferral Note

A Walking Skeleton in strict XP/TDD sense is an end-to-end slice from UI to DB. This skeleton
stops at the API boundary because:

1. The build order (Backend Phase 1 → Frontend Phase 2) is locked by the user before this
   plan was written (STATE.md: "Build order is locked").
2. The thesis has a strict 17-hour budget. Mixing backend + frontend in one phase risks partial
   completion of both.
3. The API is fully testable with curl / scripts/phase1_smoke.py without a browser UI.

The UI half (Phase 2) will:
- Render the camera recording button
- POST the webm blob to /api/sign-to-text
- Display top-3 predictions in the rotated hearing half

At that point, the full slice (webcam → sign recognized → predictions visible) is complete.

---

## Phases That Build On This Skeleton

| Phase | Extends |
|-------|---------|
| Phase 2 (Flow A Frontend) | Consumes POST /api/sign-to-text; reads {gloss, top_k, latency_ms} response shape |
| Phase 3 (Dictionary + Speech Backend) | Replaces speech.py and dictionary.py stubs; adds backend/db/ + SQLAlchemy |
| Phase 5 (TTS + Polish) | Replaces tts.py stub; adds backend/static/tts_cache/ |

Subsequent phases MUST NOT change the response shape of /api/sign-to-text without updating
the Phase 2 frontend that consumes it.

---

*Walking Skeleton defined: 2026-05-24 for Phase 1 (backend-only by deliberate roadmap design)*
