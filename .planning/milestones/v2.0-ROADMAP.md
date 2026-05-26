# Roadmap: SignBridge VN

**Defined:** 2026-05-24
**Granularity:** coarse
**Execution:** sequential
**Total phases:** 6 (Phase 0 + 5 build phases)
**Total v1 requirements:** 40
**Coverage:** 40/40 ✓

> Source of truth: `/PROJECT_SPEC.md`. Build order (§11 + user-locked) is non-negotiable. Phase 0 is a hard gate — Phase 1 MUST NOT start until SMOKE-01..SMOKE-08 pass.

## Phases

- [x] **Phase 0: Environment & Model Smoke Test** — Prove SPOTER + MediaPipe + pose-format + PhoWhisper + edge-tts + ffmpeg all work on this machine before any app code is written. (completed 2026-05-24)
- [x] **Phase 1: Flow A Backend (Sign → Text)** — FastAPI skeleton + `/api/sign-to-text` runs MediaPipe → SPOTER on a webm clip and returns top-K. (completed 2026-05-25)
- [x] **Phase 2: Flow A Frontend (Camera + Predictions UI)** — Split-screen React UI with rotated top half; user records a sign and sees top-3 predictions in the hearing half. (completed 2026-05-25)
- [x] **Phase 3: Dictionary + Speech Backend (Flow B backend)** — SQLite signs table imported from CSV; `/api/speech-to-text` (PhoWhisper) + `/api/text-to-signs` + `/api/dictionary/{slug}`. (completed 2026-05-25)
- [ ] **Phase 4: Flow B Frontend (Mic + Sign Video Player)** — Mic recording flow: speak Vietnamese → see transcript → matched dictionary videos play sequentially from R2.
- [ ] **Phase 5: TTS + Polish + Defense Prep** — TTS endpoint with cached fallback, About page, defense backups, offline verification, README.

## Phase Details

### Phase 0: Environment & Model Smoke Test

**Goal:** Prove the full inference + audio + video stack works on this exact machine before writing any app code.
**Mode:** mvp
**Depends on:** Nothing (first phase)
**Requirements:** SMOKE-01, SMOKE-02, SMOKE-03, SMOKE-04, SMOKE-05, SMOKE-06, SMOKE-07, SMOKE-08
**Success Criteria** (what must be TRUE):

  1. Running `python scripts/phase0_smoke.py` prints PASS for all 7 checks (SPOTER load + forward, MediaPipe Holistic instantiate, pose-format / WLASL joints accessible, end-to-end pose→SPOTER on `Buổi chiều`, PhoWhisper-small fp16 transcribe, edge-tts mp3 generation, ffmpeg + webm decode).
  2. End-to-end check 4 produces top-5 for a known dictionary clip with the target gloss present at confidence > 0.05 (verifiably above uniform 1/400 = 0.0025).
  3. `backend/requirements.txt` exists with working pins (`mediapipe==0.10.14`, `pose-format`, `transformers>=4.41.2`, `torch` flavor that loads SPOTER without error, `imageio[ffmpeg]` or `av`, `edge-tts`).
  4. SPOTER `modelling.py` + `configuration.py` + `model.safetensors` + `config.json` are copied into `backend/services/spoter_pkg/` (per §4.1 Option A) and load via `SPOTERForGraphClassification.from_pretrained("backend/services/spoter_pkg")`.
  5. Commit log records any fallback decisions made (e.g., torch downgrade ladder, mediapipe version ladder).

**Plans:** 2/2 plans complete
Plans:

- [x] 00-01-PLAN.md — Create requirements.txt + spoter_pkg package + full 7-check smoke script
- [x] 00-02-PLAN.md — Install deps + run smoke script + human verify all checks PASS

**Hard gate:** Phase 1 MUST NOT begin until criteria 1 + 2 above are both green. Re-run smoke before resuming.

### Phase 1: Flow A Backend (Sign → Text)

