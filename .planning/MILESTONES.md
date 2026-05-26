# Milestones

## v2.0 Real Auth (Shipped: 2026-05-26)

**Phases completed:** 1 phases, 2 plans, 4 tasks

**Key accomplishments:**

- SQLAlchemy User model with bcrypt-hashed password column and auto-created users table via create_all, plus passlib + python-jose pinned in requirements.txt
- Four JWT auth endpoints (register, login, logout, me) wired into FastAPI with bcrypt password hashing, HS256 token issuance, and CORS updated for localhost:5174 — all Translator endpoints remain unauthenticated (AUTH-11)

---
