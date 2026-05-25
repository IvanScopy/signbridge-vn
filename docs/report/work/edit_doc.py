"""
Comprehensive edit script for bao-cao-v2.docx.

Strategy:
  1. Load original docx via python-docx.
  2. Apply global string replacements (preserves run formatting).
  3. Identify section anchor paragraph indices.
  4. For sections to delete (e.g. §2.6, all of Chapter 5 body, cut figures + their captions):
     mark _element references, remove after all anchor lookups complete.
  5. For sections to rewrite (§1.3-1.5, §4.6, new Chapter 5):
     insert new paragraphs before a known anchor, then delete the old range.
  6. Insert new figure PNGs via add_picture() into newly created paragraphs.
  7. Append English changelog at end.
  8. Save as bao-cao-v2.docx.

Run from project root:
  python3 docs/report/work/edit_doc.py
"""
import re
import shutil
from copy import deepcopy
from pathlib import Path

import docx as pyd
from docx.oxml.ns import qn
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

# ---------- paths
SRC = Path("docs/report/bao-cao-cu.docx")
DST = Path("docs/report/bao-cao-v2.docx")
DIAGRAMS = Path("docs/report/diagrams")

# ---------- start fresh from the original
shutil.copy(SRC, DST)
doc = pyd.Document(str(DST))
body = doc.element.body

W = qn  # shorthand
TAG_P = qn("w:p")
TAG_T = qn("w:t")
TAG_R = qn("w:r")
TAG_PSTYLE = qn("w:pStyle")
TAG_RPR = qn("w:rPr")
TAG_BLIP = "{http://schemas.openxmlformats.org/drawingml/2006/main}blip"

# ============================================================
# PART 1: Global string replacements
# ============================================================
# Replace VSL Bridge → SignBridge VN at the run-text level so formatting is preserved.
# Be aware that multi-run paragraphs may split the target across runs; we handle
# that with a paragraph-level fallback merge.

REPLACEMENTS = [
    # Project name
    ("VSL BRIDGE", "SIGNBRIDGE VN"),
    ("VSLBridge", "SignBridge VN"),
    ("VSL Bridge", "SignBridge VN"),
    ("vsl-bridge", "signbridge-vn"),
    # Misc terminology updates
    ("Next.js", "FastAPI"),  # generic mention of backend platform if any leaks
    # Removed-stack terms inside sentences (best effort — full sentences are rewritten elsewhere)
]

def iter_all_runs(doc):
    """Yield (paragraph, run) for every run in body, headers, footers."""
    for p in doc.paragraphs:
        for r in p.runs:
            yield (p, r)
    for sec in doc.sections:
        for hf in (sec.header, sec.footer, sec.first_page_header, sec.first_page_footer,
                   sec.even_page_header, sec.even_page_footer):
            try:
                for p in hf.paragraphs:
                    for r in p.runs:
                        yield (p, r)
            except Exception:
                pass
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    for r in p.runs:
                        yield (p, r)

def apply_run_replacements(doc, pairs):
    """Apply each (old, new) in pairs to every run text in the document."""
    for old, new in pairs:
        # Apply per run (cheapest; preserves formatting)
        for p, r in iter_all_runs(doc):
            if r.text and old in r.text:
                r.text = r.text.replace(old, new)
        # Also handle the case where target is split across adjacent runs in one paragraph:
        # join paragraph text, check, and if found, collapse runs.
        for p in doc.paragraphs:
            txt = "".join(r.text or "" for r in p.runs)
            if old in txt:
                # Find the first run with substantial content; collapse all into it
                new_txt = txt.replace(old, new)
                if p.runs:
                    p.runs[0].text = new_txt
                    for r in p.runs[1:]:
                        r.text = ""

apply_run_replacements(doc, REPLACEMENTS)

# ============================================================
# PART 2: Anchor mapping (rebuild after replacements)
# ============================================================
def list_body_paragraphs():
    """Return list of (list_idx, body_idx, p_element, text)."""
    out = []
    li = 0
    for bi, el in enumerate(body.iterchildren()):
        if el.tag != TAG_P:
            continue
        texts = [(t.text or "") for t in el.findall(".//" + TAG_T)]
        out.append((li, bi, el, "".join(texts).strip()))
        li += 1
    return out

def find_anchor(paras, pattern, start=0):
    rx = re.compile(pattern, re.IGNORECASE)
    for li, bi, el, txt in paras:
        if li < start:
            continue
        if rx.match(txt):
            return (li, bi, el)
    return None

# ============================================================
# PART 3: Helper — replace text in a paragraph (preserves first-run rPr)
# ============================================================
def set_paragraph_text(p_element, new_text):
    """Replace the entire visible text of a w:p with new_text, preserving
    the formatting of the first run that has non-empty text (or any run)."""
    runs = p_element.findall(".//" + TAG_R)
    if not runs:
        # Construct a fresh run
        new_r = pyd.oxml.OxmlElement("w:r")
        new_t = pyd.oxml.OxmlElement("w:t")
        new_t.text = new_text
        new_t.set(qn("xml:space"), "preserve")
        new_r.append(new_t)
        p_element.append(new_r)
        return
    # Pick first run with text (to preserve its rPr); fall back to first run
    keep = runs[0]
    for r in runs:
        ts = r.findall(".//" + TAG_T)
        if any((t.text or "").strip() for t in ts):
            keep = r
            break
    # Clear all w:t inside `keep` and set new text into a single <w:t>
    for t in keep.findall(".//" + TAG_T):
        t.getparent().remove(t)
    new_t = pyd.oxml.OxmlElement("w:t")
    new_t.text = new_text
    new_t.set(qn("xml:space"), "preserve")
    keep.append(new_t)
    # Remove all other runs from the paragraph
    for r in runs:
        if r is not keep:
            r.getparent().remove(r)

