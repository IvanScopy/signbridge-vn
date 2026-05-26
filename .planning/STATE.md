---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: milestone
status: Awaiting next milestone
last_updated: "2026-05-26T22:03:04.793Z"
last_activity: 2026-05-26 — Milestone v2.0 completed and archived
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 2
  completed_plans: 2
  percent: 100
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

Phase: Milestone v2.0 complete
Plan: —
Status: Awaiting next milestone
Last activity: 2026-05-26 — Milestone v2.0 completed and archived

## Phase Roster

| # | Phase | Milestone | Status |
|---|-------|-----------|--------|
| 0 | Environment & Model Smoke Test | v1.0 | Complete |
| 1 | Flow A Backend (Sign → Text) | v1.0 | Complete |
| 2 | Flow A Frontend (Camera + Predictions UI) | v1.0 | Complete |
| 3 | Dictionary + Speech Backend | v1.0 | Complete |
| 4 | Flow B Frontend (Mic + Sign Video Player) | v1.0 | Complete |
| 5 | TTS + Polish + Defense Prep | v1.0 | Complete |
| 6 | Auth Backend | v2.0 | Complete |

## Performance Metrics

- Phases complete (v2.0): 1/1
- Requirements validated (v2.0): 11/11
- Plans complete (v2.0): 2/2

## Accumulated Context

### Decisions Locked (from PROJECT_SPEC.md + /office-hours audit)

1. **Build order is locked**: Phase 0 → Flow A Backend → Flow A Frontend → Dictionary + Speech Backend → Flow B Frontend → TTS + Polish + Defense. No reordering.
2. **Phase 0 is a hard gate**: Phase 1 cannot start until SMOKE-01..08 all PASS.
3. **Tech stack is frozen** (§3.3): React/Vite/Tailwind/shadcn, FastAPI/Python, SQLite/SQLAlchemy, MediaPipe Holistic server-side, SPOTER inference only, PhoWhisper-small, edge-tts `vi-VN-HoaiMyNeural` HARDCODED, Cloudflare R2.
4. **No retraining / no neural translation** (§3.1, §3.2): SPOTER checkpoint is FINAL; gloss-to-text uses rule-based "capitalize + join + period"; text-to-gloss uses tokenize + dictionary lookup.
5. **Cuts retained from /office-hours**: no conversation logging, no debug panel, no region select, no dictionary search endpoint, no multi-voice TTS, no Docker, no CI/CD.
6. **SPOTER load uses Option A** (§4.1): copy `modelling.py` + `configuration.py` + `model.safetensors` + `config.json` into `backend/services/spoter_pkg/`.
7. **Region hardcoded "B"** (Northern) in `/api/text-to-signs` SQL lookup.
8. **TTS cache fallback**: pre-generate 400 gloss mp3s before defense (DEFENSE-01); endpoint falls back to cache on any edge-tts exception.
9. **Solo vibe-coder context**: ~17-hour session, single developer reading every diff, Opus on planning agents (model_profile = quality).

### Decisions Resolved (v2.0 — settled during Phase 6)

- **JWT vs session-cookie** → JWT HS256, 7-day expiry, no refresh token (stateless, thesis-simple).
- **Token storage** → bearer token in `Authorization` header; `allow_credentials=False`, no cookie wiring.
- **CORS origin** → `http://localhost:5174` (redesign-ui Vite dev server) added to allowed origins.
- **Minimum password length** → enforced in register endpoint with descriptive validation error (AUTH-06).
- **JWT secret** → from `JWT_SECRET` env var with per-install random fallback (no hardcoded secret; R-06 closed, commit 7bd73f4).

### Hard Guard (non-negotiable for Phase 6)

- **AUTH-11 — no-login-gate rule**: `/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/text-to-signs`, and `/api/dictionary/{slug}` MUST continue to respond normally with no auth credential. Verified as explicit success criterion 5 in Phase 6.

### Open Todos

- None for GSD scope. Next: `/gsd-new-milestone` if further backend work is planned. UI screens (TRACK B) + docx report are handled outside GSD per `design/WORKFLOW-M2.md`.

### Blockers

- None. JWT vs session is open but not a blocker for roadmapping; it is settled during discuss or plan.

### Risks

- **R-01**: SPOTER `modelling.py` may be incompatible with current torch — fallback ladder documented in PROJECT_SPEC §4.5 (torch 2.4.1 + CUDA 12.4).
- **R-02**: `mediapipe.solutions.holistic` removed in late-2024 mediapipe releases — pinned to 0.10.14 with 0.10.18 → 0.10.9 fallback.
- **R-03**: PhoWhisper-small fp16 may OOM on RTX 3050 4GB — fallback to PhoWhisper-tiny or CPU is documented but unproven.
- **R-04**: Defense room may have no wifi — DEFENSE-06 (offline run with `HF_HUB_OFFLINE=1`) must verify before defense day.
- **R-05**: Camera permissions may fail in defense room — DEFENSE-05 (hidden Upload Video button + `defense_backup/` clips) is the mitigation.
- **R-06 (v2.0)**: ✅ CLOSED — JWT secret now read from `JWT_SECRET` env var with a per-install random fallback; no hardcoded secret in source (commit 7bd73f4).

## Session Continuity

**Last session:** 2026-05-26 — Milestone v2.0 Real Auth completed and archived

- Phase 6 (Auth Backend) executed and UAT-verified (11/11 AUTH requirements passed)
- Milestone v2.0 closed: archived to `.planning/milestones/v2.0-{ROADMAP,REQUIREMENTS}.md`, MILESTONES.md entry created, ROADMAP.md reorganized, PROJECT.md evolved, tagged `v2.0`
- REQUIREMENTS.md removed (fresh for next milestone)

**Next session entry point:** `/gsd-new-milestone` (if further GSD-scoped work) — or continue TRACK B UI work outside GSD

---
*State initialized: 2026-05-24 by gsd-roadmapper.*
*Updated: 2026-05-26 — v2.0 Real Auth milestone closed.*

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