**Goal:** Backend can accept a webm sign clip and return top-K gloss predictions with latency.
**Mode:** mvp
**Depends on:** Phase 0 (HARD GATE — must pass)
**Requirements:** INFRA-01, INFRA-02, INFRA-03, SIGN-01, SIGN-04
**Success Criteria** (what must be TRUE):

  1. `uvicorn main:app --reload` launches on port 8000 with no errors; `GET /api/health` returns `{"status": "ok"}`; CORS is configured for `http://localhost:5173`.
  2. `GET /docs` Swagger UI lists all five planned endpoints (sign-to-text, speech-to-text, tts, text-to-signs, dictionary/{slug}) — even if the non-Flow-A ones are stubs returning 501 at this stage.
  3. POSTing a 2-second webm of a known sign (test video: `Buổi chiều`, gloss_id=3, R2 key W00366.mp4) to `/api/sign-to-text` returns `{ gloss, top_k: [(gloss, confidence), …], latency_ms }` with the target gloss in `top_k` and `latency_ms` populated. NOTE: Success criterion originally said "Cảm ơn" — corrected to "Buổi chiều" per Phase 0 plan (the actual test artifact confirmed in Phase 0). Will be synced in next roadmap edit.
  4. Gloss assembly is rule-based only — capitalize first word, join with spaces, add period (no neural translation; verifiable by reading `services/spoter_service.py` or whichever module wraps the top-1).
  5. The MediaPipe → 54-keypoint → normalize → SPOTER pipeline lives in `backend/services/pose_service.py` + `backend/services/spoter_service.py` and is reused by the endpoint (no duplicated inference code).

**Plans:** 2/2 plans complete
Plans:

- [x] 01-01-PLAN.md — FastAPI scaffold + CORS + health endpoint + five endpoint stubs (INFRA-01, INFRA-02, INFRA-03)
- [x] 01-02-PLAN.md — pose_service.py + spoter_service.py + real sign-to-text endpoint + phase1_smoke.py (SIGN-01, SIGN-04)

### Phase 2: Flow A Frontend (Camera + Predictions UI)

**Goal:** User can grant camera permission, record a sign with a button toggle, and see top-3 predictions appear in the rotated top half within ~3 seconds.
**Mode:** mvp
**Depends on:** Phase 1
**Requirements:** UI-01, UI-02, UI-03, UI-04, UI-06, UI-07, SIGN-02, SIGN-03
**Success Criteria** (what must be TRUE):

  1. `npm run dev` launches on port 5173 with no console errors; opening `http://localhost:5173` in desktop Chrome shows split-screen UI with rotated top half ("Người nghe nói") and normal bottom half ("Người khiếm thính") + header with "About" link.
  2. Clicking "Bắt đầu ký hiệu" starts camera recording (MIME `video/webm;codecs=vp8,opus`); clicking "Kết thúc ký hiệu" stops it and POSTs the blob to `/api/sign-to-text`.
  3. Within ~3 seconds of stopping recording on a clean 2-second sign clip, top-3 predictions with confidence scores are visible in the rotated top half.
  4. After top-1 prediction renders, the frontend calls `/api/tts` with the top-1 gloss; the resulting audio plays in the hearing half (the `/api/tts` endpoint is stubbed in Phase 1/this phase as needed — full TTS impl lands in Phase 5; for this phase a minimal pass-through `edge-tts` call is acceptable).
  5. Styling uses only shadcn/ui Button / Card / Tabs / Dialog primitives + Tailwind; no mobile-responsive media queries; no custom animations beyond shadcn defaults.

**Plans:** 2 plans
Plans:

- [ ] 02-01-PLAN.md — Frontend scaffold (Vite + Tailwind + shadcn) + layout skeleton: App, HearingHalf, DeafHalf, header, About Dialog, lib/api.ts (UI-01, UI-02, UI-03, UI-04, UI-07)
- [ ] 02-02-PLAN.md — CameraRecorder hook + App.tsx wiring: getUserMedia, MediaRecorder, postSignToText, postTts graceful degradation (UI-06, SIGN-02, SIGN-03)