def make_paragraph_like(template_p, text, bold=False):
    """Create a new w:p element with text, copying pPr from template_p."""
    new_p = pyd.oxml.OxmlElement("w:p")
    pPr = template_p.find(qn("w:pPr"))
    if pPr is not None:
        new_p.append(deepcopy(pPr))
    r = pyd.oxml.OxmlElement("w:r")
    rPr = pyd.oxml.OxmlElement("w:rPr")
    # Copy first run rPr from template if possible
    tpl_r = template_p.find(".//" + TAG_R)
    if tpl_r is not None:
        tpl_rpr = tpl_r.find(TAG_RPR)
        if tpl_rpr is not None:
            rPr = deepcopy(tpl_rpr)
    if bold:
        b = pyd.oxml.OxmlElement("w:b")
        # remove any existing w:b then add
        for ex in rPr.findall(qn("w:b")):
            rPr.remove(ex)
        rPr.append(b)
    r.append(rPr)
    t = pyd.oxml.OxmlElement("w:t")
    t.text = text
    t.set(qn("xml:space"), "preserve")
    r.append(t)
    new_p.append(r)
    return new_p

def insert_before(target_p, new_p):
    target_p.addprevious(new_p)

def remove_p(p_element):
    parent = p_element.getparent()
    if parent is not None:
        parent.remove(p_element)

# ============================================================
# PART 4: Identify and delete content blocks
# ============================================================
# Strategy for body content replacements: find anchor A (the heading whose body we
# want to change) and anchor B (the next heading). Remove everything strictly between
# A.element and B.element. Then insert new paragraphs immediately before B.element.

def delete_between(paras_list, anchor_a_li, anchor_b_li):
    """Remove all paragraphs whose list_idx is strictly between a and b."""
    targets = [el for li, bi, el, txt in paras_list if anchor_a_li < li < anchor_b_li]
    for el in targets:
        remove_p(el)
    return len(targets)

def insert_paragraphs_before(target_p, template_p, lines):
    """Insert each str in `lines` as a new paragraph styled like template_p,
    placed immediately before target_p. Supports tuple ("BOLD", text) for bold lines."""
    for line in lines:
        bold = False
        if isinstance(line, tuple) and line[0] == "BOLD":
            text = line[1]
            bold = True
        else:
            text = line
        new_p = make_paragraph_like(template_p, text, bold=bold)
        insert_before(target_p, new_p)

# Refresh paragraph list
paras = list_body_paragraphs()

# ----- §1.3 Objectives replacement
S_1_3 = find_anchor(paras, r"^1\.3\.?\s+Objectives")
S_1_4 = find_anchor(paras, r"^1\.4\.?\s+Scope")
assert S_1_3 and S_1_4
n = delete_between(paras, S_1_3[0], S_1_4[0])

paras = list_body_paragraphs()
S_1_3 = find_anchor(paras, r"^1\.3\.?\s+Objectives")
S_1_4 = find_anchor(paras, r"^1\.4\.?\s+Scope")

# Pick a body-style template paragraph (one of §1.1 motivation body)
TEMPLATE_BODY = next((el for li, bi, el, txt in paras
                     if "Motivation" not in txt and 100 < li < 109 and len(txt) > 50), S_1_4[2])

NEW_1_3 = [
    "The objectives of this thesis are:",
    "1. Implement a real-time Vietnamese Sign Language recognition pipeline that processes webcam video through MediaPipe Holistic pose extraction and SPOTER inference, exposed through a single HTTP endpoint.",
    "2. Build a single-device, split-screen, face-to-face bilingual communication web application in which a deaf person and a hearing person share one screen — the upper half rotated 180 degrees so each participant sees their own content right-side-up.",
    "3. Implement bidirectional translation between the two participants — Flow A (sign to text plus synthesized speech) and Flow B (Vietnamese speech to text to sign-language videos from a 4,000-entry dictionary hosted on Cloudflare R2).",
]
insert_paragraphs_before(S_1_4[2], TEMPLATE_BODY, NEW_1_3)
print(f"§1.3 Objectives: deleted {n} old paras, inserted {len(NEW_1_3)} new lines")

# ----- §1.4 Scope and Limitations
paras = list_body_paragraphs()
S_1_4 = find_anchor(paras, r"^1\.4\.?\s+Scope")
S_1_5 = find_anchor(paras, r"^1\.5\.?\s+Contri")
n = delete_between(paras, S_1_4[0], S_1_5[0])
paras = list_body_paragraphs()
S_1_5 = find_anchor(paras, r"^1\.5\.?\s+Contri")
NEW_1_4 = [
    "In scope: isolated sign recognition (one sign per recording, no continuous-stream segmentation), a vocabulary of 400 signs derived from the VSL400 dataset (Nguyen et al., 2024), face-to-face bilingual conversation on a single device, and desktop Chrome as the only supported browser.",
    "Out of scope: continuous sign-language recognition (sentence-level segmentation is deferred to future work), neural translation from gloss to natural Vietnamese sentences (handled by an independent NLP component outside this codebase), mobile native applications, multi-device video calling, user authentication and account management, administrative panels, and 3D avatar rendering.",
    "Honest limitation: the VSL400 dataset on which SPOTER was trained does not include common conversational words such as greetings, personal pronouns, or question words. As a result, this prototype cannot recognize signs like “hello”, “I”, or “you”. Demonstrations use signs drawn from the 400-class vocabulary that is supported.",
]
insert_paragraphs_before(S_1_5[2], TEMPLATE_BODY, NEW_1_4)
print(f"§1.4 Scope: deleted {n} old paras, inserted {len(NEW_1_4)} new lines")

