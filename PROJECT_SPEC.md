# PROJECT_SPEC.md — SignBridge VN

> **THIS IS THE PROJECT CONSTITUTION. Every GSD subagent MUST read this file before starting any task. Do not deviate from constraints written here without explicit user approval.**

---

## 1. Project Identity

- **Name:** `signbridge-vn`
- **Type:** Bachelor's graduation thesis (đồ án tốt nghiệp đại học)
- **University:** University of Transport and Communications (UTC), Hanoi
- **Goal:** Pass the thesis defense. NOT a commercial product. NOT production-grade.
- **Vibe principle:** Make it work end-to-end > Make it pretty > Make it perfect.

## 2. What This System Does (in plain words)

A web app that lets a deaf person and a hearing person communicate face-to-face using one device.

**Flow A (Deaf → Hearing):** Camera captures sign language → AI recognizes the sign → Vietnamese text appears + Text-to-Speech plays audio.

**Flow B (Hearing → Deaf):** Microphone captures Vietnamese speech → Speech-to-Text → Vietnamese sentence appears as subtitle + video clip of the sign plays from a 4,000-word video dictionary.

UI: split screen, top half rotated 180° (Google Translate Conversation mode style).

---

## 3. HARD CONSTRAINTS (do NOT change these)

### 3.0 Milestone 2 Amendment — `redesign-ui` branch (added 2026-05-26, user-approved)

> **v1 is shipped and frozen on `master`** — it is the defense-day build and every constraint below still governs it. The **`redesign-ui` branch** runs under **Milestone 2 (UI redesign + real authentication)**, explicitly approved by the user. On that branch, the amendments in this §3.0 OVERRIDE the conflicting lines in §3.3, §3.4, and §9. GSD subagents working on `redesign-ui` must NOT reject these as scope creep (this supersedes the §8.4 refuse rule for the items listed here).

**Milestone 2 scope (redesign-ui only):**
- New design system (warm cream + navy + peach tokens, Bricolage Grotesque + DM Sans) per the `design/` folder.
- Multi-page app via `react-router-dom`; client state via `zustand`; icons via `lucide-react`; class helpers via `clsx`/`tailwind-merge`. These are ADDED to the frozen stack (§3.3), not replacing React/TS/Vite/Tailwind/shadcn.
- **Real authentication** (login/register): FastAPI backend with a `users` table (SQLAlchemy `create_all`, still NO Alembic), `passlib`/`bcrypt` password hashing, JWT or session auth. OVERRIDES the §3.4 and §9 ban on auth.
- Responsive layout (desktop + tablet + mobile breakpoints). OVERRIDES the §3.4/§9 desktop-only constraint. Mobile NATIVE app remains out of scope.
- **Hard rule preserved:** the core Translator demo (Flow A + Flow B) MUST keep working WITHOUT requiring login. Auth is an additive layer, never a gate on the demo path.
- Everything in §3.1, §3.2, and §4 (models, NLP boundary, dictionary, preprocessing) is UNCHANGED and still locked.

### 3.1 Pre-trained Model Already Exists — DO NOT RETRAIN

A trained SPOTER model checkpoint will be placed at `models/spoter/` by the user. The subagent's job is to **load it and run inference**, NOT to retrain, fine-tune, or "improve" it.

**Pre-trained model facts (for context only, not for re-implementation):**
- Architecture: SPOTER (Sign Pose-based Transformer), trained on VSL400 dataset (Nguyen et al., 2024)
- Output classes: 400 Vietnamese sign glosses
- Test accuracy: Top-1 89.96%, Top-5 97.43%
- Input format: Pose keypoints `T × 54 × 2` (T frames, 54 joints from MediaPipe Holistic, 2D coordinates)
- Pre-processing pipeline already exists in the checkpoint directory — REUSE IT, do not rewrite.

### 3.2 NLP Translation Module — NOT IN SCOPE

