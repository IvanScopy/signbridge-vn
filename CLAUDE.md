# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

<!-- GSD:project-start source:PROJECT.md -->
## Project

**SignBridge VN**

A bilingual web app that lets a deaf person and a hearing person hold a face-to-face conversation on one device. Top half is rotated 180° (Google Translate Conversation style): hearing person sees translated sign-to-speech output upside-up; bottom half shows live camera + Vietnamese-speech-to-sign-video output for the deaf person. Built as a bachelor's graduation thesis at UTC Hanoi — **the goal is to pass the defense**, not ship a product.

**Core Value:** **End-to-end demo works on defense day**: webcam → sign recognized (top-3 + audio); mic → Vietnamese transcribed → matching sign videos play. Everything else (polish, edge cases, extra vocabulary) is sacrificial.

### Constraints

- **Tech stack (FROZEN)**: React 18 + TS + Vite + Tailwind + shadcn/ui (frontend); FastAPI + Python 3.10+ (backend); SQLite + SQLAlchemy (no migrations); MediaPipe Holistic server-side; SPOTER inference only; `vinai/PhoWhisper-small`; `edge-tts` (`vi-VN-HoaiMyNeural` HARDCODED); Cloudflare R2 (already hosted) for video CDN. Subagents MUST NOT propose alternatives. (PROJECT_SPEC §3.3) — **Milestone 2 (`redesign-ui` branch) adds `react-router-dom` + `zustand` + `lucide-react` + `clsx`/`tailwind-merge`; see PROJECT_SPEC §3.0.**
- **Anti-patterns (BANNED)**: Docker, CI/CD, Redis/Celery, Kubernetes, test coverage tools, Nginx, ELK/Sentry, microservices, gRPC, Alembic migrations, additional AI models beyond SPOTER+PhoWhisper+EdgeTTS, ensemble "improvements" to SPOTER, TS strict mode. (PROJECT_SPEC §3.4) — *v1 also banned auth/login + mobile responsive; both are now IN-scope on the `redesign-ui` branch under Milestone 2 (PROJECT_SPEC §3.0). They remain banned on `master`.*
- **Build order (LOCKED)**: Phase 0 smoke test → Backend Flow A → Frontend Flow A → Dictionary (Flow B prep) → PhoWhisper (Flow B continued) → Frontend Flow B → TTS + polish → Defense prep. No reorder.
- **Quality bar**: "Works tonight" > "clean architecture". Reuse the 5-line shortcut over the complex API. Comments only for WHY, not WHAT.
- **Target browser**: Desktop Chrome only for v1. Milestone 2 (`redesign-ui`) adds responsive web (tablet + mobile breakpoints), still Chrome-first, no native app. (PROJECT_SPEC §3.0)
- **Defense day constraint**: user has practiced 3-5 demo signs 50+ times each on the same webcam used in defense. Demo vocabulary is anchored to those signs.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->
## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