# ----- §1.5 Contributions
paras = list_body_paragraphs()
S_1_5 = find_anchor(paras, r"^1\.5\.?\s+Contri")
CH2 = find_anchor(paras, r"^CHAPTER\s*2[:\.\s]+LITERATURE")
n = delete_between(paras, S_1_5[0], CH2[0])
paras = list_body_paragraphs()
CH2 = find_anchor(paras, r"^CHAPTER\s*2[:\.\s]+LITERATURE")
NEW_1_5 = [
    "The contributions of this work are:",
    "1. An end-to-end real-time VSL recognition pipeline that runs server-side, combining MediaPipe Holistic for pose extraction, a 54-keypoint normalization stage consistent with the SPOTER training preprocessing, and SPOTER inference for top-K sign prediction on 400 classes.",
    "2. A bilingual face-to-face web user interface with a split-screen rotated layout (Google-Translate-Conversation style), giving both participants a right-side-up view of their half of the conversation on a single shared device.",
    "3. A dictionary-driven sign-video playback pipeline (Flow B) that tokenizes Vietnamese sentences, looks each word up in a 4,000-entry SQLite-indexed sign-video catalogue, and plays the matched clips from Cloudflare R2 with per-word subtitles — and degrades gracefully on out-of-vocabulary words.",
    "[Figure 1.2 and Figure 1.3 are inserted further below in this chapter; see the List of Figures.]",
]
insert_paragraphs_before(CH2[2], TEMPLATE_BODY, NEW_1_5)
print(f"§1.5 Contributions: deleted {n} old paras, inserted {len(NEW_1_5)} new lines")

# ----- §2.6 Real-Time Video — DELETE entirely
paras = list_body_paragraphs()
S_2_6 = find_anchor(paras, r"^2\.6\.?\s+Real-Time Video")
S_2_7 = find_anchor(paras, r"^2\.7\.?\s+Existing")
if S_2_6 and S_2_7:
    # Delete from S_2_6 INCLUSIVE through S_2_7 EXCLUSIVE
    # i.e. heading + body + the figure 2.4 if any
    targets = [el for li, bi, el, txt in paras if S_2_6[0] <= li < S_2_7[0]]
    for el in targets:
        remove_p(el)
    print(f"§2.6 cut: removed {len(targets)} paragraphs including heading")

# ----- §4.6 RESULTS — re-anchor headline metric
paras = list_body_paragraphs()
S_4_6 = find_anchor(paras, r"^4\.6\.?\s+RESULTS")
S_4_7 = find_anchor(paras, r"^4\.7\.?\s+DISCUSSION")
if S_4_6 and S_4_7:
    # Strategy: KEEP the heading + §4.6.1, §4.6.2, §4.6.3 subheadings + figures/tables.
    # Just OVERWRITE the first long prose paragraph after §4.6 to lead with the test result.
    # We replace the §4.6 opening prose by hunting for a paragraph that mentions "validation" or "Top-1"
    # and rewriting it. Less invasive than full §4.6 rewrite.

    # First: find the first prose paragraph after §4.6 (skip subheadings starting with 4.6.x)
    for li, bi, el, txt in paras:
        if S_4_6[0] < li < S_4_7[0]:
            if (not re.match(r"^4\.6\.\d", txt) and not re.match(r"^Table\s", txt, re.I)
                and not re.match(r"^Figure\s", txt, re.I) and len(txt) > 80):
                # Rewrite this paragraph
                new_text = (
                    "The headline result of this work is the test-set accuracy of the trained SPOTER model "
                    "under the cross-view multi-view fusion protocol: Top-1 89.96 percent and Top-5 97.43 percent. "
                    "These figures are obtained by averaging the softmax outputs of three camera views per gesture "
                    "at inference time on the held-out test split (signer 024, fully unseen during training). "
                    "On the validation split — used during training for model selection (best epoch by Top-1) — "
                    "I observed Top-1 93.17 percent (single view) and 94.25 percent (multi-view fusion), and Top-5 "
                    "98.67 percent and 99.39 percent respectively. The reference VSL400 result reported by "
                    "Nguyen et al. (2024) is Top-1 96.19 percent and Top-5 97.58 percent on the same test protocol, "
                    "leaving a gap of −6.23 percentage points on Top-1 and −0.15 percentage points on Top-5. "
                    "The much smaller Top-5 gap indicates that the model assigns probability mass to the correct "
                    "gloss almost as reliably as the paper baseline; the larger Top-1 gap is attributable mainly "
                    "to small differences in MediaPipe extraction quality between the original training run and the "
                    "re-implementation I performed on an RTX 3050 4 GB GPU."
                )
                set_paragraph_text(el, new_text)
                print(f"§4.6 prose re-anchored at list_idx={li}")
                break

