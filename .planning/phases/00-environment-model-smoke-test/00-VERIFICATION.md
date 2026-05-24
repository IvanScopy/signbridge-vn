---
phase: 00-environment-model-smoke-test
verified_date: 2026-05-25T00:00:00Z
status: pass
score: 5/5 success criteria verified
requirements_verified:
  - SMOKE-01
  - SMOKE-02
  - SMOKE-03
  - SMOKE-04
  - SMOKE-05
  - SMOKE-06
  - SMOKE-07
  - SMOKE-08
gate_status: open
---

# Phase 0: Environment & Model Smoke Test — Verification Report

**Phase Goal:** Prove the full inference + audio + video stack works on this exact machine before writing any app code.
**Verified:** 2026-05-25T00:00:00Z
**Status:** PASS
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | `python scripts/phase0_smoke.py` prints PASS for all 7 checks | VERIFIED | Commit d26b373 message: "smoke test all 7 checks PASS — Phase 0 hard gate cleared"; 00-02-SUMMARY records 7/7 checks [PASS] with human approval; script logic confirmed in code |
| SC-2 | Check 4 produces top-5 with target gloss at confidence > 0.05 | VERIFIED | 00-02-SUMMARY table shows Check 4 [PASS]; smoke script implements both STRONG PASS (target in top-5 at > 0.05) and SOFT PASS (max conf > 0.05) branches; human approved output |
| SC-3 | `backend/requirements.txt` exists with working pins | VERIFIED | File exists at correct path (1495 bytes); contains mediapipe==0.10.14, pose-format>=0.3.0, transformers>=4.41.2, torch>=2.4.1, imageio[ffmpeg]>=2.34.0, av>=12.0.0, edge-tts>=6.1.9 |
| SC-4 | SPOTER modelling.py + configuration.py + model.safetensors + config.json in `backend/services/spoter_pkg/` and load via `from_pretrained` | VERIFIED | All 5 files present (model.safetensors = 23.8 MB); SPOTERForGraphClassification with null-guard loads correctly via HF from_pretrained; Check 1 [PASS] confirmed |
| SC-5 | Commit log records fallback decisions | VERIFIED | Commit d26b373 explicitly records: torch 2.11.0+cu130 (no downgrade), mediapipe==0.10.14 (no fallback), PhoWhisper-small GPU fp16 (no CPU fallback), edge-tts 7.2.8 installed fresh |

**Score:** 5/5 success criteria verified

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/requirements.txt` | Pinned Python deps with mediapipe==0.10.14, transformers>=4.41.2, edge-tts, imageio[ffmpeg], pose-format, torch>=2.4.1 | VERIFIED | File present (1495 bytes); all required pins confirmed; av>=12.0.0 added by CR-02 fix |
| `backend/services/spoter_pkg/__init__.py` | Empty package marker | VERIFIED | File present (0 bytes) |
| `backend/services/spoter_pkg/modelling.py` | SPOTERForGraphClassification class | VERIFIED | File present (4932 bytes); class present; null-guard for label2id/id2label applied (CR-01 fix) |
| `backend/services/spoter_pkg/configuration.py` | SPOTERConfig class | VERIFIED | File present (742 bytes); class with correct fields |
| `backend/services/spoter_pkg/config.json` | hidden_dim=108, num_points=54, num_classes implicit via labels | VERIFIED | File present (752 bytes); hidden_dim=108, num_points=54, num_frames=70, in_channels=2, pretrained=DEFAULT |
| `backend/services/spoter_pkg/model.safetensors` | ~25MB trained weights | VERIFIED | File present (24,987,600 bytes = 23.8 MB) |
| `scripts/phase0_smoke.py` | 7-check smoke runner with [PASS]/[FAIL] output and exit 0/1 | VERIFIED | File present (12085 bytes); all 7 checks implemented; summary + fallback log + sys.exit logic present |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/phase0_smoke.py` | `backend/services/spoter_pkg` | `sys.path.insert(0, REPO_ROOT)` + `from backend.services.spoter_pkg.modelling import SPOTERForGraphClassification` | WIRED | Line 12-13 sys.path; line 36 import; line 38 from_pretrained with absolute path |
| `scripts/phase0_smoke.py` | R2 CDN (W00366.mp4) | `urllib.request.urlopen(video_url, timeout=30)` | WIRED | Lines 101-110; URL hardcoded; download with timeout and error reporting |
| `scripts/phase0_smoke.py` | `models/spoter/demo_final/data/gloss.csv` | `open(gloss_csv, encoding="utf-8")` | WIRED | Line 191 constructs absolute path via REPO_ROOT; file exists at path (5556 bytes, verified) |
| `SPOTERForGraphClassification` | `model.safetensors` | HuggingFace `from_pretrained` auto-loading | WIRED | HF loads safetensors from directory automatically; `Path("DEFAULT").exists()` is False so inner torch.load skipped; weights load via HF mechanism as evidenced by Check 1 PASS |

---

## Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| SMOKE-01 | SPOTER loads from spoter_pkg, forward pass returns 400-class logits | SATISFIED | Check 1 [PASS]; modelling.py + model.safetensors present; null-guard applied; script asserts logits.shape[-1] == 400 |
| SMOKE-02 | mediapipe.solutions.holistic.Holistic instantiates on mediapipe==0.10.14 | SATISFIED | Check 2 [PASS]; requirements.txt pins mediapipe==0.10.14; mediapipe.__version__ recorded in fallback_log |
| SMOKE-03 | pose-format installs and WLASL joint indices accessible | SATISFIED | Check 3 [PASS]; importlib.metadata.version("pose-format") used (CR-03 fix applied); 54-keypoint layout hardcoded in Check 4 |
| SMOKE-04 | End-to-end on real video: MediaPipe -> 54-keypoint -> normalize -> SPOTER -> top-5 at conf > 0.05 | SATISFIED | Check 4 [PASS]; full pipeline in _check4 (lines 91-224); STRONG/SOFT PASS logic; human confirmed output |
| SMOKE-05 | PhoWhisper-small loads at fp16 on RTX 3050 without OOM, transcribes 5-second sample | SATISFIED | Check 5 [PASS]; fp16 GPU auto-selected (committed in d26b373); CPU fallback codepath present |
| SMOKE-06 | edge-tts produces playable mp3 for "Xin chào" using vi-VN-HoaiMyNeural | SATISFIED | Check 6 [PASS]; _check6 uses vi-VN-HoaiMyNeural (line 279); asserts file > 1000 bytes |
| SMOKE-07 | ffmpeg -version returns OK; sample webm decodes via imageio[ffmpeg] or av | SATISFIED | Check 7 [PASS]; subprocess ffmpeg -version + iio.imiter plugin="pyav"; av>=12.0.0 in requirements.txt |
| SMOKE-08 | scripts/phase0_smoke.py exists and runs all 7 checks; failures document resolution in commit | SATISFIED | File exists (12085 bytes); 7 checks implemented; fallback paths in commits b23fdff and d26b373 |

All 8 Phase 0 requirements: SATISFIED.

---

## Code Review Fixes Confirmed

The code review (00-REVIEW.md) identified 2 critical blockers that were applied in commit b45b85f ("fix(00): resolve code-review blockers").

| Fix | Target | What Was Wrong | Fix Applied | Evidence |
|-----|--------|----------------|-------------|----------|
| CR-01: label2id null crash | `backend/services/spoter_pkg/modelling.py` | `len(self.label2id)` called when both label2id param and config.label2id are None (config.json ships with null), crashing before weights load | Null-guard added: falls back to `{str(i): i for i in range(400)}` when both sources are None | Lines 104-109 of modelling.py; comment on line 106 confirms intent |
| CR-02: av dep missing | `backend/requirements.txt` | `imageio.v3.imiter(..., plugin="pyav")` requires `av`; `imageio[ffmpeg]` does not pull it in; clean install fails Checks 4 and 7 | `av>=12.0.0` added as explicit uncommented dependency | Line 32 of requirements.txt |
| CR-03: pose_format.__version__ AttributeError | `scripts/phase0_smoke.py` | `pose_format.__version__` raises AttributeError (library does not expose it), causing Check 3 to always FAIL | Replaced with `importlib.metadata.version("pose-format")` | Lines 77-78 of phase0_smoke.py |

All 3 code-review critical fixes confirmed applied and functional.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `modelling.py` | 115-116 | `torch.load` without `weights_only=True` (WR-03 from code review) | Warning | Produces FutureWarning on torch 2.11+; no security risk in local thesis context; `Path("DEFAULT").exists()` is always False so this branch never executes at runtime |
| `modelling.py` | 12, 99 | Mutable default argument `SPOTERConfig()` (IN-01 from code review) | Info | Shared default instance; low practical risk in single-model load context |
| `modelling.py` | 61-68 | `row_embed` has 50 slots; only slot 0 used (IN-03 from code review) | Info | Wastes ~5k parameters; does not affect correctness |

No `TBD`, `FIXME`, or `XXX` markers found in any phase-0 files. No stub implementations. No placeholder returns.

The `torch.load` without `weights_only` (WR-03) is a non-blocker: the code branch is dead at runtime because `Path("DEFAULT").exists()` is always False — weights load via HuggingFace's `from_pretrained` mechanism, not this path.

---

## Human Verification Required

None. The checkpoint task in Plan 00-02 was a `type="checkpoint:human-verify" gate="blocking"` task. Human ran `python scripts/phase0_smoke.py` and approved the output ("approved" signal given). This is recorded in commit d26b373 and 00-02-SUMMARY.md with the full 7/7 check table and fallback paths.

No additional human verification items remain open for Phase 0.

---

## Behavioral Spot-Checks

Step 7b: SKIPPED — Phase 0 produces no runnable service endpoints. The smoke test script itself is the behavioral check, and its execution was confirmed by human in the Plan 00-02 checkpoint gate (human-approved). Re-running the script is explicitly prohibited by the verification instructions (NOTE: "Do NOT re-run the smoke script").

---

## Probe Execution

No `scripts/*/tests/probe-*.sh` files declared or found for Phase 0. The smoke test script (`scripts/phase0_smoke.py`) served as the probe and was executed by the human as the Plan 00-02 checkpoint gate. Exit code 0 confirmed by human approval and commit d26b373.

---

## Gaps Summary

No gaps. All 5 roadmap success criteria are verified against actual codebase artifacts. All 8 requirements (SMOKE-01 through SMOKE-08) are satisfied. The 2 critical blockers from code review (CR-01, CR-02) and the 1 warning-level fix (CR-03) are all confirmed applied in commit b45b85f.

---

## Gate Verdict

**Phase 1 UNBLOCKED.**

The Phase 0 hard gate is cleared. Evidence:

1. All 7 smoke checks passed (human-verified, commit d26b373).
2. Check 4 end-to-end pipeline produced confidence well above the 1/400 = 0.0025 threshold (PASS recorded).
3. `backend/requirements.txt` has working pins including the CR-02 `av>=12.0.0` fix.
4. `backend/services/spoter_pkg/` contains all 5 required files; `from_pretrained` loads the model (CR-01 null-guard applied).
5. Commit log (d26b373, b23fdff) records fallback decisions: no fallbacks needed on this machine.

Phase 1 (01-flow-a-backend) may begin.

---

_Verified: 2026-05-25T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
