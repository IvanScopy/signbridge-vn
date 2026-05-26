# SignBridge VN

> **The full constitution lives in `/PROJECT_SPEC.md` at repo root.** This file is the GSD planning summary — for any constraint conflict, PROJECT_SPEC.md wins.

## What This Is

A bilingual web app that lets a deaf person and a hearing person hold a face-to-face conversation on one device. Top half is rotated 180° (Google Translate Conversation style): hearing person sees translated sign-to-speech output upside-up; bottom half shows live camera + Vietnamese-speech-to-sign-video output for the deaf person. Built as a bachelor's graduation thesis at UTC Hanoi — **the goal is to pass the defense**, not ship a product.

## Core Value

**End-to-end demo works on defense day**: webcam → sign recognized (top-3 + audio); mic → Vietnamese transcribed → matching sign videos play. Everything else (polish, edge cases, extra vocabulary) is sacrificial.

## Current State

> Branch: `redesign-ui`. `master` stays frozen as the defense build.

- **v1.0 MVP** — shipped on `master`: full end-to-end translator (Flow A sign→text→speech, Flow B speech→text→sign video), About page, defense prep. (never formally tagged)
- **v2.0 Real Auth** — ✅ shipped 2026-05-26 on `redesign-ui`: additive backend auth layer (Phase 6). Translator demo remains fully usable without login (AUTH-11 verified).

**Next milestone:** none defined yet — UI redesign + login/register screens (TRACK B) are built outside GSD per `design/WORKFLOW-M2.md`. Run `/gsd-new-milestone` if further GSD-scoped backend work is planned.

<details>
<summary>v2.0 Real Auth (M2) — shipped milestone goal</summary>

**Goal:** Add real backend authentication as an additive layer — without ever gating the core Translator demo behind login.

**Target features (GSD scope — AUTH BACKEND ONLY):**
- `users` table via SQLAlchemy `create_all` (no Alembic)
- Password hashing with passlib/bcrypt + minimum-length rule
- `/api/auth/*` endpoints: register, login, logout, me
- JWT or session auth (token storage decided in discuss/plan)
- CORS adjustments for the auth flow

**Out of GSD scope (handled outside GSD — do NOT create phases):** UI redesign + login/register *screens* (TRACK B: prompt-port + `/design-review`); docx thesis report (written between plan and execute). See `design/WORKFLOW-M2.md`.

**Hard rule:** Translator (Flow A + Flow B) MUST keep working without login. Auth is additive, never a gate on the demo path.

</details>

## Requirements

### Validated

- ✓ AUTH-01..04 — register / login / logout / me endpoints (`/api/auth/*`) — v2.0
- ✓ AUTH-05 — passwords bcrypt-hashed (passlib), never stored/returned in plaintext — v2.0
- ✓ AUTH-06 — minimum password length enforced with validation error — v2.0
- ✓ AUTH-07, AUTH-08 — non-leaking generic errors on duplicate email / wrong credentials (no enumeration) — v2.0
- ✓ AUTH-09 — `users` table via SQLAlchemy `create_all`, no Alembic — v2.0
- ✓ AUTH-10 — CORS permits `redesign-ui` origin (`localhost:5174`) for `/api/auth/*` — v2.0
- ✓ AUTH-11 — Translator demo + all 5 endpoints remain usable without auth (verified) — v2.0
- ✓ v1.0 translator flows (SMOKE / INFRA / SIGN / SPEECH / DICT / TTS / DEFENSE) — shipped on `master`

### Active