### Phase 3: Dictionary + Speech Backend (Flow B backend)

**Goal:** Backend can transcribe Vietnamese speech to text and translate any Vietnamese sentence into a sequence of sign-video URLs from the imported dictionary.
**Mode:** mvp
**Depends on:** Phase 2
**Requirements:** INFRA-04, INFRA-05, DICT-01, DICT-02, SPEECH-01
**Success Criteria** (what must be TRUE):

  1. Running `python scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv` populates the SQLite `signs` table (upsert by `slug`, region parsed from `videoKey` suffix B/T/N or null) and prints summary counts (total rows, per-region, unique `vietnameseText`).
  2. `GET /api/dictionary/{slug}` returns the full row for a known slug (e.g., `dia-chi-n`) including `videoUrl`.
  3. `POST /api/speech-to-text` with a 3-second Vietnamese wav/webm/opus blob returns `{ text, latency_ms }` with sensible Vietnamese transcription, using PhoWhisper-small lazy-loaded via `transformers.pipeline`.
  4. `POST /api/text-to-signs` with `{ text: "địa chỉ tôi" }` returns `{ tokens: [{ word, videoUrl|null }, …], unmatched: […] }` after lowercase + strip-punctuation + whitespace-split tokenization, with `region='B'` hardcoded in the SQL lookup.
  5. The `signs` table has indexes on `vietnamese_text` and `region` (per §5.4); the schema matches §5.4 exactly (no `conversations` table).

**Plans:** 2/2 plans complete
Plans:

- [x] 03-01-PLAN.md — DB layer (signs table + indexes) + import_dictionary.py + GET /api/dictionary/{slug} (INFRA-04, INFRA-05, DICT-02)
- [x] 03-02-PLAN.md — whisper_service.py + POST /api/speech-to-text + POST /api/text-to-signs + phase3_smoke.py (SPEECH-01, DICT-01)

### Phase 4: Flow B Frontend (Mic + Sign Video Player)

**Goal:** Hearing user can press the mic button, speak Vietnamese, and watch the matched dictionary videos play sequentially in the deaf half with per-word subtitles.
**Mode:** mvp
**Depends on:** Phase 3
**Requirements:** SPEECH-02, DICT-03
**Success Criteria** (what must be TRUE):

  1. Clicking "🎤 Tôi nói" starts mic recording in the rotated top half; clicking again stops it and POSTs the audio blob to `/api/speech-to-text`.
  2. The transcribed Vietnamese sentence appears as a subtitle in the deaf (bottom) half within a few seconds.
  3. After transcription, the frontend calls `/api/text-to-signs`; matched videos play sequentially from `https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/{videoKey}` in the sign-video player area.
  4. While each video plays, the current word is shown as a subtitle; unmatched words display the text with a "(không có ký hiệu)" annotation and the player skips them without halting the queue.

**Plans:** 1 plan
Plans:

- [ ] 04-01-PLAN.md — AudioRecorder hook + SignVideoPlayer + full Flow B wiring (App.tsx, HearingHalf, DeafHalf) + human smoke test (SPEECH-02, DICT-03)

### Phase 5: TTS + Polish + Defense Prep

