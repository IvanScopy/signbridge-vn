---
phase: 06-auth-backend
plan: 02
subsystem: auth
tags: [fastapi, jwt, bcrypt, passlib, python-jose, auth-endpoints, cors]

# Dependency graph
requires:
  - phase: 06-auth-backend
    plan: 01
    provides: "User SQLAlchemy model (id, email, ten, password_hash, created_at) in db/models.py"
provides:
  - "POST /api/auth/register — 201 for new user, generic 400 for duplicate/short-pw"
  - "POST /api/auth/login — returns JWT bearer token; generic 401 for wrong credentials"
  - "POST /api/auth/logout — 200 client-side discard (stateless)"
  - "GET /api/auth/me — returns profile without password_hash; 401 without valid token"
  - "CORS updated: http://localhost:5174 added as allowed origin"
affects: [06-auth-backend, frontend-auth-ui]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "APIRouter pattern matching api/dictionary.py: router = APIRouter() + include_router(auth_router, prefix='/api')"
    - "JWT HS256 with 7-day expiry via python-jose; SECRET_KEY from JWT_SECRET env var"
    - "bcrypt via passlib CryptContext; hash-on-write, verify-on-read"
    - "HTTPBearer dependency for Bearer token extraction in GET /auth/me"
    - "Single-branch auth check (user is None or not verify) prevents email enumeration (AUTH-08)"
    - "Generic error messages: 'Đăng ký không thành công' / 'Email hoặc mật khẩu không đúng'"

key-files:
  created:
    - backend/api/auth.py
  modified:
    - backend/main.py

key-decisions:
  - "JWT HS256 with 7-day expiry, no refresh token — thesis-simple per D-01/CONTEXT.md"
  - "allow_credentials=False + allow_headers=[*] — Authorization covered without cookie wiring (D-02)"
  - "Logout is client-side discard only — stateless JWT cannot be server-revoked without denylist (D-03)"
  - "Generic error messages for both register and login to prevent user enumeration (AUTH-07/08)"
  - "password_hash excluded from all response dicts by manual construction (AUTH-05)"

# Metrics
duration: 15min
completed: 2026-05-27
---

# Phase 06 Plan 02: Auth Endpoints + Router Wiring Summary

**Four JWT auth endpoints (register, login, logout, me) wired into FastAPI with bcrypt password hashing, HS256 token issuance, and CORS updated for localhost:5174 — all Translator endpoints remain unauthenticated (AUTH-11)**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-05-27T00:00:00Z
- **Completed:** 2026-05-27T00:15:00Z
- **Tasks:** 2 (+ 1 checkpoint awaiting human verify)
- **Files modified:** 2

## Accomplishments

- Created `backend/api/auth.py` with four endpoints: register (201/400), login (200+JWT/401), logout (200), me (200/401)
- Mounted `auth_router` in `backend/main.py` with `prefix="/api"` — routes accessible at `/api/auth/*`
- Updated CORS `allow_origins` to include `http://localhost:5174` (redesign-ui Vite dev server); `allow_credentials` stays `False`; `allow_headers=["*"]` already covers `Authorization`
- JWT signed with `JWT_SECRET` env var (fallback: `change-me-in-production` for local dev)
- All five existing Translator routes (`/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/text-to-signs`, `/api/dictionary/{slug}`) verified present and untouched

## Task Commits

Each task was committed atomically (worktree branch: worktree-agent-a9071006c383c43eb):

1. **Task 1: Create backend/api/auth.py** - `cf1c864` (feat)
2. **Task 2: Wire auth router into main.py and update CORS** - `f9ad4ea` (feat)

## Files Created/Modified

- `backend/api/auth.py` (created) — Four auth endpoints; SECRET_KEY from env; bcrypt via passlib; JWT via python-jose; no password_hash in any response
- `backend/main.py` (modified) — Added auth_router import + include_router; CORS origins updated; 4 existing router registrations untouched

## Decisions Made

- JWT HS256 with 7-day expiry, no refresh token (thesis-simple per CONTEXT.md D-01)
- allow_credentials=False + allow_headers=["*"] covers Authorization without cookie wiring (D-02)
- Logout is client-side discard — stateless JWT, no denylist table (D-03; limitation documented)
- Generic error messages prevent user enumeration on both register and login (AUTH-07/08)
- Response dicts built manually — password_hash explicitly excluded (AUTH-05)

## AUTH-11 Hard Guard — Verified

Structural verification (python -c "import main; ...") confirms all five Translator routes remain registered and accessible with no auth dependency:
- `/api/sign-to-text` — present
- `/api/speech-to-text` — present
- `/api/tts` — present
- `/api/text-to-signs` — present
- `/api/dictionary/{slug}` — present

No global auth middleware added. No dependency_overrides. Auth router declares only `/auth/*` paths.

## Deviations from Plan

### Cwd-Drift Recovery (Rule 3 auto-fix)

**Found during:** Task 1 commit
**Issue:** Initial `git add` / `git commit` ran from `cd /home/ivan/signbridge-vn/backend`, which resolved git operations against the main repo (`redesign-ui`) rather than the worktree branch (`worktree-agent-a9071006c383c43eb`). The file was created in the main repo and committed there.
**Fix:** Reset the main repo with `git reset --soft 0acc070` (no files lost), unstaged the file, copied it to the worktree path, then committed from the worktree directory using `git -C $WT`. All subsequent operations used `git -C $WT` or absolute worktree paths.
**Impact:** No data lost; correct commit landed on worktree-agent branch as required. Main repo returned to its pre-task state.

## Checkpoint Pending

**Task 3** (checkpoint:human-verify) is not auto-approved — it requires the user to run the server and exercise all nine curl checks manually. See plan for exact steps.

## Known Stubs

None — all endpoints are fully wired and functional.

## Threat Flags

None — no new network surface beyond the planned `/api/auth/*` paths.

## Self-Check

- [x] `backend/api/auth.py` exists in worktree at correct path
- [x] `backend/main.py` modified in worktree
- [x] Commits cf1c864 and f9ad4ea exist on worktree-agent branch
- [x] Auth routes registered: /api/auth/register, /api/auth/login, /api/auth/logout, /api/auth/me
- [x] Translator routes still registered (AUTH-11)
- [x] password_hash absent from all return dicts
- [x] JWT_SECRET from env var

## Self-Check: PASSED