A separate NLP module (gloss-to-text translation, neural sequence translation) will be implemented **independently by the user, outside this codebase**. Subagents:
- **MUST NOT** add neural translation models, sequence-to-sequence models, or transformer-based text generators for gloss translation.
- **MUST NOT** add any model fine-tuning step beyond what already exists in `models/spoter/`.
- For Flow A (gloss → Vietnamese sentence), use **rule-based assembly only**: capitalize first word, join with spaces, add period. Treat it as a placeholder. The user will swap in their NLP module later.
- For Flow B (Vietnamese sentence → gloss sequence), use **simple tokenization + dictionary lookup**: split sentence into words, look up each word in the 4k video dictionary, play matched videos in sequence. If no match, fallback to subtitle text only.

This is a non-negotiable boundary.

### 3.3 Frozen Tech Stack

The user has decided this stack after extensive analysis. **Do NOT propose alternatives:**

| Layer | Tech | Notes |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui | No CSS frameworks beyond Tailwind. v1: no state library beyond `useState` / `useReducer`. **Milestone 2 (redesign-ui) adds `react-router-dom`, `zustand`, `lucide-react`, `clsx`/`tailwind-merge` — see §3.0.** |
| Backend | FastAPI + Python 3.10+ | Async endpoints where natural. |
| Database | SQLite via SQLAlchemy ORM | One `.db` file. No migration framework. |
| Pose extraction | MediaPipe Holistic, **server-side** (Python) | Same library used during SPOTER training. NEVER use MediaPipe JS. |
| Sign recognition | SPOTER (pre-loaded checkpoint) | Inference only. |
| Speech-to-Text | `vinai/PhoWhisper-small` from HuggingFace | 244M params. Load via `transformers.pipeline`. CPU or GPU both fine. |
| Text-to-Speech | `edge-tts` Python library (Microsoft Edge TTS) | Voice: `vi-VN-HoaiMyNeural` (female) or `vi-VN-NamMinhNeural` (male). |
| Video CDN | Cloudflare R2 (public bucket, already hosted) | URL pattern: `https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/{videoKey}` |

### 3.4 Anti-Patterns — DO NOT DO

- ❌ Docker, docker-compose
- ❌ CI/CD, GitHub Actions
- ❌ Authentication, login, JWT, OAuth, user accounts — **v1 only. Milestone 2 (redesign-ui) adds real backend auth; see §3.0.**
- ❌ Redis, Celery, message queues, background workers
- ❌ Kubernetes, deployment configs
- ❌ Test coverage tools (basic happy-path test scripts OK if requested, full test suites NOT)
- ❌ Nginx, reverse proxy configs
- ❌ Production logging stacks (ELK, Sentry) — `print()` and Python `logging` module are fine
- ❌ Microservices, gRPC, message brokers
- ❌ ORM migrations (Alembic) — recreate `.db` from scratch is fine for this scope
- ❌ Adding more AI models beyond SPOTER + PhoWhisper + Edge TTS
- ❌ "Improving" SPOTER inference with ensemble, multi-view, etc. — checkpoint is FINAL
- ❌ Adding TypeScript strict mode complexity — use TS loosely, allow `any` if it speeds things up
- ❌ Mobile responsive design — desktop Chrome is the only target — **v1 only. Milestone 2 (redesign-ui) adds responsive web (not native); see §3.0.**

### 3.5 Skill Level & Code Quality Bar

The user is **NOT a strong coder** and is vibe-coding the entire app in one ~17-hour session (midnight to 5pm next day).

- Generate code the user can **read and understand**, not "elegant" code.
- Prefer **explicit over clever**. No metaclasses, no decorators-of-decorators, no functional pyrotechnics.
- One file per concern is fine. Don't split into 12 layers if 3 will do.
- Comment **WHY**, not WHAT.
- When a choice exists between "clean architecture" and "works tonight" — choose works tonight.
- If a library has both a complex API and a 5-line shortcut, use the shortcut.

---

## 4. Available Resources (user will place these in workspace)

### 4.1 SPOTER pretrained model