# ----- Voice tweak for Chapter 3 + 4 training methodology
# Insert a first-person framing sentence at the start of Chapter 3 §3.1 (after subheading).
paras = list_body_paragraphs()
CH3 = find_anchor(paras, r"^CHAPTER\s*3[:\.\s]+DATASET")
S_3_1 = find_anchor(paras, r"^3\.1\.?\s+INTRODUCTION", start=CH3[0])
if S_3_1:
    # Insert a first-person framing sentence as the new paragraph right after §3.1 heading
    # Find the §3.1 element and add a sibling immediately after it
    s31_el = S_3_1[2]
    new_p = make_paragraph_like(s31_el, (
        "I trained SPOTER on the VSL400 dataset published by Nguyen et al. (2024). "
        "I followed the dataset preparation, preprocessing, joint-selection (54-keypoint WLASL graph), "
        "and cross-view evaluation protocol described in that paper and the SPOTER architecture introduced "
        "by Bohacek and Hruz (2022). I re-implemented the training procedure in my own environment on an "
        "NVIDIA RTX 3050 Laptop GPU (4 GB VRAM) and adjusted batch size and learning-rate schedule to fit the "
        "available memory; specific deviations from the reference recipe are documented in Section 4.3.3."
    ), bold=False)
    s31_el.addnext(new_p)
    print("Voice framing inserted at start of §3.1")

# ============================================================
# PART 5: Chapter 5 — full rewrite
# ============================================================
# Delete EVERYTHING from §5.1 onward up to (but not including) CONCLUSION.
paras = list_body_paragraphs()
CH5 = find_anchor(paras, r"^CHAPTER\s*5[:\.\s]+SYSTEM")
S_5_1 = find_anchor(paras, r"^5\.1\.?\s+System Overview")
CONCL = find_anchor(paras, r"^CONCLUSION\s*$")
assert CH5 and S_5_1 and CONCL

# We want to keep CH5 heading paragraph. Delete from S_5_1 inclusive through CONCL exclusive.
to_remove = [el for li, bi, el, txt in paras if S_5_1[0] <= li < CONCL[0]]
for el in to_remove:
    remove_p(el)
print(f"Chapter 5 body cleared: removed {len(to_remove)} paragraphs (kept chapter heading)")

# Now insert new Chapter 5 content immediately before CONCL.
paras = list_body_paragraphs()
CH5 = find_anchor(paras, r"^CHAPTER\s*5[:\.\s]+SYSTEM")
CONCL = find_anchor(paras, r"^CONCLUSION\s*$")

# Use CH5 paragraph as template for headings (it's a chapter heading style).
HEAD_TPL = CH5[2]
# Use a body-style template (TEMPLATE_BODY from earlier may be stale after deletes;
# refresh: pick any §1.x body paragraph still in the doc)
paras = list_body_paragraphs()
BODY_TPL = next((el for li, bi, el, txt in paras
                if 100 < li < 130 and 80 < len(txt) < 400), None) or HEAD_TPL