**Goal:** Full TTS endpoint with offline fallback, About page, and a defense-ready demo build that runs fully offline with backup videos.
**Mode:** mvp
**Depends on:** Phase 4
**Requirements:** TTS-01, TTS-02, TTS-03, UI-05, DEFENSE-01, DEFENSE-02, DEFENSE-03, DEFENSE-04, DEFENSE-05, DEFENSE-06, DEFENSE-07
**Success Criteria** (what must be TRUE):

  1. `POST /api/tts` with `{ text: "Xin chào" }` streams `audio/mpeg` from live `edge-tts` using `vi-VN-HoaiMyNeural` HARDCODED (no `voice` parameter on the endpoint); on simulated edge-tts failure the endpoint falls back to a cached mp3 from `backend/static/tts_cache/{class_id}.mp3` without erroring.
  2. `python scripts/pregenerate_tts.py` populates `backend/static/tts_cache/` with one mp3 per of the 400 gloss class IDs (~20MB total).
  3. About page (`/about` or in-app route) displays: top-1 accuracy 89.96%, top-5 accuracy 97.43%, 400 supported signs, Nguyen et al. 2024 / VSL400 citation, and the verbatim limitation text "Vocabulary giới hạn 400 từ — không bao gồm từ giao tiếp như 'xin chào', đại từ nhân xưng, hoặc từ để hỏi".
  4. With wifi turned off, running `HF_HUB_OFFLINE=1 uvicorn main:app --reload` + `npm run dev` lets the user execute Flow A and Flow B end-to-end (camera → sign → top-3 + cached audio; mic → transcript → R2 video playback — R2 itself requires network, but this verifies HF / MediaPipe / TTS caches are warm).
  5. A hidden "Upload video" button in the UI POSTs a pre-recorded file from `defense_backup/` to `/api/sign-to-text` as a camera-fail fallback; `defense_backup/` contains 3-5 backup demo signs (2 takes each); `README.md` documents setup, run, smoke-test, and pre-warm commands.

**Plans:** 3 plans
Plans:

- [ ] 05-01-PLAN.md — Real /api/tts endpoint (live edge-tts + cache fallback + 503 on miss) + frontend postTts and HearingHalf label updates (TTS-01, TTS-02)
- [ ] 05-02-PLAN.md — pregenerate_tts.py (400 mp3s) + warmup_caches.py (HF + MediaPipe) + About.tsx filled (TTS-03, DEFENSE-01, DEFENSE-02, DEFENSE-03, UI-05)
- [ ] 05-03-PLAN.md — Hidden upload-video button (Ctrl+Shift+U) + defense_backup/ + README.md + final DoD walkthrough (DEFENSE-04, DEFENSE-05, DEFENSE-06, DEFENSE-07)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 0. Environment & Model Smoke Test | 2/2 | Complete   | 2026-05-24 |
| 1. Flow A Backend (Sign → Text) | 2/2 | Complete   | 2026-05-25 |
| 2. Flow A Frontend (Camera + Predictions UI) | 0/2 | Planned | - |
| 3. Dictionary + Speech Backend | 0/2 | Planned | - |
| 4. Flow B Frontend (Mic + Sign Video Player) | 0/1 | Planned | - |
| 5. TTS + Polish + Defense Prep | 0/3 | Planned | - |

## Coverage Summary

- v1 requirements total: **40**
- Mapped to phases: **40**
- Unmapped: **0** ✓

| Category | Count | Phase |
|----------|-------|-------|
| SMOKE-01..08 | 8 | Phase 0 |
| INFRA-01..03 | 3 | Phase 1 |
| SIGN-01, SIGN-04 | 2 | Phase 1 |
| INFRA-04, INFRA-05 | 2 | Phase 3 |
| SIGN-02, SIGN-03 | 2 | Phase 2 |
| UI-01..04, UI-06, UI-07 | 6 | Phase 2 |
| UI-05 | 1 | Phase 5 |
| SPEECH-01 | 1 | Phase 3 |
| SPEECH-02 | 1 | Phase 4 |
| DICT-01, DICT-02 | 2 | Phase 3 |
| DICT-03 | 1 | Phase 4 |
| TTS-01..03 | 3 | Phase 5 |
| DEFENSE-01..07 | 7 | Phase 5 |
| **Total** | **40** | |

---
*Roadmap defined: 2026-05-24, derived from PROJECT_SPEC.md (post-/office-hours audit) + locked build order.*
*Phase 0 plans created: 2026-05-24*
*Phase 1 plans created: 2026-05-24*
*Phase 2 plans created: 2026-05-24*
*Phase 4 plans created: 2026-05-24*
*Phase 5 plans created: 2026-05-24*

---