Folder: `models/spoter/demo_final/` (root contains docs; model files are in `model/` subfolder).

Actual structure:
```
models/spoter/demo_final/
├── REPORT.md, METRICS.json, README.md       ← docs at root
├── charts/                                   ← training charts
├── data/
│   ├── gloss.csv                             ← 400 class ID → gloss name mapping
│   └── training_history.json
├── eval_results/
└── model/                                    ← MODEL FILES HERE
    ├── model.safetensors                     # 25MB trained weights
    ├── config.json
    ├── configuration.py                      # SPOTERConfig (uses `from .configuration` relative import)
    ├── modelling.py                          # SPOTERForGraphClassification
    ├── preprocessor_config.json
    ├── training_args.bin
    └── train.yaml
```

**How to load (CANNOT use `from_pretrained` directly with the demo_final/ path — files are nested in `model/` AND modelling.py has relative import). Two options:**

**Option A (recommended): copy the 4 files into the backend package**

Copy `modelling.py`, `configuration.py`, `model.safetensors`, `config.json` from `models/spoter/demo_final/model/` into `backend/services/spoter_pkg/`. Add empty `__init__.py`. Then:

```python
from backend.services.spoter_pkg.modelling import SPOTERForGraphClassification
from backend.services.spoter_pkg.configuration import SPOTERConfig

model = SPOTERForGraphClassification.from_pretrained("backend/services/spoter_pkg")
model.eval()
```

**Option B (uglier but no file copy): sys.path injection**

```python
import sys
sys.path.insert(0, "models/spoter/demo_final")  # so `model/` is a package
from model.modelling import SPOTERForGraphClassification
from model.configuration import SPOTERConfig

model = SPOTERForGraphClassification.from_pretrained("models/spoter/demo_final/model")
model.eval()
```

**Preprocessing pipeline is NOT in the checkpoint folder.** See Section 4.4 below.

### 4.2 Sign Dictionary (~4,362 entries)

File: `data/dictionary/vsl-4362.csv`

**Exact CSV schema (DO NOT GUESS — use these column names verbatim):**

| Column | Type | Example |
|---|---|---|
| `slug` | string (unique key, kebab-case + region suffix) | `dia-chi-n`, `tinh` |
| `vietnameseText` | string (the gloss in Vietnamese) | `địa chỉ` |
| `category` | string | `Từ vựng thông dụng` |
| `keywords` | string (comma-separated, includes regional notes) | `địa chỉ, địa chỉ (miền Nam), mien n` |
| `videoKey` | string (filename on R2) | `D0001N.mp4` |
| `videoUrl` | string (full R2 URL) | `https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/D0001N.mp4` |
| `thumbnailKey` | string (often empty) | `` |
| `thumbnailUrl` | string (often empty) | `` |
| `status` | string | `PUBLISHED` |

**Region encoding in `videoKey` suffix:**
- `B` = miền Bắc (Northern dialect): `D0001B.mp4`
- `T` = miền Trung (Central dialect): `D0001T.mp4`
- `N` = miền Nam (Southern dialect): `D0001N.mp4`
- No suffix = standard/no regional variant: `D0002.mp4`

Multiple rows can share the same `vietnameseText` (one per region). The `slug` is unique; `vietnameseText` is not.

### 4.3 Parallel Corpus (Vie ↔ VSL gloss) — DO NOT USE in this codebase

Files: `Vie10k.txt`, `VSL10k.txt`, `Vie10k_phantich.txt`, `VSL10k_phantich.txt`

These exist on the user's machine but are reserved for the user's separate NLP module (see Section 3.2). **Subagents must not load or reference these files.**

### 4.4 SPOTER preprocessing pipeline — NOT in checkpoint, must be reconstructed

PROJECT_SPEC.md previously claimed the preprocessing pipeline existed in the checkpoint directory. **This was incorrect.** The checkpoint only contains model class definitions + weights. Preprocessing code lives in the original training repo (`VietnameseSignLanguageRecognition`), not here.

