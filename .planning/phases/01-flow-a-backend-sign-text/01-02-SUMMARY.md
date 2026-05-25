---
phase: "01-flow-a-backend-sign-text"
plan: "02"
status: complete
completed_at: "2026-05-25"
requirements_satisfied:
  - SIGN-01
  - SIGN-04
key_files:
  created:
    - backend/services/pose_service.py
    - backend/services/spoter_service.py
    - scripts/phase1_smoke.py
  modified:
    - backend/api/sign.py  # replaced 501 stub with real impl
commits:
  - 86b1821  # feat(01-02): add backend/services/pose_service.py — MediaPipe 54-keypoint extraction
  - d333c90  # fix(01-02): wrap pose extraction in try/finally so holistic.close() always runs
  - b665d93  # feat(01-02): implement /api/sign-to-text — pose + SPOTER + smoke
  - 531c089  # fix(01-02): smoke uses Mozilla UA for R2
---

# Plan 01-02 — Real Sign-to-Text Pipeline (Wave 2) — COMPLETE

## What was built

The full pipeline behind `POST /api/sign-to-text`: video upload → MediaPipe Holistic 54-keypoint extraction → SPOTER inference → rule-based gloss assembly → JSON response.

**Files:**
- `backend/services/pose_service.py` — `extract_pose(video_path) -> torch.Tensor (1, T, 54, 2)`. Uses `BODY_INDICES = [0..11]` (same as Phase 0 SOFT-PASS). Wraps the per-frame loop in `try`/`finally` so `holistic.close()` always runs.
- `backend/services/spoter_service.py` — Lazy-loaded SPOTER singleton + gloss CSV loader (`os.path.abspath(__file__)`-resolved, so cwd-independent). `predict_gloss(tensor, top_k=5)` returns `{gloss, top_k}` with rule-based capitalize-plus-period assembly.
- `backend/api/sign.py` — replaced the 501 placeholder. `MAX_UPLOAD_BYTES = 50 * 1024 * 1024`. Uses `tempfile.NamedTemporaryFile(suffix=".webm", delete=False)` (never trusts `video.filename`) and cleans up in `finally`. Returns `{gloss, top_k, latency_ms}` on success, `{"error": ...}` on any RuntimeError/Exception.
- `scripts/phase1_smoke.py` — stdlib-only HTTP smoke (downloads `W00366.mp4`, POSTs to `/api/sign-to-text`, asserts shape + `max_conf > 0.05` + gloss-ends-in-period).

## Verification — all checkpoint checks PASS

Live test against `uvicorn main:app --port 8000`:

| Check | Expected | Actual |
|-------|----------|--------|
| `scripts/phase1_smoke.py` exit code | 0 | 0 ✅ |
| Response shape (`gloss`, `top_k`, `latency_ms`) | all three keys present | ✅ |
| Gloss ends in "." | true | `"Sữa."` ✅ |
| Max confidence > 0.05 | yes (≫ 1/400) | 0.2294 ✅ |
| `'Buổi chiều'` in top_k | STRONG PASS or SOFT PASS acceptable | SOFT PASS (max_conf 0.2294, top-1 "Sữa") |
| Latency | sub-30s | 8106 ms |
| Tempfile cleanup (no `/tmp/*.webm` after run) | clean | ✅ |
| 413 on >50MB upload | HTTP 413 | `Status: 413` + detail "Upload too large (53477376 bytes)" ✅ |
| Lazy SPOTER load (log appears AFTER first POST) | yes | ✅ "Loading SPOTER model..." appeared after first POST, then "Loaded 400 gloss names" |

Note on SOFT PASS: top-1 came back as "Sữa" (milk) rather than the target "Buổi chiều" (afternoon). The model IS active (0.2294 ≫ uniform 0.0025) and confident enough to pass the threshold (>0.05), which matches the SOFT-PASS condition documented in PROJECT_SPEC and Phase 0. The mismatch is consistent with the `BODY_INDICES = [0..11]` set that passed Phase 0 SOFT-PASS — a different index set might raise confidence on `Buổi chiều` specifically, but this is out of Phase 1 scope and explicitly NOT a blocker per the plan's success criteria.

## Deviations

- **R2 download User-Agent fix** (`531c089`): R2's Cloudflare edge now returns 403 to Python's default urllib User-Agent. The smoke script switched from `urlretrieve` to `urlopen(Request(..., headers={"User-Agent": "Mozilla/5.0"}))`. This is a workaround for an external infrastructure change, not a behavioral change to the test.
- **`holistic.close()` resource leak fix** (`d333c90`): The plan specified `holistic.close()` after the loop unconditionally; code-quality review correctly flagged that mid-loop exceptions would leak the native Holistic instance. Restructured to `try`/`finally`. The plan's `<done>` constraint ("File contains `holistic.close()`") is still satisfied.

No other deviations from PROJECT_SPEC §3.3 (frozen stack), §3.2 (rule-based assembly), or §3.4 (no Docker / Celery / auth / additional models).

## Threat model verification

| Threat | Mitigation status |
|--------|--------------------|
| T-01-04: large upload OOM | ✅ MAX_UPLOAD_BYTES = 50 MB, verified with 51 MB body → HTTP 413 |
| T-01-05: path traversal via filename | ✅ `tempfile.NamedTemporaryFile` generates the name; `video.filename` never used |
| T-01-06: tempfile leak on error | ✅ `finally: os.unlink(tmp_path)` — verified no `/tmp/*.webm` after smoke |
| T-01-07: malformed webm crash | mitigated by `try/except RuntimeError + except Exception` → HTTP 500 with error message |
| T-01-08: SPOTER load per request | ✅ lazy singleton — uvicorn log shows model loaded exactly once, before first POST response |

## What this unlocks

Phase 2 (Flow A Frontend) can now POST webm blobs to `/api/sign-to-text` and consume the `{gloss, top_k, latency_ms}` response shape directly.

## Self-Check: PASSED
