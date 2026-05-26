---
phase: 06
slug: auth-backend
status: verified
threats_open: 0
asvs_level: 1
created: 2026-05-27
---

# Phase 06 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Audit date:** 2026-05-27
**Phase:** 06 — Auth Backend (plans 06-01, 06-02)
**block_on:** high
**Auditor disposition:** Verification of declared threat mitigations against implemented code. Implementation files were not modified.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| DB model definition | `password_hash` column defined here; must never be serialized in any response | bcrypt hash (secret) |
| client → POST /api/auth/register | Untrusted email, ten, password from internet | credentials |
| client → POST /api/auth/login | Untrusted email + password credential attempt | credentials |
| client → GET /api/auth/me | Untrusted JWT token in Authorization header | bearer token |
| JWT → server | Token must be verified with SECRET_KEY before trusting `sub` claim | identity claim |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation / Evidence | Status |
|-----------|----------|-----------|-------------|-----------------------|--------|
| T-06-01 | Information Disclosure | `db/models.py` User.password_hash | mitigate | `db/models.py:30` column comment "NEVER returned in responses"; `api/auth.py:67,76,86-91` — `password_hash` absent from every return dict | closed |
| T-06-02 | Tampering (supply chain) | `requirements.txt` | mitigate | `requirements.txt:50-52` pins `passlib[bcrypt]>=1.7.4`, `python-jose[cryptography]>=3.3.0`, `bcrypt>=4.0.1,<4.1` (upper bound added in 777fa6c to keep passlib introspection working) | closed |
| T-06-03 | Information Disclosure | `/api/auth/register` duplicate-email path | mitigate | `api/auth.py:58,61` identical generic 400 `"Đăng ký không thành công"` — short-pw and duplicate-email indistinguishable | closed |
| T-06-04 | Information Disclosure | `/api/auth/login` wrong-credential path | mitigate | `api/auth.py:73-74` single branch `if user is None or not verify(...)` → one 401 for unknown email and wrong password | closed |
| T-06-05 | Information Disclosure | `/api/auth/me` response body | mitigate | `api/auth.py:86-91` response dict built manually (id, email, ten, created_at); ORM not serialized | closed |
| T-06-06 | Spoofing (JWT secret) | JWT signature SECRET_KEY | mitigate | `api/auth.py:13-14` `JWT_SECRET` env var, HS256; dev-only `change-me-in-production` fallback documented | closed |
| T-06-07 | Spoofing (sub claim tamper) | JWT `sub` claim | mitigate | `api/auth.py:41-48` `jwt.decode` in `try/except (JWTError, KeyError, ValueError)` → 401 before `user_id` is trusted | closed |
| T-06-08 | Elevation of Privilege | Translator endpoints (AUTH-11) | mitigate | `main.py:18` only CORS middleware; no `dependency_overrides`; `sign/speech/tts/dictionary` routers carry no auth `Depends`; auth router declares only `/auth/*` | closed |
| T-06-09 | Denial of Service | bcrypt cost on register/login | accept | Accepted risk — see log | closed |
| T-06-10 | Repudiation | `/api/auth/logout` client-side discard | accept | Accepted risk — see log | closed |
| T-06-SC | Tampering | pip install passlib + python-jose | accept | Accepted risk — see log | closed |

**Threats closed:** 11 / 11 **Threats open:** 0

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-06-01 | T-06-09 | bcrypt hashing cost (~12 rounds) exploitable for CPU-exhaustion DoS under load. Thesis demo, single-user, no SLA; default cost acceptable for defense day; no rate limiting, consistent with accepted scope. Still valid — context unchanged. | gsd-security-auditor | 2026-05-27 |
| AR-06-02 | T-06-10 | Stateless JWT cannot be server-revoked; `/auth/logout` (`auth.py:79-81`) only signals client-side discard; 7-day token (`auth.py:15`) stays valid until expiry. D-03: server-side revocation out of scope, documented in báo cáo. Still valid — no denylist added. | gsd-security-auditor | 2026-05-27 |
| AR-06-03 | T-06-SC | `pip install` of passlib + python-jose pulls third-party code. Both are high-download, long-maintained canonical FastAPI auth packages; no `[ASSUMED]`/`[SUS]` flag; pins present in requirements.txt. Still valid. | gsd-security-auditor | 2026-05-27 |

*Accepted risks do not resurface in future audit runs.*

---

## Unregistered Flags

None. `06-02-SUMMARY.md ## Threat Flags` declares "None — no new network surface beyond the planned `/api/auth/*` paths." Confirmed: the only routes added are the four `/api/auth/*` endpoints, all mapped to registered threats.

---

## Auditor Notes (non-blocking, within accepted scope)

These do not reopen any threat — each falls inside an already-accepted disposition or outside the phase register — but are recorded for the defense report:

1. **No email format / input validation** — `RegisterRequest.email` is a bare `str` (`auth.py:22`), not validated as an email. No register threat covers input-format validation; out of audited scope.
2. **`change-me-in-production` fallback ships in source** — accepted per T-06-06 (dev-only, documented). Any non-demo deployment must set `JWT_SECRET`; the fallback provides no spoofing protection if left unset.
3. **No rate limiting on login/register** — consistent with the T-06-09 accepted DoS disposition; flagged so it is not mistaken for an oversight.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-05-27 | 11 | 11 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-05-27
</content>
</invoke>