- [ ] Phase 0 smoke test passes: SPOTER loads + MediaPipe Holistic legacy API works + pose-format installed + end-to-end pose→SPOTER inference on a known clip returns target gloss in top-5 (conf > 0.05) + PhoWhisper-small loads fp16 on RTX 3050 + edge-tts produces mp3 + ffmpeg present
- [ ] Flow A backend: `/api/sign-to-text` accepts webm, runs MediaPipe Holistic → 54-keypoint normalize → SPOTER, returns top-K + latency
- [ ] Flow A frontend: split-screen UI, camera recording, top-3 predictions visible within ~3s of clip end
- [ ] Dictionary imported from `data/dictionary/vsl-4362.csv` into SQLite `signs` table (with region B/T/N parsed)
- [ ] Flow B backend: `/api/speech-to-text` (PhoWhisper-small) + `/api/text-to-signs` (tokenize → dict lookup, region hardcoded "B")
- [ ] Flow B frontend: mic recording, transcription as subtitle, sequential video playback from R2 with "(không có ký hiệu)" tag for unmatched words
- [ ] TTS endpoint `/api/tts` with edge-tts live + cached-mp3 fallback (single voice `vi-VN-HoaiMyNeural`)
- [ ] About page: lists accuracy 89.96% top-1, 400 signs, Nguyen et al. 2024 citation, explicit vocabulary limitation note
- [ ] Defense readiness: TTS cache pre-generated for 400 glosses; HF + MediaPipe caches warm; backup demo videos in `defense_backup/`; hidden upload-video button; full offline run (`HF_HUB_OFFLINE=1`) works

### Out of Scope

- Retraining / fine-tuning SPOTER — checkpoint is FINAL (PROJECT_SPEC §3.1)
- Neural gloss-to-text or text-to-gloss translation — user implements this in a separate codebase (PROJECT_SPEC §3.2)
- Docker, CI/CD, auth/JWT, Redis, Celery, Kubernetes, Nginx, ELK/Sentry, microservices, gRPC, ORM migrations (PROJECT_SPEC §3.4)
- TypeScript strict mode, mobile responsive design (PROJECT_SPEC §3.4)
- Conversation history / logging endpoints, multi-voice TTS, region-select parameter, dictionary search endpoint, debug panel (cut in PROJECT_SPEC §5.1 / §5.2)
- 3D avatar, Unity/C#, video calling, learning module, mobile native, SOS, multi-platform builds (PROJECT_SPEC §9)
- Test coverage suites — happy-path scripts only (PROJECT_SPEC §3.4)
- Parallel corpus files `Vie10k.txt` / `VSL10k.txt` — reserved for user's NLP module (PROJECT_SPEC §4.3)

## Context

- **Skill level**: user is NOT a strong coder, vibe-coding the whole app in a single ~17-hour session. Generate code that reads simply; prefer explicit over clever (PROJECT_SPEC §3.5).
- **Hardware**: Ubuntu 24.04, Python 3.10+, Node 20+, NVIDIA RTX 3050 4GB (CUDA available). No Docker; `uvicorn` + `npm run dev` only.
- **Pre-trained assets** placed by the user at `models/spoter/demo_final/` (model files in `model/` subfolder — NOT directly loadable via `from_pretrained` on that path; use Option A copy-into-package per PROJECT_SPEC §4.1). Dictionary CSV at `data/dictionary/vsl-4362.csv` (exact schema in §4.2).
- **Preprocessing pipeline is NOT in the checkpoint** — must be reconstructed using `pose-format` library + WLASL joint spec (12 body + 21 LH + 21 RH = 54 keypoints), see PROJECT_SPEC §4.4.
- **System dep**: `ffmpeg` required for webm decode (vp9 missing from cv2). Use `imageio[ffmpeg]` or `av`.
- **Library pins**: `mediapipe==0.10.14` (legacy holistic API was removed in late-2024 releases), `transformers>=4.41.2`, `torch` with CUDA 12.4+ back-compat as fallback.
- **Pre-warm caches before defense** (with wifi): HF hub, MediaPipe model files, TTS cache (~20MB for 400 glosses). Defense room may have no wifi — verify with `HF_HUB_OFFLINE=1`.
- **Backup plan**: 3-5 pre-recorded sign clips in `defense_backup/`; hidden "Upload video" button bypasses live camera if permissions fail.
- **Research skip rationale**: PROJECT_SPEC.md was just audited via /office-hours pressure-test; running project-level research agents would risk surfacing recommendations that conflict with the frozen stack (§3.3) and frozen anti-patterns (§3.4). The spec already encodes equivalent research output (stack rationale, pitfalls in §4.4–4.5, defense readiness checklist).