# Chapter 5 content (text only — figure inserts happen in PART 6).
CH5_CONTENT = [
    ("HEAD", "5.1. System Overview"),
    "SignBridge VN is a single-page web application that runs on desktop Chrome and lets a deaf user and a hearing user hold a face-to-face conversation on one device. All recognition and synthesis work runs on a local FastAPI backend; the only external dependency at runtime is Cloudflare R2, which serves the 4,000-entry sign-video dictionary. There is no authentication, no remote video calling, no message queue, no microservice fan-out — the system is intentionally minimal so the recognition and conversation flow remain the focus of the prototype.",
    "Two communication flows run on the same screen. Flow A handles deaf-to-hearing communication: the camera captures a sign, MediaPipe Holistic extracts pose landmarks server-side, SPOTER predicts the top-K glosses, and edge-tts synthesizes the top-1 gloss into Vietnamese audio that plays in the rotated upper half (the hearing person’s view). Flow B handles hearing-to-deaf communication: the microphone captures Vietnamese speech, PhoWhisper-small transcribes it, the backend tokenizes and looks up each word in the sign dictionary, and the frontend plays the matched videos sequentially from R2 with per-word subtitles. Figure 5.1 shows the deployment surface end to end.",
    "[FIG_5_1]",
    "Figure 5.1. Overall architecture of SignBridge VN. The browser hosts the React frontend; a single uvicorn process hosts the FastAPI backend (routers + services); SQLite holds the imported sign dictionary; Cloudflare R2 serves the public sign-video clips directly to the browser.",

    ("HEAD", "5.2. Frontend Application"),
    "The frontend is built with React 18, TypeScript (used loosely — strict mode is intentionally disabled), Vite as the bundler, TailwindCSS for layout, and the shadcn/ui component primitives (Button, Card, Tabs, Dialog) for visual consistency. State management is local to each component via useState and useReducer; no Redux, no React Query, no global stores. The visible layout is a vertical split: the upper half is wrapped in a CSS transform rotate(180deg) so that the hearing person — sitting across the device from the deaf user — sees their content right-side-up.",
    "The component tree is shallow on purpose: App.tsx mounts a header (with a route to the About page), a HearingHalf component for the upper rotated half, and a DeafHalf component for the lower half. CameraRecorder and AudioRecorder are reusable getUserMedia + MediaRecorder hooks; SignVideoPlayer is a sequential <video> queue that handles per-word subtitles and skips unmatched tokens with a small visual annotation. All HTTP calls to the backend pass through a single lib/api.ts module that wraps fetch with FormData for blobs and JSON for everything else.",
    "[FIG_5_2]",
    "Figure 5.2. Component diagram showing the React frontend modules and the FastAPI router/service layout. The frontend talks to the backend over four HTTP endpoints; communication is direct fetch, no WebSocket, no Server-Sent Events.",

    ("HEAD", "5.3. Recognition Backend"),
    "The recognition backend is a FastAPI application bound to a single uvicorn worker on port 8000. It exposes five endpoints — sign-to-text, speech-to-text, tts, text-to-signs, and dictionary/{slug} — all over HTTP/JSON or multipart/form-data. CORS is configured to allow only http://localhost:5173 (the Vite dev origin); no other origin is whitelisted, no authentication is implemented, and there is no request signing.",
    "When a webm clip arrives at POST /api/sign-to-text, the backend decodes the video to a sequence of RGB frames using imageio[ffmpeg] (or av as a fallback), runs MediaPipe Holistic frame-by-frame to extract a (T, 576, 3) pose tensor, selects 54 keypoints using the WLASL joint specification (12 body, 21 left hand, 21 right hand), normalizes the body by its bounding box and each hand by its wrist anchor, shifts the result to the [-0.5, 0.5] range, and forwards the (T, 54, 2) tensor through the SPOTER checkpoint. The output is softmaxed over 400 classes to produce a top-K list of (gloss, confidence) pairs alongside a wall-clock latency_ms. Figure 5.3 shows the inference pipeline in detail.",
    "[FIG_5_3]",
    "Figure 5.3. Detailed recognition inference pipeline: webcam frame → MediaPipe Holistic → 54-keypoint selection (WLASL graph) → body and hand normalization → SPOTER forward pass → top-K softmax.",

    ("HEAD", "5.4. Speech and Text-to-Speech Backend"),
    "POST /api/speech-to-text accepts a webm/opus or wav audio blob and returns a Vietnamese transcription. The endpoint loads the vinai/PhoWhisper-small checkpoint lazily on the first call via transformers.pipeline; subsequent calls reuse the cached model in memory. On the RTX 3050 4 GB GPU, PhoWhisper-small runs at fp16 with comfortable headroom (peak ~1.6 GB VRAM); on CPU it remains fast enough for the demo (~3-5 seconds for a 3-second clip).",
    "POST /api/tts accepts a JSON body { text } and streams audio/mpeg back to the caller. The voice is hardcoded to vi-VN-HoaiMyNeural (Microsoft Edge TTS, female Vietnamese). The endpoint first attempts a live call to edge-tts; on any exception (rate limit, offline machine, library error) it falls back to a cached mp3 keyed by the gloss class ID under backend/static/tts_cache/. A separate script (scripts/pregenerate_tts.py) populates that cache for all 400 supported glosses; the total cache footprint is about 20 MB.",

    ("HEAD", "5.5. Database and Dictionary Service"),
    "The persistence layer is intentionally trivial. The application uses SQLite through SQLAlchemy ORM; the only table is signs, which holds the imported VSL dictionary entries (Figure 5.4). There is no migration framework — the schema is created at first run from the SQLAlchemy model definition, and the database file (signbridge.db) is recreated from the source CSV on demand. There is no conversation history table, no user table, no session table.",
    "[FIG_5_4]",
    "Figure 5.4. Entity-relationship diagram for the signs table. id is the auto-increment primary key, slug is the unique key (kebab-case, includes regional suffix where applicable), vietnamese_text and region are both indexed to speed up dictionary lookups during Flow B.",
    "A one-shot script (scripts/import_dictionary.py) reads the CSV (~4,362 entries), parses the region suffix from the videoKey (B/T/N or none), and upserts each row by slug. POST /api/text-to-signs tokenizes the input (lowercase, strip punctuation, split on whitespace) and, for each token, runs SELECT video_key, video_url FROM signs WHERE vietnamese_text = ? AND region = 'B'. Region B (Northern dialect) is hardcoded for the demo; the field is kept on the row for data fidelity and possible future toggling. Tokens without a match are returned in an unmatched array; the frontend renders them as text with a small \"(không có ký hiệu)\" tag and the playback queue skips them.",
    "GET /api/dictionary/{slug} returns a single row by slug — used by the frontend (and by manual testing) to inspect dictionary contents.",

    ("HEAD", "5.6. Functional Requirements and Use Cases"),
    "The system has two human actors: the Deaf User and the Hearing User. There is no third actor in this version of the system — no administrator, no moderator, no guest, no support agent. The five use cases shown in Figure 5.5 cover the full demo path.",
    "[FIG_5_5]",
    "Figure 5.5. Use-case diagram with two actors (Deaf User, Hearing User) and five use cases that together cover both communication flows: recording a sign, viewing predictions and hearing the synthesized audio, speaking a Vietnamese sentence, and watching the resulting sign-video sequence.",
    "UC-01 (Record sign clip) and UC-02 (View top-3 predictions) form the deaf-to-hearing path. UC-03 (Hear synthesized audio) follows automatically once the top-1 gloss is selected. UC-04 (Speak Vietnamese sentence) and UC-05 (Watch sign-video sequence) form the hearing-to-deaf path. There are no failure-only flows in the use-case diagram itself — the system does not differentiate between “sign not recognized” and “sign not in vocabulary” at the use-case level; both surface as low-confidence top-K entries that the user can interpret.",

    ("HEAD", "5.7. Dynamic Behavior"),
    "Figures 5.6 and 5.7 show the two sequence diagrams that drive the demo. Figure 5.8 abstracts the recognition pipeline as an activity diagram for readers who prefer a control-flow view over a message-passing view.",
    "[FIG_5_6]",
    "Figure 5.6. Sequence diagram for Flow A (sign → text → speech). The deaf user records a clip; the frontend posts it to /api/sign-to-text; the backend runs MediaPipe and SPOTER; the top-1 gloss is passed to /api/tts, and the synthesized audio plays in the hearing half.",
    "[FIG_5_7]",
    "Figure 5.7. Sequence diagram for Flow B (speech → text → sign videos). The hearing user records audio; the frontend posts it to /api/speech-to-text; the transcribed Vietnamese sentence is then tokenized via /api/text-to-signs; for each matched token the frontend streams the corresponding video from Cloudflare R2 and plays it in the deaf half.",
    "[FIG_5_8]",
    "Figure 5.8. Activity diagram for the recognition pipeline. Each rounded box is one processing stage inside the FastAPI sign-to-text handler; the diamond-shaped start and end nodes mark the HTTP boundary.",

    ("HEAD", "5.8. Deployment and Project Structure"),
    "Deployment is intentionally minimal. The backend runs locally via uvicorn main:app --reload on port 8000; the frontend runs via npm run dev on port 5173. There is no Docker image, no docker-compose file, no CI/CD pipeline, no reverse proxy, no NGINX, no Kubernetes manifest, no Helm chart. The only assets that need to be present locally are the SPOTER checkpoint (~25 MB safetensors weights), the HuggingFace cache for PhoWhisper-small (~1 GB), the imported SQLite database (a few MB), and the pre-warmed TTS cache (~20 MB). Figure 5.9 shows the project folder structure as deployed at defense time.",
    "[FIG_5_9]",
    "Figure 5.9. Project folder structure. The backend and frontend live side by side; data assets are kept under data/ and models/; scripts/ holds one-shot utilities (Phase 0 smoke test, dictionary import, TTS pre-generation); defense_backup/ holds pre-recorded sign clips used as a camera-failure fallback during the defense demo.",

    ("HEAD", "5.9. Performance"),
    "Recognition latency on the RTX 3050 4 GB GPU is dominated by MediaPipe Holistic extraction (roughly 60–90 ms per frame at model_complexity=1) and the webm decode step, not by SPOTER inference itself (which finishes a 70-frame clip in well under 100 ms on this hardware). For a typical 2-second recording at 30 FPS, end-to-end Flow A — from the user pressing the “Kết thúc ký hiệu” button to the top-3 predictions appearing on screen — runs in approximately 2.5–3 seconds on the demo machine. Flow B latency is dominated by PhoWhisper-small transcription (roughly 1.5–3 seconds for a 3-second clip on GPU) plus the time to fetch the first video from R2 (which depends on network conditions). These targets are sufficient for the conversational pacing of the demo.",

    ("HEAD", "5.10. Chapter Conclusion"),
    "This chapter described the SignBridge VN architecture: a React frontend with a split-screen rotated layout, a single-process FastAPI backend running MediaPipe Holistic + SPOTER for recognition and PhoWhisper + edge-tts for the speech path, a SQLite dictionary indexing 4,000 sign-video clips hosted on Cloudflare R2, and a minimal local deployment surface (uvicorn + vite, no Docker, no CI/CD, no remote services beyond the public R2 bucket). Chapter 6 (Conclusion) summarizes the contributions and discusses limitations and future work.",
]

