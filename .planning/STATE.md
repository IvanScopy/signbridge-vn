---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: in_progress
last_updated: "2026-05-25T21:30:00.000Z"
progress:
  total_phases: 6
  completed_phases: 5
  total_plans: 12
  completed_plans: 9
  percent: 83
---

# STATE.md — SignBridge VN

> Project memory. Updated at phase transitions and significant events.

## Project Reference

- **Name:** signbridge-vn
- **Type:** Bachelor's graduation thesis (UTC Hanoi)
- **Core value:** End-to-end demo works on defense day — webcam → sign recognized (top-3 + audio); mic → Vietnamese transcribed → matching sign videos play.
- **Constitution:** `/PROJECT_SPEC.md` (LOCKED, post-/office-hours audit)
- **Granularity:** coarse
- **Execution:** sequential
- **Model profile:** quality

## Current Position

Phase: 04 — COMPLETE
Plan: 04-01 complete

- **Phase:** 05 — TTS + Polish + Defense Prep (not started)
- **Status:** Phase 04 complete; Flow B frontend (mic → PhoWhisper → dictionary → R2 sign-video sequential playback) wired and manually verified end-to-end in desktop Chrome. Both Flow A (camera → SPOTER → top-3) and Flow B (mic → speech-to-signs) now demonstrable on one page.
- **Progress:** ████████░░ 83% (5/6 phases complete)

## Phase Roster

| # | Phase | Status |
|---|-------|--------|
| 0 | Environment & Model Smoke Test | Complete |
| 1 | Flow A Backend (Sign → Text) | Complete |
| 2 | Flow A Frontend (Camera + Predictions UI) | Complete |
| 3 | Dictionary + Speech Backend | Complete |
| 4 | Flow B Frontend (Mic + Sign Video Player) | Complete |
| 5 | TTS + Polish + Defense Prep | Not started |

## Performance Metrics

- Phases complete: 0/6
- Requirements validated: 0/40
- Plans complete: 0/0 (none generated yet)

## Accumulated Context

### Decisions Locked (from PROJECT_SPEC.md + /office-hours audit)

1. **Build order is locked**: Phase 0 → Flow A Backend → Flow A Frontend → Dictionary + Speech Backend → Flow B Frontend → TTS + Polish + Defense. No reordering.
2. **Phase 0 is a hard gate**: Phase 1 cannot start until SMOKE-01..08 all PASS.
3. **Tech stack is frozen** (§3.3): React/Vite/Tailwind/shadcn, FastAPI/Python, SQLite/SQLAlchemy, MediaPipe Holistic server-side, SPOTER inference only, PhoWhisper-small, edge-tts `vi-VN-HoaiMyNeural` HARDCODED, Cloudflare R2.
4. **No retraining / no neural translation** (§3.1, §3.2): SPOTER checkpoint is FINAL; gloss-to-text uses rule-based "capitalize + join + period"; text-to-gloss uses tokenize + dictionary lookup.
5. **Cuts retained from /office-hours**: no conversation logging, no debug panel, no region select, no dictionary search endpoint, no multi-voice TTS, no mobile responsive, no auth, no Docker, no CI/CD.
6. **SPOTER load uses Option A** (§4.1): copy `modelling.py` + `configuration.py` + `model.safetensors` + `config.json` into `backend/services/spoter_pkg/`.
7. **Region hardcoded "B"** (Northern) in `/api/text-to-signs` SQL lookup.
8. **TTS cache fallback**: pre-generate 400 gloss mp3s before defense (DEFENSE-01); endpoint falls back to cache on any edge-tts exception.
9. **Solo vibe-coder context**: ~17-hour session, single developer reading every diff, Opus on planning agents (model_profile = quality).

### Open Todos

- Run `/gsd:plan-phase 0` to generate Phase 0 plans.
- User to place `models/spoter/demo_final/` and `data/dictionary/vsl-4362.csv` in workspace (status: already present per repo tree).

### Blockers

- None currently. Phase 0 must complete before Phase 1; this is by design, not a blocker.

### Risks

- **R-01**: SPOTER `modelling.py` may be incompatible with current torch — fallback ladder documented in PROJECT_SPEC §4.5 (torch 2.4.1 + CUDA 12.4).
- **R-02**: `mediapipe.solutions.holistic` removed in late-2024 mediapipe releases — pinned to 0.10.14 with 0.10.18 → 0.10.9 fallback.
- **R-03**: PhoWhisper-small fp16 may OOM on RTX 3050 4GB — fallback to PhoWhisper-tiny or CPU is documented but unproven.
- **R-04**: Defense room may have no wifi — DEFENSE-06 (offline run with `HF_HUB_OFFLINE=1`) must verify before defense day.
- **R-05**: Camera permissions may fail in defense room — DEFENSE-05 (hidden Upload Video button + `defense_backup/` clips) is the mitigation.

## Session Continuity

**Last session:** 2026-05-24

- Defined PROJECT.md, REQUIREMENTS.md (40 v1 requirements), config.json
- Audited PROJECT_SPEC.md via /office-hours pressure test → locked
- Created ROADMAP.md (6 phases, coarse granularity, 40/40 coverage)
- Created STATE.md (this file)
- Updated REQUIREMENTS.md traceability table

**Next session entry point:** `/gsd:plan-phase 0`

---
*State initialized: 2026-05-24 by gsd-roadmapper.*
