# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v2.0 — Real Auth (M2)

**Shipped:** 2026-05-26
**Phases:** 1 (Phase 6) | **Plans:** 2 | **Tasks:** 4

### What Was Built
- SQLAlchemy `User` model (id, email, ten, password_hash, created_at) with the `users` table auto-created via `create_all` at startup — no Alembic.
- Four JWT auth endpoints (`/api/auth/register`, `login`, `logout`, `me`) with bcrypt hashing (passlib) and HS256 token issuance (python-jose).
- CORS updated for the `redesign-ui` frontend; AUTH-11 hard guard verified — all five Translator endpoints stay usable with no credential.

### What Worked
- Tight, single-phase milestone scoping (auth backend only; UI + docx explicitly outside GSD) kept the work focused and made "done" unambiguous.
- Append-only model expansion — adding `User` after `Sign` with zero changes to the existing class — was a clean surgical change.
- Security caught early: enumeration-safe generic errors and env-var JWT secret (with random fallback) were designed in, not bolted on. R-06 closed during the phase.

### What Was Inefficient
- A cwd-drift during Plan 02 (git ops ran against the main repo instead of the worktree) required a `git reset --soft` recovery. No data lost, but it cost a detour.
- v1.0 was never formally closed via `/gsd-complete-milestone` — its ROADMAP progress table drifted stale, which had to be reconciled at v2.0 close.

### Patterns Established
- New auth/DB tables are added via model append + `create_all`, never Alembic.
- Auth dependency pins follow the existing `>=version` convention in requirements.txt.
- Generic, non-leaking error messages on both register and login to prevent user enumeration.

### Key Lessons
1. Close each milestone with the workflow when it ships — deferring it lets ROADMAP/STATE drift and forces reconciliation later.
2. For agents committing inside a worktree, always anchor git ops with `git -C $WORKTREE` (or absolute paths) to avoid main-repo drift.
3. Scoping a milestone to a single verifiable phase ("auth backend only") makes UAT and close trivial.

### Cost Observations
- Model profile: quality (Opus on planning agents) per solo-vibe-coder context.
- Notable: a 1-phase, 2-plan milestone completed in ~23 min of execution time across the two plans.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 MVP | 6 (0–5) | 12 | Initial end-to-end translator build (shipped on `master`) |
| v2.0 Real Auth | 1 (6) | 2 | Additive auth layer on `redesign-ui`; first GSD-managed milestone close |

### Top Lessons (Verified Across Milestones)

1. Frozen-stack discipline (no alternatives proposed) keeps a thesis-grade build on rails.
2. Hard guards encoded as explicit success criteria (Phase 0 gate, AUTH-11) are reliably honored when written into the plan.