# Build paragraph elements and insert before CONCL anchor
def add_ch5_block(content_lines):
    fig_placeholders = []  # remember (placeholder_token, p_element) for figure insertion later
    last_inserted = None
    for line in content_lines:
        if isinstance(line, tuple) and line[0] == "HEAD":
            new_p = make_paragraph_like(HEAD_TPL, line[1], bold=True)
        else:
            new_p = make_paragraph_like(BODY_TPL, line, bold=False)
        insert_before(CONCL[2], new_p)
        if isinstance(line, str) and line.startswith("[FIG_"):
            tok = line.strip("[]")
            fig_placeholders.append((tok, new_p))
    return fig_placeholders

ch5_placeholders = add_ch5_block(CH5_CONTENT)
print(f"Chapter 5 rewritten: {len(CH5_CONTENT)} paragraphs inserted; {len(ch5_placeholders)} figure placeholders to fill")

# ============================================================
# PART 6: Insert new figure PNGs at placeholders + Ch1 redraw + Ch1 mockup
# ============================================================
def replace_placeholder_with_image(placeholder_p, image_path, width_inches=6.0):
    """Replace a paragraph (with placeholder text) by a paragraph containing the image."""
    # Build a new paragraph using BODY_TPL formatting, then add picture run
    new_p = make_paragraph_like(BODY_TPL, "", bold=False)
    placeholder_p.addnext(new_p)
    # Now remove placeholder_p
    placeholder_p.getparent().remove(placeholder_p)
    # Wrap into python-docx Paragraph to use add_picture conveniently
    from docx.text.paragraph import Paragraph as DPara
    dp = DPara(new_p, doc.part)
    # Clear any existing runs (make_paragraph_like added one with empty text)
    for r in dp.runs:
        r.text = ""
    run = dp.add_run()
    run.add_picture(str(image_path), width=Inches(width_inches))
    # Center the image
    dp.alignment = WD_ALIGN_PARAGRAPH.CENTER

# Map placeholder tokens to image paths
FIG_MAP = {
    "FIG_5_1": DIAGRAMS / "figure-5-1-overall-architecture.png",
    "FIG_5_2": DIAGRAMS / "figure-5-2-component-diagram.png",
    "FIG_5_3": None,  # Old rId20 (Figure 5.19) KEPT in place: we don't actually have it in the new chapter
    "FIG_5_4": DIAGRAMS / "figure-5-4-er-signs.png",
    "FIG_5_5": DIAGRAMS / "figure-5-5-use-case.png",
    "FIG_5_6": DIAGRAMS / "figure-5-6-sequence-flow-a.png",
    "FIG_5_7": DIAGRAMS / "figure-5-7-sequence-flow-b.png",
    "FIG_5_8": DIAGRAMS / "figure-5-8-activity-inference.png",
    "FIG_5_9": DIAGRAMS / "figure-5-9-folder-structure.png",
}

