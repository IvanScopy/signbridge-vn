---
phase: 06-auth-backend
plan: 01
subsystem: database
tags: [sqlalchemy, sqlite, passlib, python-jose, bcrypt, jwt, auth]

# Dependency graph
requires:
  - phase: 03-dictionary-speech-backend
    provides: "Existing Sign model and SQLAlchemy Base/engine setup in db/models.py and db/database.py"
provides:
  - "User SQLAlchemy model (id, email, ten, password_hash, created_at) appended to db/models.py"
  - "users table created by Base.metadata.create_all at startup via create_tables()"
  - "passlib[bcrypt]>=1.7.4 and python-jose[cryptography]>=3.3.0 pinned in requirements.txt"
affects: [06-auth-backend]

# Tech tracking
tech-stack:
  added: [passlib[bcrypt]>=1.7.4, python-jose[cryptography]>=3.3.0, sqlalchemy.sql.func, DateTime column type]
  patterns: ["Append-only model expansion — new model class added after existing; Sign class untouched", "No Alembic: create_all at startup handles schema creation (AUTH-09)"]

key-files:
  created: []
  modified:
    - backend/db/models.py
    - backend/db/database.py
    - backend/requirements.txt

key-decisions:
  - "User model appended after Sign class with no changes to existing Sign columns (surgical change)"
  - "password_hash column comment documents NEVER-return-in-responses intent (AUTH-05); enforcement is in Plan 02 router"
  - "python-jose chosen over pyjwt: provides full jose.jwt API (sign + decode + expiry) in one import"
  - "No __table_args__ on User — unique=True on email creates implicit index, no explicit index needed"

patterns-established:
  - "New auth tables are added via model append + create_all, not Alembic migration"
  - "Auth deps pinned with >=version style matching existing requirements.txt convention"

requirements-completed: [AUTH-05, AUTH-09]

# Metrics
duration: 8min
completed: 2026-05-27
---

# Phase 06 Plan 01: User Model + Auth Deps Summary

**SQLAlchemy User model with bcrypt-hashed password column and auto-created users table via create_all, plus passlib + python-jose pinned in requirements.txt**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-05-27T00:00:00Z
- **Completed:** 2026-05-27T00:08:00Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- Appended User model (id, email, ten, password_hash, created_at) to backend/db/models.py without touching Sign class
- Registered User import in create_tables() so Base.metadata.create_all creates the users table on cold start
- Pinned passlib[bcrypt]>=1.7.4 and python-jose[cryptography]>=3.3.0 in requirements.txt

## Task Commits

Each task was committed atomically:

1. **Task 1: Append User model to backend/db/models.py** - `69a4ee7` (feat)
2. **Task 2: Register User in create_tables + append auth deps** - `5e4c943` (feat)

## Files Created/Modified
- `backend/db/models.py` - Added DateTime + func imports; appended User class after Sign
- `backend/db/database.py` - Added `from db.models import User` import in create_tables() body
- `backend/requirements.txt` - Appended `# --- Auth ---` section with passlib + python-jose pins

## Decisions Made
- Used python-jose over pyjwt: full jose.jwt API in one import, no extra crypto wiring (consistent with Plan 02 usage)
- No __table_args__ on User: unique=True on email provides an implicit index; no explicit index needed for a small auth table

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- User model importable from db.models; users table created at startup alongside signs table
- passlib and python-jose available for import in Plan 02 (auth router)
- Plan 02 can proceed: implement /api/auth/register and /api/auth/login endpoints

---
*Phase: 06-auth-backend*
*Completed: 2026-05-27*
