# Phase 6: Auth Backend - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-26
**Phase:** 6-Auth Backend
**Areas discussed:** Auth mechanism, Social login scope

---

## Gray Area Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Auth mechanism | JWT Bearer vs httpOnly session cookie | ✓ |
| Logout / invalidation | Stateless short-expiry vs server-side denylist | (folded into Auth mechanism) |
| Social login scope | OAuth in scope vs decorative buttons | ✓ |
| Credential lifetime | Token expiry + refresh tokens | (left to Claude's discretion) |

**User's choice:** Auth mechanism, Social login scope

---

## Auth Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| JWT Bearer token | Server signs JWT; client sends `Authorization: Bearer`; CORS stays credentials=False; simplest demo/report path | ✓ |
| httpOnly session cookie | Browser-managed cookie; requires CORS credentials + exact origin + fetch credentials:'include'; more XSS-resistant | |

**User's choice:** JWT Bearer token
**Notes:** CORS update = add redesign-ui origin (localhost:5173) + allow Authorization header; keep allow_credentials=False.

### Logout behavior (follow-up, direct consequence of JWT)

| Option | Description | Selected |
|--------|-------------|----------|
| Client-side discard | logout returns 200; frontend deletes token; JWT valid until expiry; no extra table | ✓ |
| Server-side denylist table | logout writes jti to revoked-tokens table; checked on every request; true revocation, more code | |

**User's choice:** Client-side discard
**Notes:** Satisfies AUTH-03 ("invalidation where the mechanism supports it") for stateless JWT.

---

## Social Login Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Email/password only | Backend = AUTH-01 only; Google/Apple buttons decorative; OAuth out of scope | ✓ |
| OAuth in scope now | Real Google/Apple OAuth this phase; scope expansion beyond AUTH-01..11 | |
| Defer OAuth to a later phase | Email/password now; track social login as a deferred idea | |

**User's choice:** Email/password only
**Notes:** Google/Apple buttons in `design/screens/auth.jsx` remain decorative. (Social login still noted as a deferred idea in CONTEXT.md.)

---

## Claude's Discretion

- **Token lifetime:** single access token ~7 days, no refresh token (thesis-simple).
- **users table schema:** minimal columns (id, email unique, ten, password_hash, created_at).
- **`GET /api/auth/me` response shape & auth error format:** planner decides; never expose password hash; keep errors generic (AUTH-07/08).

## Deferred Ideas

- Social login (Google/Apple OAuth) — own phase/milestone if pursued.
- Server-side token revocation (JWT denylist / session table) — rejected for this phase.
- Refresh tokens — out for now.
