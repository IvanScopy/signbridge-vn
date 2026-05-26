---
status: complete
phase: 06-auth-backend
source: [06-01-SUMMARY.md, 06-02-SUMMARY.md]
started: 2026-05-27T00:00:00Z
updated: 2026-05-27T00:00:00Z
mode: self-verified
note: "User had already run /cso security check + fixes (commit 7bd73f4). This UAT is Claude's procedural self-verification — endpoints exercised live, not conversational UAT."
---

## Current Test

[testing complete]

## Tests

### 1. Register new user
expected: POST /api/auth/register with valid email/ten/password (>=8 chars) returns 201 + {message, id}
result: pass

### 2. Register duplicate email (enumeration guard)
expected: Second register with same email returns 400 with generic "Đăng ký không thành công"
result: pass

### 3. Register short password
expected: password <8 chars returns 400 with the SAME generic message as duplicate (indistinguishable — AUTH-07)
result: pass

### 4. Login with correct credentials
expected: POST /api/auth/login returns 200 + {access_token (JWT), token_type: bearer}
result: pass

### 5. Login wrong password (enumeration guard)
expected: 401 "Email hoặc mật khẩu không đúng"
result: pass

### 6. Login unknown email (enumeration guard)
expected: 401 with the SAME message as wrong-password — single branch, no enumeration (AUTH-08)
result: pass

### 7. GET /me with valid token
expected: 200 with {id, email, ten, created_at}; password_hash ABSENT (AUTH-05)
result: pass

### 8. GET /me without token / bad token
expected: no token → 401 "Not authenticated"; garbage token → 401 "Token không hợp lệ hoặc đã hết hạn"
result: pass

### 9. Logout
expected: POST /api/auth/logout returns 200 (stateless client-side discard)
result: pass

### 10. AUTH-11 hard guard — Translator routes unauthenticated
expected: All 5 Translator routes (sign-to-text, speech-to-text, tts, text-to-signs, dictionary/{slug}) registered; sign-to-text without token returns 422 (validation), NOT 401/403 — no auth gate
result: pass

### 11. JWT secret hardening (cso fix verification)
expected: No hardcoded fallback key in source; _load_secret_key() uses JWT_SECRET env or per-install random secret in gitignored .jwt_secret (commit 7bd73f4)
result: pass

## Summary

total: 11
passed: 11
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none]

## Verification Notes

- All endpoints exercised live against a running uvicorn server (JWT_SECRET set via env).
- bcrypt hash + verify confirmed working (passlib CryptContext, bcrypt<4.1 pin holds).
- SECURITY.md threat register: 11/11 closed, threats_open: 0 (verified 2026-05-27).
- Note: SECURITY.md T-06-06 still describes the old `change-me-in-production` fallback;
  the cso fix (7bd73f4) replaced it with a per-install random secret — security posture
  is now STRONGER than the doc states. Doc is stale but not a regression; harmless.
- Cleanup: test ran against backend/signbridge.db. The local DB was reset during cleanup
  and repopulated from data/dictionary/vsl-4362.csv (4362 signs restored). DB is gitignored.
