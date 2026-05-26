# Requirements: SignBridge VN — Milestone v2.0 Real Auth (M2)

**Defined:** 2026-05-26
**Branch:** `redesign-ui`
**Milestone goal:** Add real backend authentication as an additive layer — without ever gating the core Translator demo behind login.

> Source: `PROJECT_SPEC.md §3.0` (Milestone 2 amendment) + `design/WORKFLOW-M2.md` TRACK A + `design/screens/auth.jsx`. For any conflict, the `design/` artboards and PROJECT_SPEC.md win.
>
> **GSD scope is AUTH BACKEND ONLY.** The login/register *screens* (TRACK B) and the docx thesis report are built OUTSIDE GSD and have NO requirements or phases here.
>
> v1.0 requirements (SMOKE / INFRA / SIGN / SPEECH / DICT / TTS / ABOUT / DEFENSE) shipped on `master` and are preserved in git history + `PROJECT.md`. They are not re-listed here.

## v2.0 Requirements

### Authentication — Backend (`AUTH`)

- [ ] **AUTH-01**: User can register an account with email + display name (`Tên`) + password via `POST /api/auth/register` (identity fields per `design/screens/auth.jsx`)
- [ ] **AUTH-02**: User can log in with email + password via `POST /api/auth/login` and receive an auth credential (JWT or session — mechanism decided in discuss/plan) that authenticates subsequent requests
- [ ] **AUTH-03**: User can log out via `POST /api/auth/logout` (server-side invalidation where the chosen mechanism supports it)
- [ ] **AUTH-04**: Authenticated user can fetch their own profile via `GET /api/auth/me`; unauthenticated request returns 401
- [ ] **AUTH-05**: Passwords are hashed with `passlib`/`bcrypt`; plaintext passwords are never stored in the DB nor returned in any response
- [ ] **AUTH-06**: Registration enforces a minimum password length and rejects passwords below it with a clear validation error
- [ ] **AUTH-07**: Registering an already-registered email is rejected with a clear, non-leaking error
- [ ] **AUTH-08**: Invalid login credentials are rejected with a generic auth error that does not reveal whether the email or the password was wrong
- [ ] **AUTH-09**: The `users` table is created via SQLAlchemy `create_all` at app startup (NO Alembic migration), alongside the existing `signs` table
- [ ] **AUTH-10**: CORS permits the `redesign-ui` frontend origin to call `/api/auth/*` (with credentials, if the chosen mechanism uses cookies)

### Demo-Path Guarantee (non-negotiable)

- [ ] **AUTH-11**: The Translator demo (Flow A + Flow B) and all of its endpoints (`/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/text-to-signs`, `/api/dictionary/{slug}`) remain fully usable WITHOUT authentication — auth is additive and never a gate on the demo path

## Future Requirements (deferred — not this milestone)

- Password reset via email / email verification
- "Remember me" / refresh tokens
- Server-side gating of History / Favorites / Settings behind auth (these are client-state via Zustand in M2 per the design; no backend persistence yet)
- OAuth / social login

## Out of Scope (explicit exclusions)

- **Login/register UI screens** — built in TRACK B (prompt-port + `/design-review`), not GSD. (`design/WORKFLOW-M2.md`)
- **Role-based authorization / admin roles** — no roles in M2; a user authenticates as themselves only
- **Rate limiting / account lockout / CAPTCHA** — hardening deferred (may be flagged by `/cso`; not a v2.0 requirement)
- **docx thesis report** — written outside both tracks (`design/WORKFLOW-M2.md`)
- Everything frozen in `PROJECT_SPEC.md §3.1, §3.2, §4` (models, NLP boundary, dictionary, preprocessing) — UNCHANGED

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 6 | Pending |
| AUTH-02 | Phase 6 | Pending |
| AUTH-03 | Phase 6 | Pending |
| AUTH-04 | Phase 6 | Pending |
| AUTH-05 | Phase 6 | Pending |
| AUTH-06 | Phase 6 | Pending |
| AUTH-07 | Phase 6 | Pending |
| AUTH-08 | Phase 6 | Pending |
| AUTH-09 | Phase 6 | Pending |
| AUTH-10 | Phase 6 | Pending |
| AUTH-11 | Phase 6 | Pending |
