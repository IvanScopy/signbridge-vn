# SignBridge VN

Bachelor's thesis demo — Vietnamese Sign Language recognition and translation.
Web app enabling real-time communication between deaf and hearing users.

**Flow A:** Camera → sign recognized → Vietnamese text + audio
**Flow B:** Microphone → speech transcribed → sign videos played

---

## Prerequisites

- Python 3.10+
- Node.js 20+
- `ffmpeg` (system package): `sudo apt install ffmpeg`
- NVIDIA GPU with CUDA recommended (RTX 3050 4GB tested); CPU mode works but is slower.
- Internet connection for first run (downloads model caches ~1.2GB total)

---

## Install

```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

---

## Phase 0 Smoke Test (Run Before Anything)

```bash
python scripts/phase0_smoke.py
```

All 7 checks must print PASS. Fix any failures before proceeding.

---

## Import Sign Dictionary

```bash
python scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv
```

---

## Run

```bash
# Backend (from backend/ directory)
cd backend
uvicorn main:app --reload

# Frontend (from frontend/ directory)
cd frontend
npm run dev
```

Open http://localhost:5173

---

## Pre-warm Model Caches (Once, With Wifi)

Run this once before defense day while wifi is ON:

```bash
python scripts/warmup_caches.py
```

Downloads ~1GB (PhoWhisper-small) and caches MediaPipe model files.

---

## Pre-generate TTS Audio Cache (Once, With Wifi)

Run this once before defense day while wifi is ON:

```bash
python scripts/pregenerate_tts.py
```

Generates 400 mp3 files in `backend/static/tts_cache/` (~20MB). Takes ~80 seconds.
Verify: `ls backend/static/tts_cache/ | wc -l` should print 400.

---

## Offline Verification (Run Before Defense Day)

Turn off wifi, then:

```bash
# Terminal 1 — backend with offline flag
cd backend
HF_HUB_OFFLINE=1 uvicorn main:app --reload

# Terminal 2 — frontend
cd frontend
npm run dev
```

Open http://localhost:5173. Test both flows:
- Flow A: record a sign → predictions appear + audio plays (from cache)
- Flow B: record speech → transcription → sign videos play from R2 (R2 requires internet; focus on HF/MediaPipe/TTS being offline)

If anything fails, debug and re-run before defense.

---

## Defense Day Checklist

- [ ] **Wifi ON:** `python scripts/warmup_caches.py` — confirm OK output
- [ ] **Wifi ON:** `python scripts/pregenerate_tts.py` — confirm 400 files
- [ ] **Record backup videos:** 3-5 signs × 2 takes each in `defense_backup/`
- [ ] **Wifi OFF test:** `HF_HUB_OFFLINE=1 uvicorn main:app --reload` — both flows work
- [ ] **Practice:** 50+ repetitions of each demo sign on the SAME webcam as defense day
- [ ] **Backup trigger:** Test `Ctrl+Shift+U` (opens file picker for pre-recorded video)
- [ ] **Re-run smoke test:** `python scripts/phase0_smoke.py` — all 7 checks PASS
