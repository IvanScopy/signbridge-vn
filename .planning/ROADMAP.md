# Roadmap: SignBridge VN

> Source of truth: `/PROJECT_SPEC.md`. `master` is the frozen v1.0 defense build; `redesign-ui` carries v2.0+.

## Milestones

- ✅ **v1.0 MVP** — Phases 0–5, End-to-end Flow A + Flow B translator (shipped on `master`, 2026-05-26)
- ✅ **v2.0 Real Auth** — Phase 6, Auth backend layer (shipped 2026-05-26) — [archive](milestones/v2.0-ROADMAP.md)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 0–5) — SHIPPED 2026-05-26 (master, never formally tagged)</summary>

- [x] Phase 0: Environment & Model Smoke Test (2/2 plans) — 2026-05-24
- [x] Phase 1: Flow A Backend — Sign → Text (2/2 plans) — 2026-05-25
- [x] Phase 2: Flow A Frontend — Camera + Predictions UI (2/2 plans) — 2026-05-25
- [x] Phase 3: Dictionary + Speech Backend (2/2 plans) — 2026-05-25
- [x] Phase 4: Flow B Frontend — Mic + Sign Video Player (1/1 plan) — 2026-05-25
- [x] Phase 5: TTS + Polish + Defense Prep (3/3 plans) — 2026-05-26

Full v1.0 phase detail is preserved verbatim in `milestones/v2.0-ROADMAP.md` (snapshot taken at v2.0 close).

</details>

<details>
<summary>✅ v2.0 Real Auth (Phase 6) — SHIPPED 2026-05-26</summary>

- [x] Phase 6: Auth Backend (2/2 plans) — 2026-05-26
  - `users` table via SQLAlchemy `create_all`, passlib/bcrypt hashing, JWT HS256
  - `/api/auth/*` endpoints: register, login, logout, me
  - CORS updated for `redesign-ui` frontend; AUTH-11 guard verified (Translator demo never gated)

Full detail: `milestones/v2.0-ROADMAP.md`.

</details>

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 0. Environment & Model Smoke Test | v1.0 | 2/2 | Complete | 2026-05-24 |
| 1. Flow A Backend (Sign → Text) | v1.0 | 2/2 | Complete | 2026-05-25 |
| 2. Flow A Frontend (Camera + Predictions UI) | v1.0 | 2/2 | Complete | 2026-05-25 |
| 3. Dictionary + Speech Backend | v1.0 | 2/2 | Complete | 2026-05-25 |
| 4. Flow B Frontend (Mic + Sign Video Player) | v1.0 | 1/1 | Complete | 2026-05-25 |
| 5. TTS + Polish + Defense Prep | v1.0 | 3/3 | Complete | 2026-05-26 |
| 6. Auth Backend | v2.0 | 2/2 | Complete | 2026-05-26 |

---
*v1.0 roadmap defined 2026-05-24. v2.0 (Auth) appended 2026-05-26. Reorganized at v2.0 milestone close, 2026-05-26.*