Per `REPORT.md` Section 5 of the checkpoint, the pipeline is:

1. **Pose extraction**: `pose-format` library + MediaPipe Holistic → raw output shape `(T, 1, 576, 3)` = 33 pose + 468 face + 21 left hand + 21 right hand + 33 pose_world.
2. **Joint selection (`SPOTERJointSelect`)**: pick **12 body + 21 left hand + 21 right hand = 54 keypoints** using the WLASL graph spec (`config.json` has `"graph": "wlasl"`).
3. **Body normalize (`SingleBodyDictNormalize`)**: scale by body bounding box.
4. **Hand normalize (`SingleHandDictNormalize`)**: each hand normalized separately, anchored at the wrist keypoint.
5. **Shift -0.5**: final tensor range becomes `[-0.5, 0.5]`.
6. **Output tensor**: shape `(T, 54, 2)` where T is variable frame count (training default `num_frames=70`).

**Implementation requirement**: install `pose-format` (`pip install pose-format`) and replicate steps 1-5 in `backend/services/pose_service.py`. If `pose-format`'s built-in transforms don't expose the exact WLASL joint indices cleanly, read the SPOTER reference repo (`https://github.com/matyasbohacek/spoter`) for the 12-body-point selection.

**Phase 0 acceptance test**: process a known dictionary video (e.g., `Cảm ơn` from R2) → run through SPOTER → top-5 should contain `Cảm ơn` (id 86) or a close semantic neighbor with confidence > 0.05 (much better than uniform 1/400 = 0.0025).

### 4.5 Pre-flight dependencies (NOT in PROJECT_SPEC.md before — required for demo)

**System packages (apt):**
- `ffmpeg` — REQUIRED for webm video decode. Backend uses `imageio[ffmpeg]` or `av` (PyAV), NOT `cv2.VideoCapture` (vp9 decoder often missing).

**Python pins (in `backend/requirements.txt`):**
- `mediapipe==0.10.14` — Google deprecated `mediapipe.solutions.holistic` in late 2024. Pin to last stable release that keeps the legacy API. Fallback ladder if 0.10.14 fails: 0.10.18 → 0.10.9.
- `pose-format` — for SPOTER preprocessing (see Section 4.4).
- `torch==2.11.0+cu130` (current) ideal. **Fallback** if SPOTER modelling.py incompatible: `torch==2.4.1+cu124` (driver 595.71.05 supports CUDA 12.4 back-compat).
- `transformers>=4.41.2` (config.json was saved with 4.41.2; newer should be compatible).
- `imageio[ffmpeg]` or `av` for webm decode.

**Pre-warm caches (before defense day, with wifi):**
- HuggingFace model cache: run PhoWhisper-small once to populate `~/.cache/huggingface/hub/` (~1GB).
- MediaPipe Holistic model files: auto-downloaded on first `holistic.Holistic()` instantiation. Run once with wifi.
- **TTS audio cache**: pre-generate `vi-VN-HoaiMyNeural` mp3 for all 400 gloss classes in `backend/static/tts_cache/{class_id}.mp3` (~20MB total). Use `scripts/pregenerate_tts.py`. Backend logic: try edge-tts live; on exception, fall back to cached mp3.

**Backup assets for defense:**
- Pre-recorded sign videos (3-5 demo signs × 2 takes each) in `defense_backup/` — used if camera permission fails in defense room.
- Add a hidden "Upload video" debug button that submits a pre-recorded file to `/api/sign-to-text` instead of using live camera.

**Offline verification before defense:**
```bash
# Turn off wifi, then:
HF_HUB_OFFLINE=1 uvicorn main:app --reload
# Open frontend → run both flows → confirm everything works without internet
```

If anything fails offline, fix BEFORE defense. The defense room may not have wifi.

---

## 5. Required Features for v1 (Definition of Done)

### 5.1 Frontend

A single-page React app with two halves:

