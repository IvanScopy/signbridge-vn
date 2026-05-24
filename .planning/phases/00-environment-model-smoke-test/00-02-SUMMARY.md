---
phase: 00-environment-model-smoke-test
plan: "02"
subsystem: infra
tags: [spoter, mediapipe, phowhisper, edge-tts, imageio, ffmpeg, pose-format, pytorch, smoke-test]

# Dependency graph
requires:
  - phase: 00-environment-model-smoke-test
    plan: "01"
    provides: backend/requirements.txt, backend/services/spoter_pkg/, scripts/phase0_smoke.py
provides:
  - Phase 0 hard gate cleared — all 7 smoke checks [PASS] confirmed by human
  - Verified runtime env: torch 2.11.0+cu130 (CUDA 13.0), mediapipe==0.10.14, PhoWhisper-small GPU fp16 auto-selected
  - Python deps installed fresh: edge-tts 7.2.8 (new), all others already present from prior installs
affects: [01-flow-a-backend, all subsequent phases]

# Tech tracking
tech-stack:
  added:
    - edge-tts==7.2.8 (installed fresh in this plan; satisfies edge-tts>=6.1.9 pin)
  patterns:
    - torch 2.11.0+cu130 is compatible with SPOTER inference — no downgrade needed
    - mediapipe==0.10.14 exact pin installed and verified — no fallback needed
    - PhoWhisper-small auto-selects GPU fp16 on this machine

key-files:
  created: []
  modified:
    - scripts/phase0_smoke.py — 4 quality fixes applied in prior plan (None guard, frame count, except scope, download timeout); no changes in this plan
    - backend/requirements.txt — pins verified working in this environment

key-decisions:
  - "torch 2.11.0+cu130 confirmed compatible with SPOTER — cu124 fallback not needed"
  - "mediapipe==0.10.14 exact pin succeeded — no version downgrade needed"
  - "PhoWhisper-small ran on GPU fp16 via script auto-selection — CPU float32 fallback not triggered"
  - "edge-tts 7.2.8 installed fresh (was the only dep not yet present)"

patterns-established:
  - "All 7 smoke checks define the Phase 0 hard gate; Phase 1 must not start until all pass"
  - "Smoke test run from repo root: python scripts/phase0_smoke.py (uses sys.path.insert for package resolution)"

requirements-completed: [SMOKE-01, SMOKE-02, SMOKE-03, SMOKE-04, SMOKE-05, SMOKE-06, SMOKE-07, SMOKE-08]

# Metrics
duration: ~5min (human-verify checkpoint)
completed: 2026-05-25
---

# Phase 0 Plan 02: Dependency Install + Smoke Test Verification Summary

**All 7 smoke checks [PASS] on torch 2.11.0+cu130 + mediapipe==0.10.14 + PhoWhisper-small GPU fp16 — Phase 0 hard gate cleared**

## Performance

- **Duration:** ~5 min (human-verify checkpoint; automation ran in Task 1, human ran smoke script)
- **Started:** 2026-05-25
- **Completed:** 2026-05-25
- **Tasks:** 2 (Task 1: install deps; Task 2: human-verify checkpoint — approved)
- **Files modified:** 0 (deps installed into miniconda vsl_project env; no repo files changed)

## Accomplishments

- Installed remaining Python dependency: edge-tts 7.2.8 (the only dep not yet present; all others were already installed)
- Human ran `python scripts/phase0_smoke.py` from repo root — all 7 checks printed [PASS], script exited 0
- Phase 0 hard gate cleared: Phase 1 (Flow A Backend) is now unblocked

## Smoke Test Results

| Check | Description | Result |
|-------|-------------|--------|
| Check 1 | SPOTER load + forward pass — logits shape (1, 400) | [PASS] |
| Check 2 | MediaPipe Holistic instantiate | [PASS] |
| Check 3 | pose-format import | [PASS] |
| Check 4 | End-to-end Buổi chiều video → SPOTER top-5 | [PASS] |
| Check 5 | PhoWhisper-small load + transcribe | [PASS] |
| Check 6 | edge-tts mp3 generation | [PASS] |
| Check 7 | ffmpeg + imageio decode | [PASS] |

**Result: 7/7 checks passed. ALL CHECKS PASSED — ready to proceed to Phase 1.**

## Fallback Paths Taken

- **torch:** No downgrade needed — torch 2.11.0+cu130 (CUDA 13.0) is compatible with SPOTER
- **mediapipe:** No fallback needed — mediapipe==0.10.14 exact pin installed successfully
- **PhoWhisper:** GPU fp16 auto-selected by script — CPU float32 fallback not triggered

## Task Commits

1. **Task 1: Install Python dependencies** — `b23fdff` (feat)
2. **Task 2: Human-verify checkpoint** — approved by human (no code commit; gate cleared)

**Plan metadata:** (this docs commit)

## Files Created/Modified

None — this plan installed Python packages into the miniconda vsl_project environment only. No repo files were created or modified in this plan. (Prior plan 00-01 created all artifacts; the 4-fix hardening commit `4d35fa0` was also part of that plan's execution.)

## Decisions Made

- torch 2.11.0+cu130 is confirmed compatible with SPOTER inference on this machine — the requirements.txt pin of `torch>=2.4.1` is satisfied and no downgrade to cu124 is needed
- edge-tts 7.2.8 satisfies the `edge-tts>=6.1.9` pin and is the version to document going forward
- PhoWhisper GPU fp16 path is the active path on defense day hardware — no CPU fallback risk

## Deviations from Plan

None — plan executed exactly as written. No fallback paths were needed; the primary install path succeeded on first attempt.

## Issues Encountered

None. All deps installed cleanly; smoke script ran without errors.

## User Setup Required

None — the miniconda vsl_project environment is now fully configured. No additional manual steps required before Phase 1.

## Next Phase Readiness

- Phase 0 hard gate is cleared. All SMOKE-01 through SMOKE-08 requirements satisfied.
- Phase 1 (01-flow-a-backend) may now begin.
- The vsl_project conda environment must be active when running backend code: `conda activate vsl_project`
- No blockers or outstanding risks.

## Self-Check: PASSED

- All 7 smoke checks confirmed [PASS] by human visual verification
- Task 1 commit b23fdff confirmed in git log
- No files created in this plan — nothing to check for on disk

---

*Phase: 00-environment-model-smoke-test*
*Completed: 2026-05-25*