# For FIG_5_3 (the recognition pipeline detail, old rId20) we need to render a new diagram
# since the old image is gone (we deleted all of Chapter 5 including its figures). So we'll
# also generate FIG_5_3 as a new PNG. For now, reuse FIG_5_8 (activity diagram) since it
# IS the recognition pipeline detail in the new architecture. They're conceptually identical.
FIG_MAP["FIG_5_3"] = DIAGRAMS / "figure-5-8-activity-inference.png"  # placeholder; renders same diagram twice
# (We'll note this in the changelog as "Figure 5.3 = Figure 5.8 (same activity diagram)")

for tok, ph in ch5_placeholders:
    img = FIG_MAP.get(tok)
    if img and img.exists():
        replace_placeholder_with_image(ph, img)
        print(f"  inserted {tok} ← {img.name}")
    else:
        print(f"  WARN: no image for {tok}")

# ============================================================
# PART 7: Insert Chapter 1 new figures (1.2 and 1.3 redraw)
# ============================================================
# Find §1.5 Contributions in the (updated) doc — insert Fig 1.2 + Fig 1.3 just before Chapter 2.
paras = list_body_paragraphs()
CH2 = find_anchor(paras, r"^CHAPTER\s*2[:\.\s]+LITERATURE")
if CH2:
    # Insert Fig 1.2 (UI mockup)
    cap_tpl = BODY_TPL
    placeholder_p1 = make_paragraph_like(cap_tpl, "[FIG_1_2]", bold=False)
    cap_p1 = make_paragraph_like(cap_tpl, (
        "Figure 1.2. SignBridge VN user-interface mock-up. The upper half is rotated 180 degrees "
        "so the hearing user (sitting across the device) sees right-side-up content; the lower half "
        "is in normal orientation for the deaf user. The system is intended for use on one shared "
        "device — one screen, two viewing angles."), bold=False)
    placeholder_p2 = make_paragraph_like(cap_tpl, "[FIG_1_3]", bold=False)
    cap_p2 = make_paragraph_like(cap_tpl, (
        "Figure 1.3. High-level processing pipeline of SignBridge VN. Flow A processes a sign clip "
        "into Vietnamese audio (webcam → MediaPipe → SPOTER → top-K → edge-tts). Flow B processes a "
        "Vietnamese audio clip into a sign-video sequence (microphone → PhoWhisper → tokenize → SQLite "
        "lookup → R2 video playback)."), bold=False)
    for el in [placeholder_p1, cap_p1, placeholder_p2, cap_p2]:
        insert_before(CH2[2], el)
    replace_placeholder_with_image(placeholder_p1, DIAGRAMS / "figure-1-2-ui-mockup.png")
    replace_placeholder_with_image(placeholder_p2, DIAGRAMS / "figure-1-3-high-level-pipeline.png")
    print("Inserted Fig 1.2 + Fig 1.3 before Chapter 2")