**Top half (rotated 180° using `transform: rotate(180deg)`):**
- "Người nghe nói" label
- Large text display area for translated sign-language output
- Top-3 predictions with confidence scores
- Button: "🎤 Tôi nói" (start mic recording)
- Subtitle area showing transcribed speech

**Bottom half (normal orientation):**
- "Người khiếm thính" label
- Camera preview (`<video>` with `getUserMedia`)
- Recording status indicator
- Button: "✋ Bắt đầu ký hiệu" / "Kết thúc ký hiệu" (toggle)
- Video player area for sign-language videos from dictionary
- Subtitle showing the Vietnamese sentence the hearing person said

**Additional UI:**
- Header with project name + link to "About" page
- "About" page showing: model accuracy stats (top-1 89.96%, top-5 97.43%), supported sign count (400), dataset attribution (Nguyen et al., 2024 — VSL400), explicit limitation note ("Vocabulary giới hạn 400 từ — không bao gồm từ giao tiếp như 'xin chào', đại từ nhân xưng, hoặc từ để hỏi").

UI style: clean, minimal, large readable fonts. Use shadcn/ui Button, Card, Tabs, Dialog. NO custom animations beyond what shadcn provides.

**CUT from earlier draft (NOT in v1):** Debug panel was removed to save 1-2h. Latency observable via Chrome DevTools Network tab during demo if panel asks.

### 5.2 Backend Endpoints (post-scope-cut)

```
GET  /api/health                 → {"status": "ok"}
GET  /docs                       → Swagger UI (auto)

POST /api/sign-to-text           → Body: video blob (webm, codec vp8+opus)
                                   Process: MediaPipe Holistic → SPOTER → top-K
                                   Response: { gloss: str, top_k: [(gloss, conf)], latency_ms: int }

POST /api/speech-to-text         → Body: audio blob (webm/opus or wav)
                                   Process: PhoWhisper-small transcribe
                                   Response: { text: str, latency_ms: int }

POST /api/tts                    → Body: { text: str }
                                   Process: Edge TTS (vi-VN-HoaiMyNeural, HARDCODED) → mp3
                                            Fall back to cached mp3 if edge-tts fails.
                                   Response: audio/mpeg stream

POST /api/text-to-signs          → Body: { text: str }
                                   Process: tokenize → dictionary lookup (region hardcoded to "B")
                                   Response: { tokens: [{ word: str, videoUrl: str|null }], unmatched: [str] }

GET  /api/dictionary/{slug}      → Response: single dictionary entry
```

**CUT from earlier draft (NOT in v1):**
- `GET /api/dictionary?q=&region=&limit=` (search by query) — no demo use case.
- `POST /api/conversation` and `GET /api/conversation` — conversation history table removed entirely.
- `voice` parameter on `/api/tts` — single hardcoded voice only.
- `region` parameter on `/api/text-to-signs` — hardcode "B" for Northern dialect.

### 5.3 Pipeline Behavior

**Flow A (Sign → Speech) — Single sign per click for v1:**
1. User clicks "Bắt đầu ký hiệu" → frontend records video from camera (target 30 FPS, target 1-3 seconds duration, MIME `video/webm;codecs=vp8,opus`).
2. User clicks "Kết thúc" → frontend sends video blob to `/api/sign-to-text`.
3. Backend: save blob temporarily → MediaPipe Holistic extracts pose sequence → joint select 54 keypoints + normalize per Section 4.4 → SPOTER predicts → returns top-K.
4. Frontend displays top-3 predictions + confidence. Frontend calls `/api/tts` with the top-1 gloss as text.
5. Backend streams audio back (live edge-tts OR fallback cached mp3). Frontend plays it.

For v1: **one sign per recording**. Do not implement sentence-level recording or auto-segmentation. The user will press the button between every sign.

