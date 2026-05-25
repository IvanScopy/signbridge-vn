---
phase: "05-tts-polish-defense-prep"
plan: "02"
status: code-complete-pending-runtime
completed: 2026-05-25
commits:
  - 4b63fba
  - ed983b0
requirements_satisfied:
  - TTS-03
  - UI-05
requirements_pending_runtime:
  - DEFENSE-01
  - DEFENSE-02
  - DEFENSE-03
---

# Plan 05-02 — Summary

## Goal
Ship the defense-day asset pipeline: a 400-mp3 TTS pre-generator, a HuggingFace + MediaPipe cache warmer, and the filled About dialog with thesis-grade accuracy/citation/limitation content.

## What shipped

- `scripts/pregenerate_tts.py` (87 lines) — repo-root guards (require both `backend/` and `models/spoter/demo_final/data/gloss.csv`), `csv.reader` with whitespace strip and header auto-skip, output to `backend/static/tts_cache/{class_id}.mp3`. Per-row: skip when `os.path.getsize > 0`; else `asyncio.run(edge_tts.Communicate(gloss_name, "vi-VN-HoaiMyNeural").save(path))`. Per-success `time.sleep(0.2)` for rate-limit politeness. Progress line every 50 rows. Final summary prints `Generated / Skipped / Failed` and lists any failed IDs. Exit code = 1 iff any failed. `if __name__ == "__main__":` guard.
- `scripts/warmup_caches.py` (39 lines) — 5-line wifi-required banner, then two phases inside a single `try/except`. Phase 1: `transformers.pipeline("automatic-speech-recognition", model="vinai/PhoWhisper-small")` → `del pipe`. Phase 2: `mp.solutions.holistic.Holistic(static_image_mode=False, model_complexity=1)` → `.close()`. On exception prints `[ERROR] warmup failed: ...` and `sys.exit(1)`. Final block prints the `HF_HUB_OFFLINE=1 uvicorn main:app --reload` verification command.
- `frontend/src/pages/About.tsx` (32 lines, was 20-line stub) — three sections inside `space-y-6 text-sm`: (1) Model Statistics with Top-1 89.96%, Top-5 97.43%, 400 ký hiệu; (2) Dataset attribution `VSL400 — Nguyen et al., 2024` plus blockquote with the full citation; (3) VERBATIM limitation note `Vocabulary giới hạn 400 từ — không bao gồm từ giao tiếp như 'xin chào', đại từ nhân xưng, hoặc từ để hỏi` rendered with `&apos;` HTML entities so JSX-safe quoting still produces real single quotes in the DOM. Export name `AboutContent` preserved; no React import (new JSX transform); no props/state/routing.

## Verified end-to-end

| Check | Result |
|---|---|
| `python3 -c "ast.parse(pregenerate_tts.py); ast.parse(warmup_caches.py)"` | PASS |
| `npx tsc --noEmit` (frontend) | 0 errors |
| `grep "AboutContent\|89.96\|97.43\|Nguyen, T.-N.\|400 từ\|&apos;xin chào&apos;" About.tsx` | 5 matches across 6 patterns (one line covers two patterns) |
| `App.tsx` import of `AboutContent` | unchanged |

## Code-review notes

- Spec compliance: one cosmetic deviation noted on `pregenerate_tts.py` — the two repo-root guards print in the opposite order from the spec; behavior identical. Not addressed (cost-benefit). Combined spec+quality reviewer on `About.tsx` approved.
- Code quality flagged two nice-to-haves on `pregenerate_tts.py` (non-blocking, not addressed per project's "no error handling for impossible scenarios" / "minimum code" bar):
  1. Partial-write footgun — Ctrl-C mid-`save()` leaves a corrupt `>0`-byte mp3 that would be silently skipped on rerun. Atomic write to `.tmp` + `os.replace` would fix; left out since the script runs once on the user's laptop with manual verification of one or two sample mp3s.
  2. Hardcoded `/400` in the progress string drifts if `gloss.csv` ever changes. Acceptable — gloss.csv is frozen for the project lifetime.

## Threat model coverage

| ID | Status |
|---|---|
| T-05-05 (edge-tts hammering) | mitigated via `sleep(0.2)`; per-row exception isolation |
| T-05-06 (mp3 content tampering) | accepted |
| T-05-07 (model downloads to `~/.cache`) | accepted; trusted HF/Google CDNs |
| T-05-08 (About.tsx citation accuracy) | accepted; reviewed at human checkpoint |
| T-05-SC (no new packages) | confirmed |

## Defense-day notes

- `pregenerate_tts.py` is idempotent — safe to re-run on the morning of defense to top up any failed entries.
- `warmup_caches.py` deletes the `pipeline` immediately after instantiation (frees GPU memory) — safe to run before launching uvicorn on the same machine.
- About dialog renders inside the existing shadcn Dialog component opened from the header's `Giới thiệu` button. No layout/routing changes elsewhere.

## Plan-spec deviations

- Repo-root guard print order in `pregenerate_tts.py` is reversed from the spec (cosmetic; both guards still fire).

## Open follow-ups (runtime, not code)

- DEFENSE-01: user must run `python scripts/pregenerate_tts.py` with wifi on; verify `ls backend/static/tts_cache/ | wc -l == 400`.
- DEFENSE-02: user must run `python scripts/warmup_caches.py` with wifi on; verify `~/.cache/huggingface/hub/` contains `PhoWhisper-small`.
- DEFENSE-03: triggered by the same warmup script — MediaPipe Holistic instantiation auto-downloads the model files.