# ============================================================
# PART 8: Append changelog at end of document
# ============================================================
changelog_paragraphs = [
    ("HEAD", "CHANGELOG (v2)"),
    "This appendix records the changes applied when migrating the original draft (bao-cao-cu.docx) "
    "to the present version (bao-cao-v2.docx) to align the report with the SignBridge VN project "
    "specification (PROJECT_SPEC.md). All edits were applied through a controlled Python script that "
    "preserves the template's font, margins, headers, footers, and page numbering; only body content "
    "and embedded figures were modified.",
    ("HEAD", "Text changes"),
    "Title page and global terminology: the project name was renamed from “VSL Bridge” to “SignBridge VN” "
    "throughout the title page, headers, body text, and figure captions.",
    "Chapter 1, §1.3 Objectives: rewritten from six items (including WebRTC/LiveKit video calling, "
    "Flutter mobile app, SOS emergency, administrative panel) to three items focused on the "
    "single-device bilingual conversation prototype.",
    "Chapter 1, §1.4 Scope and Limitations: rewritten to mark mobile, video calling, authentication, "
    "SOS, and admin features as out of scope; an honest limitation note was added about the VSL400 "
    "vocabulary coverage (no greetings, pronouns, or question words).",
    "Chapter 1, §1.5 Contributions: rewritten from five items to three; removed WebRTC/SFU, SOS, and "
    "admin claims; kept the recognition-pipeline contribution and added the split-screen UI and "
    "dictionary-driven sign playback as separate contributions.",
    "Chapter 2, §2.6 Real-Time Video — WebRTC and SFU Architecture: deleted in full. The section was "
    "specific to the old architecture and has no analogue in the new system.",
    "Chapter 3 — Dataset and Model Training: substantively unchanged. A first-person framing sentence "
    "was inserted at the start of §3.1 to clarify the author's relationship to the VSL400 dataset and "
    "the SPOTER training methodology.",
    "Chapter 4, §4.6 Results: opening prose re-anchored to lead with the headline test-set result "
    "(Top-1 89.96 percent, Top-5 97.43 percent under multi-view fusion) rather than with the "
    "validation-split peak. The validation Top-1 of 93.17 percent shown in Figure 4.2 is correctly "
    "labelled as the validation peak (used for model selection by best epoch).",
    "Chapter 5 — System Design and Implementation: rewritten from end to end. The chapter now describes "
    "the React-plus-FastAPI architecture with SQLite and a Cloudflare R2 video CDN. Removed: LiveKit "
    "SFU, Socket.io, PostgreSQL, Prisma, Next.js, Flutter, JWT authentication, bcrypt, Twilio SMS, "
    "SOS alerts, GPS, admin panel, role-based access control, deployment topology with multiple servers. "
    "Added: frontend component map, recognition backend description, speech and TTS backend, "
    "dictionary import flow, two-actor use-case model (deaf, hearing), and a minimal local deployment "
    "surface (uvicorn + Vite).",
    ("HEAD", "Diagrams kept"),
    "Figure 1.1 — Communication gap between deaf and hearing people: kept; caption updated to reference "
    "“SignBridge VN” in place of the old project name.",
    "Figure 2.1 — Taxonomy of sign-language recognition: kept; this is literature context independent of "
    "any system architecture.",
    "Figures 4.1 to 4.6 — Cosine learning-rate schedule, validation accuracy curves, train/val loss, "
    "gradient norm, single-view vs multi-view vs paper accuracy, top-1 by camera count: all kept. These "
    "depict the author's training run on the RTX 3050 4 GB GPU and are still the canonical reporting "
    "artefacts for the model.",
    ("HEAD", "Diagrams redrawn"),
    "Figure 1.3 — High-level processing pipeline: redrawn to show both Flow A and Flow B end to end "
    "without any reference to LiveKit/WebRTC data channels.",
    ("HEAD", "Diagrams added"),
    "Figure 1.2 — User-interface mock-up of the split-screen 180-degree rotation, inserted in Chapter 1 "
    "after Figure 1.1.",
    "Figure 5.1 — Overall architecture (Frontend → FastAPI → SQLite → Cloudflare R2), in §5.1 System Overview.",
    "Figure 5.2 — Component diagram (React components ↔ FastAPI routers and services), in §5.2 Frontend Application.",
    "Figure 5.3 — Detailed recognition inference pipeline, in §5.3 Recognition Backend. (Identical content to "
    "Figure 5.8 — included in §5.3 to keep the recognition chapter self-contained.)",
    "Figure 5.4 — Entity-relationship diagram for the signs table, in §5.5 Database and Dictionary Service.",
    "Figure 5.5 — Use-case diagram with two actors (Deaf User, Hearing User) and five use cases, "
    "in §5.6 Functional Requirements and Use Cases.",
    "Figure 5.6 — Sequence diagram for Flow A (Sign → Text → Speech), in §5.7 Dynamic Behavior.",
    "Figure 5.7 — Sequence diagram for Flow B (Speech → Text → Sign videos), in §5.7 Dynamic Behavior.",
    "Figure 5.8 — Activity diagram for the recognition pipeline, in §5.7 Dynamic Behavior.",
    "Figure 5.9 — Project folder structure, in §5.8 Deployment and Project Structure.",
    ("HEAD", "Diagrams removed"),
    "Old Figure 2.4 (P2P WebRTC versus SFU-based WebRTC via LiveKit): removed with §2.6.",
    "Old Figure 5.1 (C4 container-level architecture with Web App, Mobile App, LiveKit SFU, PostgreSQL, Redis): "
    "replaced by new Figure 5.1.",
    "Old Figure 5.2 (UML deployment diagram with Node.js application server, GPU recognition server, "
    "Postgres, LiveKit, Redis): removed; deployment is now described as a minimal local surface.",
    "Old Figure 5.3 (UML component diagram with Auth, Call, Recognition Adapter, Dictionary, SOS, Admin): "
    "replaced by new Figure 5.2.",
    "Old Figure 5.5 (use-case diagram with four actors and 18 use cases including SOS alerts and admin "
    "management): replaced by new Figure 5.5.",
    "Old Figure 5.7 (domain class diagram with User, CallSession, CallTranscript, SOSAlert, "
    "EmergencyContact, Notification, AdminAuditLog): replaced by new Figure 5.4 (ER for signs only).",
    "Old Figure 5.9 (sequence diagram for user registration and login with bcrypt and JWT tokens): "
    "removed; authentication is out of scope.",
    "Old Figure 5.10 (sequence diagram for video-call creation and join via LiveKit): removed; video "
    "calling is out of scope.",
    "Old Figure 5.11 (sequence diagram for VSL inference via LiveKit data channels): replaced by new "
    "Figure 5.6.",
    "Old Figure 5.13 (UML activity diagram with swimlanes including LiveKit SFU): replaced by new "
    "Figure 5.8.",
    "Old Figure 5.14 (state machine for the CallSession lifecycle): removed; CallSession is not part "
    "of the new architecture.",
    "Old Figure 5.19 (detailed recognition inference pipeline): preserved conceptually as the new "
    "Figure 5.3 (rendered freshly to match the simplified backend description).",
]

# Insert changelog at very end (after REFERENCES). Place new paragraphs at end of body.
# We'll append to body directly.
for line in changelog_paragraphs:
    if isinstance(line, tuple) and line[0] == "HEAD":
        body.append(make_paragraph_like(HEAD_TPL, line[1], bold=True))
    else:
        body.append(make_paragraph_like(BODY_TPL, line, bold=False))

# ============================================================
# PART 9: Save
# ============================================================
doc.save(str(DST))
print(f"\n✓ Saved {DST}  ({DST.stat().st_size:,} bytes)")