# Milestone v2.0 — Real Auth (M2)

**Defined:** 2026-05-26
**Branch:** `redesign-ui`
**Granularity:** coarse
**GSD scope:** AUTH BACKEND ONLY — UI screens (TRACK B) and docx report are outside GSD. No phases for them.
**Total v2.0 requirements:** 11 (AUTH-01..AUTH-11)
**Coverage:** 11/11 ✓

> `master` stays frozen. All M2 work happens on `redesign-ui`. The core Translator demo (Flow A + Flow B) MUST remain usable without login — AUTH-11 is a non-negotiable guard on every phase that touches routing or CORS.

## Phases (v2.0)

- [x] **Phase 6: Auth Backend** — `users` table, passlib/bcrypt hashing, `/api/auth/*` endpoints (register / login / logout / me), CORS update for auth flow — all without gating the Translator demo behind login. (completed 2026-05-26)

## Phase Details (v2.0)

### Phase 6: Auth Backend

**Goal:** The backend has a real authentication layer (user accounts, hashed passwords, credential issuance, session invalidation, CORS) that any frontend can consume, while every existing Translator endpoint stays fully usable without credentials.
**Depends on:** Phase 5 (v1.0 complete on master; this phase extends the backend on redesign-ui)
**Requirements:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, AUTH-06, AUTH-07, AUTH-08, AUTH-09, AUTH-10, AUTH-11
**Success Criteria** (what must be TRUE):

  1. `POST /api/auth/register` with `{ email, ten, password }` creates a new user and returns a success response; re-registering the same email returns a clear error that does not reveal whether the collision is email or password.
  2. `POST /api/auth/login` with valid credentials returns an auth credential (JWT or session cookie — mechanism decided in discuss/plan); `POST /api/auth/logout` invalidates that credential server-side where the chosen mechanism supports it; `GET /api/auth/me` with a valid credential returns the user's profile, and without a valid credential returns 401.
  3. Passwords are hashed with passlib/bcrypt before storage; no plaintext password ever appears in the database, in any API response, or in any log line; registration rejects passwords below the minimum length with a descriptive validation error; login with wrong credentials returns a generic error that does not indicate whether the email or password was wrong.
  4. The `users` table is created by SQLAlchemy `create_all` at app startup alongside the existing `signs` table — no Alembic migration file exists; restarting the server on a fresh database creates the table automatically.
  5. The Translator demo runs end-to-end without any auth credential: `POST /api/sign-to-text`, `POST /api/speech-to-text`, `POST /api/tts`, `POST /api/text-to-signs`, and `GET /api/dictionary/{slug}` all return their normal responses when called with no Authorization header / no session cookie — auth is additive and zero demo endpoints are gated.

**Plans:** 2/2 plans complete
Plans:
**Wave 1**

- [x] 06-01-PLAN.md — User model + auth deps (passlib, python-jose); users table via create_all

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 06-02-PLAN.md — /api/auth/* endpoints (register, login, logout, me) + main.py CORS wiring

## Progress (v2.0)

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 6. Auth Backend | 2/2 | Complete   | 2026-05-26 |

## Coverage Summary (v2.0)

- v2.0 requirements total: **11**
- Mapped to phases: **11**
- Unmapped: **0** ✓

| Requirement | Phase |
|-------------|-------|
| AUTH-01 | Phase 6 |
| AUTH-02 | Phase 6 |
| AUTH-03 | Phase 6 |
| AUTH-04 | Phase 6 |
| AUTH-05 | Phase 6 |
| AUTH-06 | Phase 6 |
| AUTH-07 | Phase 6 |
| AUTH-08 | Phase 6 |
| AUTH-09 | Phase 6 |
| AUTH-10 | Phase 6 |
| AUTH-11 | Phase 6 |

---
*M2 roadmap appended: 2026-05-26, derived from REQUIREMENTS.md AUTH-01..AUTH-11 + design/WORKFLOW-M2.md TRACK A + PROJECT_SPEC.md §3.0.*
