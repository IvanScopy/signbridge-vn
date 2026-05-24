# Requirements: SignBridge VN

**Defined:** 2026-05-24
**Core Value:** End-to-end demo works on defense day: webcam → sign recognized (top-3 + audio); mic → Vietnamese transcribed → matching sign videos play.

> Source: `/PROJECT_SPEC.md` §5 (Definition of Done) + §10 (Success Criteria) + §11 (Phase 0 Smoke Test). For any conflict, PROJECT_SPEC.md wins.

## v1 Requirements

### Phase 0 — Environment & Model Smoke Test (BLOCKING gate)

- [ ] **SMOKE-01**: SPOTER loads from `backend/services/spoter_pkg/` (per §4.1 Option A) and a forward pass on synthetic `torch.randn(1, 30, 54, 2)` returns logits with 400 classes, no errors
- [ ] **SMOKE-02**: `mediapipe.solutions.holistic.Holistic(static_image_mode=False, model_complexity=1)` instantiates on `mediapipe==0.10.14` (fallback ladder 0.10.18 → 0.10.9 documented)
- [ ] **SMOKE-03**: `pose-format` installs and the WLASL graph / 12-body + 21-LH + 21-RH joint indices are accessible (read SPOTER ref code if pose-format doesn't expose them cleanly)
- [ ] **SMOKE-04**: End-to-end on a real dictionary video (e.g., `Cảm ơn` from R2): MediaPipe Holistic → 54-keypoint select → per-body / per-hand normalize → shift -0.5 → SPOTER → top-5 contains the target gloss with confidence > 0.05
- [ ] **SMOKE-05**: PhoWhisper-small loads at fp16 on the RTX 3050 4GB without OOM and transcribes a 5-second Vietnamese sample to sensible text
- [ ] **SMOKE-06**: `edge-tts` produces a playable mp3 for "Xin chào" using `vi-VN-HoaiMyNeural`
- [ ] **SMOKE-07**: `ffmpeg -version` returns OK (system package installed) and a sample webm decodes via `imageio[ffmpeg]` or `av`
- [ ] **SMOKE-08**: `scripts/phase0_smoke.py` exists and runs all seven checks end-to-end; any failure documents the resolution (e.g., torch downgrade) in commit message

### Backend Skeleton & Infra

- [ ] **INFRA-01**: FastAPI app launches via `uvicorn main:app --reload` on port 8000 with no errors and CORS configured for `localhost:5173`
- [ ] **INFRA-02**: `GET /api/health` returns `{"status": "ok"}`
- [ ] **INFRA-03**: `GET /docs` Swagger UI lists all five endpoints: `/api/sign-to-text`, `/api/speech-to-text`, `/api/tts`, `/api/text-to-signs`, `/api/dictionary/{slug}`
- [ ] **INFRA-04**: SQLAlchemy `signs` table created on first run with schema in §5.4 (id, slug UNIQUE, vietnamese_text, category, keywords, video_key, video_url, region CHAR(1) nullable, status) + indexes on `vietnamese_text` and `region`
- [ ] **INFRA-05**: `scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv` populates the `signs` table (upsert by slug), parses region from `videoKey` suffix (B/T/N or null), prints summary counts

### Flow A — Sign to Speech (Deaf → Hearing)

- [ ] **SIGN-01**: `POST /api/sign-to-text` accepts a `video/webm;codecs=vp8,opus` blob, runs MediaPipe Holistic frame-by-frame, applies the 54-keypoint pipeline (§4.4), runs SPOTER inference, returns `{ gloss, top_k: [(gloss, confidence)], latency_ms }`
- [ ] **SIGN-02**: A 2-second recorded sign clip returns top-3 predictions visible in the UI within ~3 seconds of clip end (no auto-segmentation; single sign per click)
- [ ] **SIGN-03**: Top-1 gloss is automatically sent to `/api/tts` after prediction and the resulting audio plays in the hearing half
- [ ] **SIGN-04**: Gloss-to-sentence assembly is rule-based only — capitalize first word, join with spaces, add period (no neural translation, per §3.2)

### Flow B — Speech to Sign (Hearing → Deaf)

- [ ] **SPEECH-01**: `POST /api/speech-to-text` accepts a webm/opus or wav audio blob and returns `{ text, latency_ms }` using `vinai/PhoWhisper-small` via `transformers.pipeline`, lazy-loaded
- [ ] **SPEECH-02**: A 3-second Vietnamese audio recording produces a sensible Vietnamese transcription visible as the deaf-half subtitle
- [ ] **DICT-01**: `POST /api/text-to-signs` tokenizes the input (lowercase, strip punctuation, split on whitespace), looks up each token in `signs.vietnamese_text` with `region='B'` HARDCODED, returns `{ tokens: [{ word, videoUrl|null }], unmatched: [str] }`
- [ ] **DICT-02**: `GET /api/dictionary/{slug}` returns a single dictionary entry
- [ ] **DICT-03**: Frontend plays matched videos sequentially from R2 (`https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/{videoKey}`) showing the current word as subtitle; unmatched words display with a "(không có ký hiệu)" tag and the playback skips them

### Text-to-Speech

- [ ] **TTS-01**: `POST /api/tts` accepts `{ text }`, streams `audio/mpeg` from live `edge-tts` using `vi-VN-HoaiMyNeural` (HARDCODED — no `voice` parameter)
- [ ] **TTS-02**: On any edge-tts exception (no wifi, rate limit, library error), the endpoint falls back to a cached mp3 from `backend/static/tts_cache/{class_id}.mp3`
- [ ] **TTS-03**: `scripts/pregenerate_tts.py` pre-generates an mp3 for each of the 400 gloss class IDs into `backend/static/tts_cache/` (~20MB total)

### Frontend UI

- [ ] **UI-01**: Single-page React app launches via `npm run dev` on port 5173, no console errors
- [ ] **UI-02**: Split-screen layout: top half rotated 180° via `transform: rotate(180deg)`, with label "Người nghe nói", large translated-text display, top-3 predictions with confidences, "🎤 Tôi nói" mic button, subtitle area
- [ ] **UI-03**: Bottom half (normal orientation) with label "Người khiếm thính", `<video>` camera preview (`getUserMedia`), recording status indicator, "✋ Bắt đầu ký hiệu / Kết thúc ký hiệu" toggle, sign-video player area, subtitle for the hearing person's sentence
- [ ] **UI-04**: Header with project name + link to About page
- [ ] **UI-05**: About page lists: top-1 accuracy 89.96%, top-5 accuracy 97.43%, 400 supported signs, Nguyen et al. 2024 / VSL400 citation, explicit limitation text: "Vocabulary giới hạn 400 từ — không bao gồm từ giao tiếp như 'xin chào', đại từ nhân xưng, hoặc từ để hỏi"
- [ ] **UI-06**: Camera permission grant works in desktop Chrome and live preview displays
- [ ] **UI-07**: Style uses shadcn/ui Button / Card / Tabs / Dialog primitives only; no custom animations beyond what shadcn provides; no mobile responsive design

### Defense Readiness

- [ ] **DEFENSE-01**: TTS cache populated for all 400 gloss IDs in `backend/static/tts_cache/`
- [ ] **DEFENSE-02**: HuggingFace cache populated with `vinai/PhoWhisper-small` (~1GB in `~/.cache/huggingface/hub/`)
- [ ] **DEFENSE-03**: MediaPipe Holistic model files cached locally (auto-downloaded on first instantiation with wifi)
- [ ] **DEFENSE-04**: 3-5 backup demo videos recorded in `defense_backup/` (2 takes each)
- [ ] **DEFENSE-05**: Hidden "Upload video" debug button posts a pre-recorded file to `/api/sign-to-text` (camera-fail fallback for defense room)
- [ ] **DEFENSE-06**: Full app runs offline with `HF_HUB_OFFLINE=1 uvicorn main:app --reload` — both flows complete without internet
- [ ] **DEFENSE-07**: README.md documents setup, run, smoke-test, and pre-warm commands

## v2 Requirements

Deferred to post-defense iterations. NOT in current roadmap.

### NLP & Translation (user implements separately)

- **NLP-01**: Neural gloss-to-text translation for Flow A (user's separate codebase per §3.2)
- **NLP-02**: Neural text-to-gloss translation for Flow B (user's separate codebase per §3.2)

### Polish

- **POLISH-01**: Per-session conversation history viewer
- **POLISH-02**: Region selector for dictionary (B/T/N)
- **POLISH-03**: Multi-voice TTS picker
- **POLISH-04**: Dictionary search UI
- **POLISH-05**: Inline debug / latency panel

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Retrain / fine-tune SPOTER | Checkpoint is FINAL — PROJECT_SPEC §3.1 |
| Neural translation models inside this codebase | User builds NLP module separately — §3.2 |
| Docker / docker-compose | §3.4 anti-pattern; run via uvicorn + npm |
| CI/CD, GitHub Actions | §3.4 anti-pattern; thesis scope |
| Authentication, JWT, OAuth, user accounts | §3.4 anti-pattern |
| Redis, Celery, message queues, background workers | §3.4 anti-pattern |
| Kubernetes, deployment configs, Nginx | §3.4 anti-pattern |
| ELK/Sentry production logging | §3.4 — `print()` + Python `logging` only |
| Microservices, gRPC, message brokers | §3.4 anti-pattern |
| Alembic ORM migrations | §3.4 — recreate `.db` from scratch is fine |
| Additional AI models beyond SPOTER + PhoWhisper + Edge TTS | §3.4 anti-pattern |
| SPOTER ensemble / multi-view "improvements" | §3.4 — checkpoint is FINAL |
| TypeScript strict mode | §3.4 — allow `any` to speed things up |
| Mobile responsive design / mobile native app | §3.4 + §9 — desktop Chrome only |
| Full test coverage suites | §3.4 — basic happy-path scripts only if requested |
| 3D Avatar / Unity / C# rendering | §9 — out of v1 scope |
| Video calling | §9 — out of v1 scope |
| VSL learning module with auto-grading | §9 — out of v1 scope |
| SOS emergency feature | §9 — out of v1 scope |
| Conversation logging endpoints + `conversations` table | Cut in §5.2 / §5.4 to save scope |
| `voice` parameter on `/api/tts` | Cut in §5.2 — single hardcoded voice only |
| `region` parameter on `/api/text-to-signs` | Cut in §5.2 — hardcoded "B" |
| `GET /api/dictionary?q=&region=&limit=` search | Cut in §5.2 — no demo use case |
| Inline debug/latency panel | Cut in §5.1 to save 1-2h; Chrome DevTools is the workaround |
| Loading parallel corpus `Vie10k.txt` / `VSL10k.txt` | Reserved for user's separate NLP module — §4.3 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SMOKE-01 | Phase 0 | Pending |
| SMOKE-02 | Phase 0 | Pending |
| SMOKE-03 | Phase 0 | Pending |
| SMOKE-04 | Phase 0 | Pending |
| SMOKE-05 | Phase 0 | Pending |
| SMOKE-06 | Phase 0 | Pending |
| SMOKE-07 | Phase 0 | Pending |
| SMOKE-08 | Phase 0 | Pending |
| INFRA-01 | Phase 1 | Pending |
| INFRA-02 | Phase 1 | Pending |
| INFRA-03 | Phase 1 | Pending |
| SIGN-01 | Phase 1 | Pending |
| SIGN-04 | Phase 1 | Pending |
| UI-01 | Phase 2 | Pending |
| UI-02 | Phase 2 | Pending |
| UI-03 | Phase 2 | Pending |
| UI-04 | Phase 2 | Pending |
| UI-06 | Phase 2 | Pending |
| UI-07 | Phase 2 | Pending |
| SIGN-02 | Phase 2 | Pending |
| SIGN-03 | Phase 2 | Pending |
| INFRA-04 | Phase 3 | Pending |
| INFRA-05 | Phase 3 | Pending |
| SPEECH-01 | Phase 3 | Pending |
| DICT-01 | Phase 3 | Pending |
| DICT-02 | Phase 3 | Pending |
| SPEECH-02 | Phase 4 | Pending |
| DICT-03 | Phase 4 | Pending |
| TTS-01 | Phase 5 | Pending |
| TTS-02 | Phase 5 | Pending |
| TTS-03 | Phase 5 | Pending |
| UI-05 | Phase 5 | Pending |
| DEFENSE-01 | Phase 5 | Pending |
| DEFENSE-02 | Phase 5 | Pending |
| DEFENSE-03 | Phase 5 | Pending |
| DEFENSE-04 | Phase 5 | Pending |
| DEFENSE-05 | Phase 5 | Pending |
| DEFENSE-06 | Phase 5 | Pending |
| DEFENSE-07 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 40 total
- Mapped to phases: 40 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-05-24*
*Last updated: 2026-05-24 — Traceability table populated by gsd-roadmapper.*