**Flow B (Speech → Sign):**
1. User clicks "🎤 Tôi nói" → frontend records audio.
2. User clicks again → sends audio blob to `/api/speech-to-text`.
3. Backend returns transcribed Vietnamese text.
4. Frontend displays text as subtitle in the deaf half. Frontend calls `/api/text-to-signs`.
5. Backend tokenizes the sentence (simple word split, normalize lowercase, strip punctuation) → looks up each token in `vietnameseText` column of dictionary (region hardcoded "B") → returns list of `(word, videoUrl)` pairs. If word not in dictionary, return `videoUrl: null` and add to `unmatched`.
6. Frontend plays the matched videos sequentially in the video player area, showing the current word as subtitle. Skips unmatched words with a tiny "(không có ký hiệu)" tag.

**CUT from earlier draft**: conversation logging steps (`POST /api/conversation`) removed from both flows.

### 5.4 Database Schema

```sql
CREATE TABLE signs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug VARCHAR(100) UNIQUE NOT NULL,
    vietnamese_text VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    keywords TEXT,
    video_key VARCHAR(50),
    video_url TEXT,
    region CHAR(1),               -- 'B', 'T', 'N', or NULL (kept for data fidelity, even though API hardcodes "B")
    status VARCHAR(20)
);
CREATE INDEX idx_signs_vn_text ON signs(vietnamese_text);
CREATE INDEX idx_signs_region ON signs(region);
```

**CUT from earlier draft**: `conversations` table removed entirely. No conversation logging in v1.

### 5.5 Dictionary Import

Provide a one-shot script: `python scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv`

The script:
1. Reads CSV with `pandas` or stdlib `csv` module
2. Parses region from `videoKey` suffix (last char before `.mp4`: B/T/N or none)
3. Inserts all rows into `signs` table (upsert by `slug`)
4. Prints summary: total rows, count per region, count of unique `vietnameseText`

---

## 6. Project Folder Structure (target)

```
signbridge-vn/
├── PROJECT_SPEC.md              ← THIS FILE (constitution)
├── README.md                    ← short setup instructions
├── .gitignore
├── backend/
│   ├── main.py                  ← FastAPI app entry
│   ├── api/
│   │   ├── __init__.py
│   │   ├── sign.py              ← /api/sign-to-text
│   │   ├── speech.py            ← /api/speech-to-text
│   │   ├── tts.py               ← /api/tts (with cache fallback)
│   │   └── dictionary.py        ← /api/text-to-signs, /api/dictionary/{slug}
│   ├── services/
│   │   ├── spoter_pkg/          ← COPY modelling.py + configuration.py + model.safetensors + config.json here
│   │   │   ├── __init__.py
│   │   │   ├── modelling.py
│   │   │   ├── configuration.py
│   │   │   ├── model.safetensors
│   │   │   └── config.json
│   │   ├── spoter_service.py    ← loads SPOTER from spoter_pkg, runs inference
│   │   ├── pose_service.py      ← MediaPipe Holistic + pose-format preprocessing (Section 4.4)
│   │   ├── whisper_service.py   ← PhoWhisper-small fp16 wrapper, lazy-loaded
│   │   └── tts_service.py       ← edge-tts wrapper with cache fallback
│   ├── static/
│   │   └── tts_cache/           ← pre-generated mp3 for 400 gloss IDs (~20MB)
│   ├── db/
│   │   ├── database.py          ← SQLAlchemy engine + session
│   │   └── models.py            ← Sign table only (conversations cut)
│   ├── requirements.txt
│   └── signbridge.db            ← SQLite file (created at runtime)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── DeafHalf.tsx
│   │   │   ├── HearingHalf.tsx
│   │   │   ├── CameraRecorder.tsx
│   │   │   ├── AudioRecorder.tsx
│   │   │   └── SignVideoPlayer.tsx
│   │   ├── pages/
│   │   │   └── About.tsx
│   │   ├── lib/
│   │   │   ├── api.ts           ← fetch wrappers
│   │   │   └── utils.ts
│   │   └── styles/
│   │       └── globals.css
│   └── public/
├── scripts/
│   ├── phase0_smoke.py          ← Phase 0 smoke test (Section 11)
│   ├── import_dictionary.py     ← CSV → SQLite
│   └── pregenerate_tts.py       ← Pre-generate 400 mp3 to backend/static/tts_cache/
├── defense_backup/              ← pre-recorded backup demo videos
├── data/
│   └── dictionary/
│       └── vsl-4362.csv         ← user places this file (vsl-4000.csv is a duplicate — delete)
├── models/
│   └── spoter/
│       └── demo_final/          ← user places this folder
└── scripts/
    └── import_dictionary.py
```

