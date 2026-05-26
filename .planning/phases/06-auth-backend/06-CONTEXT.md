# Phase 6: Auth Backend - Context

**Gathered:** 2026-05-26
**Status:** Ready for planning

<domain>
## Phase Boundary

A real backend authentication layer added to the existing FastAPI app: a `users` table, bcrypt password hashing, JWT credential issuance, and `/api/auth/*` endpoints (`register`, `login`, `logout`, `me`), plus a CORS update. **Backend only** — login/register UI screens are TRACK B (non-GSD) and out of scope here.

**Hard rule (AUTH-11):** Auth is purely additive. The Translator demo (Flow A + Flow B) and every existing endpoint — `/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/text-to-signs`, `/api/dictionary/{slug}` — MUST keep working with no Authorization header and no session. Zero demo endpoints get gated behind login.

</domain>

<decisions>
## Implementation Decisions

### Auth Mechanism
- **D-01:** Use **JWT Bearer tokens**. Server signs a JWT on successful login; the client sends it as `Authorization: Bearer <token>`. Chosen over httpOnly session cookies for demo simplicity, Swagger-friendliness, and clean reporting in the báo cáo. (Resolves the AUTH-02 "JWT vs session" deferral.)
- **D-02:** CORS keeps `allow_credentials=False`. The update for AUTH-10 is: add the `redesign-ui` frontend origin (still `http://localhost:5173` for the Vite dev server) to `allow_origins` and ensure the `Authorization` header is permitted (current config already uses `allow_headers=["*"]`). No cookie-credential wiring.

### Logout / Invalidation
- **D-03:** `POST /api/auth/logout` returns 200 and is **client-side discard** — the frontend deletes its stored token; the JWT remains technically valid until it expires. No revocation/denylist table. This satisfies AUTH-03's "server-side invalidation **where the chosen mechanism supports it**" — stateless JWT supports only client discard, which is the honest framing for the report.

### Social Login Scope
- **D-04:** **Email/password only.** The backend implements exactly AUTH-01 (email + display name `Tên` + password). The Google/Apple buttons shown in `design/screens/auth.jsx` stay decorative/non-functional in the UI. Real OAuth is explicitly OUT of scope this phase (no provider apps, secrets, or callback routes).

### Claude's Discretion
- **Token lifetime:** User did not flag this for discussion. Planner default: a single access token valid ~7 days, **no refresh token** (keep it thesis-simple). Adjust only if a requirement contradicts.
- **users table schema:** Not discussed. Default to the minimal columns implied by AUTH-01/05 + the SQLAlchemy pattern in `db/models.py`: `id` (PK, autoincrement), `email` (unique, not null), `ten` / display name (not null), `password_hash` (not null, never returned), `created_at`. No extra fields unless a requirement demands.
- **`GET /api/auth/me` response shape & auth error format:** Not discussed. Planner decides; `me` must never include the password hash, and login/register errors must stay generic per AUTH-07/08.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope (locked)
- `.planning/REQUIREMENTS.md` — AUTH-01..AUTH-11, the authoritative requirement list for this phase.
- `.planning/ROADMAP.md` — Phase 6 "Auth Backend" goal + 5 success criteria.
- `PROJECT_SPEC.md` §3.0 — Milestone 2 amendment: auth is IN scope on `redesign-ui`, `users` table via SQLAlchemy `create_all` (NO Alembic), Translator must stay login-free, `master` frozen.

### Design contract
- `design/screens/auth.jsx` — identity fields the backend must accept (email, `Tên hiển thị`/display name, password); password placeholder hardcodes "Tối thiểu 8 ký tự" → **min password length = 8** (AUTH-06); Google/Apple buttons are present but decorative (see D-04).
- `design/WORKFLOW-M2.md` — TRACK A (auth backend = GSD) vs TRACK B (UI = non-GSD) split; §A.1 lists exactly the decisions this CONTEXT resolves.

### Existing backend code (patterns to reuse)
- `backend/main.py` — FastAPI app, CORS middleware (currently `allow_origins=["http://localhost:5173"]`, `allow_credentials=False`), `@app.on_event("startup")` → `create_tables()`, `include_router(..., prefix="/api")`.
- `backend/db/database.py` — `Base`, `SessionLocal`, `get_db()` dependency, `create_tables()` (imports models then `Base.metadata.create_all`).
- `backend/db/models.py` — `Sign` declarative model; the pattern the new `User` model must follow.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `db.database.get_db` — FastAPI dependency yielding a session; reuse directly in auth endpoints.
- `db.database.Base` + `create_tables()` — register the new `User` model by importing it inside `create_tables()` (same line pattern as `from db.models import Sign`); `create_all` then makes the `users` table automatically at startup (satisfies AUTH-09).
- `api/*.py` router pattern — each domain is an `APIRouter` included in `main.py` with `prefix="/api"`. New `api/auth.py` should follow this and be mounted as `app.include_router(auth_router, prefix="/api")`.

### Established Patterns
- SQLAlchemy declarative models in `db/models.py`; tables created via `create_all` at startup — NO migrations (matches the AUTH-09 / §3.0 NO-Alembic rule already in force for the `signs` table).
- One router file per domain under `backend/api/`.

### Integration Points
- Add `User` model to `backend/db/models.py` and import it in `create_tables()`.
- New `backend/api/auth.py` router → mounted in `backend/main.py`.
- Update `main.py` CORS: add the redesign-ui origin; `Authorization` header already allowed via `allow_headers=["*"]`; keep `allow_credentials=False` (D-02).
- New deps likely needed: `passlib[bcrypt]` and a JWT lib (e.g. `python-jose` or `pyjwt`) — planner picks, add to `backend/requirements.txt`.

</code_context>

<specifics>
## Specific Ideas

- Password minimum length is **8** — not a guess; it's written into the design artboard placeholder ("Tối thiểu 8 ký tự").
- Display-name field is named `Tên` / `Tên hiển thị` in the UI; keep Vietnamese-facing labels but the DB column/API field can be `ten`.
- Errors must not leak which of email/password was wrong (AUTH-08) and must not reveal whether a duplicate is email vs password (AUTH-07).

</specifics>

<deferred>
## Deferred Ideas

- **Social login (Google / Apple OAuth)** — buttons exist in `design/screens/auth.jsx` but backend OAuth is deferred. If pursued, it's its own phase/milestone (provider registration, callback routes, token exchange).
- **Server-side token revocation (JWT denylist / session table)** — considered and rejected for this phase (D-03). Revisit only if true logout-everywhere becomes a requirement.
- **Refresh tokens** — out for now (Claude's-discretion default of a single ~7-day access token). Add later if sessions need to be long-lived without re-login.

</deferred>

---

*Phase: 6-Auth Backend*
*Context gathered: 2026-05-26*