## Constraints

- **Tech stack (FROZEN)**: React 18 + TS + Vite + Tailwind + shadcn/ui (frontend); FastAPI + Python 3.10+ (backend); SQLite + SQLAlchemy (no migrations); MediaPipe Holistic server-side; SPOTER inference only; `vinai/PhoWhisper-small`; `edge-tts` (`vi-VN-HoaiMyNeural` HARDCODED); Cloudflare R2 (already hosted) for video CDN. Subagents MUST NOT propose alternatives. (PROJECT_SPEC §3.3)
- **Anti-patterns (BANNED)**: Docker, CI/CD, auth/login, Redis/Celery, Kubernetes, test coverage tools, Nginx, ELK/Sentry, microservices, gRPC, Alembic migrations, additional AI models beyond SPOTER+PhoWhisper+EdgeTTS, ensemble "improvements" to SPOTER, TS strict mode, mobile responsive. (PROJECT_SPEC §3.4)
- **Build order (LOCKED)**: Phase 0 smoke test → Backend Flow A → Frontend Flow A → Dictionary (Flow B prep) → PhoWhisper (Flow B continued) → Frontend Flow B → TTS + polish → Defense prep. No reorder.
- **Quality bar**: "Works tonight" > "clean architecture". Reuse the 5-line shortcut over the complex API. Comments only for WHY, not WHAT.
- **Target browser**: Desktop Chrome only. No cross-browser, no mobile.
- **Defense day constraint**: user has practiced 3-5 demo signs 50+ times each on the same webcam used in defense. Demo vocabulary is anchored to those signs.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use rule-based gloss-assembly placeholder for Flow A (capitalize + join + period) | Neural translation is out of scope (§3.2); user swaps in their NLP module post-defense | — Pending |
| Region hardcoded "B" (Northern) for dictionary lookup | Removes a UI selector and a query param; demo vocabulary is single-region | — Pending |
| Single voice `vi-VN-HoaiMyNeural` for TTS, with cached-mp3 fallback for 400 glosses | Edge TTS may fail offline; cache guarantees defense audio playback | — Pending |
| Copy SPOTER's `modelling.py` + `configuration.py` + `model.safetensors` + `config.json` into `backend/services/spoter_pkg/` (Option A) | Demo checkpoint has nested `model/` folder + relative imports — `from_pretrained` on the demo_final path fails | — Pending |
| Phase 0 smoke test is a hard gate before any app code | Catching torch/mediapipe/pose-format incompatibility at hour 3 vs hour 20 is the difference between passing and failing defense | — Pending |
| Skip project-level research agents | PROJECT_SPEC.md already encodes equivalent decisions; research would risk recommending against frozen stack | ✓ Good |
| Granularity = Coarse, Execution = Sequential, Models = Quality | Solo vibe-coder reading every diff; 17-hour budget; thesis-grade stakes warrant Opus on planning agents | — Pending |
| JWT HS256 (7-day expiry, no refresh token) over session cookies | Stateless, thesis-simple; no server-side session store needed (v2.0 D-01) | ✓ Good |
| Logout is client-side token discard only | Stateless JWT can't be server-revoked without a denylist table — out of scope for thesis (v2.0 D-03) | ✓ Good |
| `allow_credentials=False` + `allow_headers=["*"]` for CORS | Bearer token in Authorization header needs no cookie wiring (v2.0 D-02) | ✓ Good |
| JWT secret from `JWT_SECRET` env var, per-install random fallback | No hardcoded secret in source (R-06 mitigation; fixed in commit 7bd73f4) | ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-26 after v2.0 Real Auth milestone. v1.0 requirements remain the frozen `master` defense build; v2.0 auth backend shipped on `redesign-ui`.*