---

## 7. Environment

- **OS:** Ubuntu 24.04 (user is on dual-boot Linux for this session)
- **Python:** 3.10+ (system Python or venv)
- **Node.js:** 20+ (for Vite)
- **GPU:** NVIDIA RTX 3050 4GB (CUDA available)
- **No Docker.** Run backend with `uvicorn main:app --reload`. Run frontend with `npm run dev`.

---

## 8. Subagent Operating Rules

When a GSD subagent is spawned for a task:

1. **Read this entire file** (PROJECT_SPEC.md) before doing anything.
2. **Confirm the task scope** by quoting the relevant section number from this spec.
3. **Reuse existing code** in the project workspace. Do not duplicate utilities.
4. **Reject scope creep**. If the task description hints at something outside scope (e.g., "let's also add user accounts"), refuse and reference Section 3.4.
5. **Ask before introducing a new dependency** that is not already in `requirements.txt` or `package.json`. Stick to known good libraries.
6. **Atomic completion**: each subagent task ends with code that runs. No half-written modules left behind.

---

## 9. Out of Scope for v1 (planned for later, NOT now)

The following appear elsewhere in the user's thesis proposal but are explicitly excluded from this codebase:

- Gloss-to-text neural translation (user handles separately)
- Text-to-gloss neural translation (user handles separately)
- 3D Avatar / Unity / C# rendering
- Video calling
- VSL learning module with auto-grading
- Mobile native app
- SOS emergency feature
- User authentication — **moved IN-scope for Milestone 2 (redesign-ui); see §3.0**
- Multi-platform builds beyond desktop Chrome — responsive web IS in Milestone 2; native builds remain out (see §3.0)

If a feature on this list is mentioned in a task, the subagent must refuse and reference this section.

---

## 10. Success Criteria for v1 (when GSD verifies completion)

**Phase 0 gates (must PASS before app code):**
- [ ] SPOTER loads from `backend/services/spoter_pkg/` and runs forward on synthetic `(1, 30, 54, 2)` tensor — logits shape `(1, 400)` or `(400,)`, no errors.
- [ ] `mediapipe.solutions.holistic.Holistic()` instantiates on `mediapipe==0.10.14`.
- [ ] `pose-format` installs and exposes WLASL graph / joint selection.
- [ ] End-to-end Phase 0 test: known dictionary video (e.g., `Cảm ơn`) → MediaPipe → 54-keypoint normalize → SPOTER → top-5 contains target gloss with confidence > 0.05.
- [ ] PhoWhisper-small fp16 loads on RTX 3050 4GB without OOM and transcribes a 5s Vietnamese clip.
- [ ] `edge-tts` produces playable mp3 for "Xin chào".
- [ ] `ffmpeg -version` returns OK (system package installed).

**App-level criteria:**
- [ ] Backend starts with `uvicorn main:app --reload` on port 8000, no errors.
- [ ] `/api/health` returns OK.
- [ ] `/docs` Swagger UI shows: sign-to-text, speech-to-text, tts, text-to-signs, dictionary/{slug}.
- [ ] Frontend starts with `npm run dev` on port 5173, no errors.
- [ ] Frontend connects to backend (CORS configured for `localhost:5173`).
- [ ] User can grant camera permission and see live preview.
- [ ] Record 2-second sign → top-3 predictions + confidence visible within ~3 seconds.
- [ ] TTS plays Vietnamese audio (live edge-tts or cached mp3 fallback).
- [ ] Record 3-second Vietnamese speech → PhoWhisper transcription visible.
- [ ] Transcribed sentence triggers dictionary lookup → matched words play as sequential videos from R2.
- [ ] Unmatched words show as text with "(không có ký hiệu)" annotation.
- [ ] About page lists model accuracy (89.96% top-1) + supported sign count (400) + Nguyen et al. 2024 citation + explicit vocabulary limitation.

**Defense-readiness criteria (separate gate, before defense day):**
- [ ] TTS cache populated for all 400 gloss IDs in `backend/static/tts_cache/`.
- [ ] HuggingFace cache populated with `vinai/PhoWhisper-small`.
- [ ] MediaPipe Holistic model files cached locally.
- [ ] 3-5 backup demo videos recorded in `defense_backup/`.
- [ ] Hidden "Upload video" button works as camera-fail fallback.
- [ ] Full app runs with wifi OFF (`HF_HUB_OFFLINE=1`).
- [ ] User has practiced 3-5 chosen demo signs 50+ times each on the SAME webcam that will be used in defense.

When all gates are met, v1 is done. Stop adding features.

---

## 11. Phase 0 Smoke Test (BEFORE writing any app code)

Run all checks in a notebook or `scripts/phase0_smoke.py`. Do NOT proceed to Phase 1 (backend build) until every check PASSES.

```python
# Check 1: SPOTER loads
import sys
sys.path.insert(0, "models/spoter/demo_final")
from model.modelling import SPOTERForGraphClassification
import torch
model = SPOTERForGraphClassification.from_pretrained("models/spoter/demo_final/model")
model.eval()
x = torch.randn(1, 30, 54, 2)
with torch.no_grad():
    out = model(x)
print("logits shape:", out.logits.shape)
# EXPECT: torch.Size([1, 400]) or torch.Size([400])
# ON FAIL: downgrade torch — pip install torch==2.4.1 --index-url https://download.pytorch.org/whl/cu124

# Check 2: MediaPipe Holistic legacy API
from mediapipe.solutions import holistic
h = holistic.Holistic(static_image_mode=False, model_complexity=1)
# ON FAIL: pin mediapipe==0.10.14, fallback ladder 0.10.18 → 0.10.9

# Check 3: pose-format library
import pose_format
# Look up WLASL graph in pose-format; if not available, read SPOTER ref code
# https://github.com/matyasbohacek/spoter for joint indices

# Check 4: End-to-end on real video
# Download a known dictionary video (e.g., Cảm ơn from R2)
# Extract pose with MediaPipe Holistic per frame
# Select 12 body + 21 left hand + 21 right hand = 54 joints (WLASL spec)
# Normalize per body bbox, per-hand wrist anchor, shift -0.5
# Forward through SPOTER, inspect top-5
# EXPECT: target gloss appears in top-5 with confidence > 0.05

# Check 5: PhoWhisper load + transcribe
from transformers import pipeline
pipe = pipeline("automatic-speech-recognition",
                model="vinai/PhoWhisper-small",
                torch_dtype=torch.float16, device=0)
result = pipe("sample_vietnamese.wav")
# EXPECT: sensible Vietnamese transcription, no OOM
# ON FAIL: try PhoWhisper-tiny or CPU mode

# Check 6: edge-tts
import edge_tts, asyncio
async def gen():
    comm = edge_tts.Communicate("Xin chào", "vi-VN-HoaiMyNeural")
    await comm.save("test.mp3")
asyncio.run(gen())
# EXPECT: playable mp3 produced

# Check 7: ffmpeg
import subprocess
subprocess.run(["ffmpeg", "-version"], check=True)
```

**If ANY check fails, debug and re-run before moving to Phase 1.** Phase 0 is the single highest-leverage time investment in this project — catching incompatibility at hour 3 vs hour 20 is the difference between passing and failing defense.

---

*End of PROJECT_SPEC.md. Subagents: re-read Section 3 (constraints) and Section 4.4 (preprocessing) if uncertain.*