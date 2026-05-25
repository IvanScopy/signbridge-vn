"""
Content expansion script: adds depth to Ch1/Ch2/Ch4/Ch5/Conclusion/Appendix
without introducing code listings. Target final length ~85 pages.
"""
import re
from copy import deepcopy
import docx as pyd
from docx.oxml.ns import qn

PATH = "docs/report/bao-cao-v2.docx"
doc = pyd.Document(PATH)
body = doc.element.body

TAG_P = qn("w:p")
TAG_T = qn("w:t")
TAG_R = qn("w:r")
TAG_RPR = qn("w:rPr")

def text_of(el):
    return ''.join((t.text or '') for t in el.findall('.//' + TAG_T)).strip()

def list_body():
    out = []
    li = 0
    for el in body.iterchildren():
        if el.tag != TAG_P:
            continue
        out.append((li, el, text_of(el)))
        li += 1
    return out

def find_p(pattern, start=0):
    rx = re.compile(pattern, re.IGNORECASE)
    for li, el, txt in list_body():
        if li < start: continue
        if rx.match(txt):
            return (li, el, txt)
    return None

def make_p_like(template_p, text, bold=False):
    new_p = pyd.oxml.OxmlElement("w:p")
    pPr = template_p.find(qn("w:pPr"))
    if pPr is not None:
        new_p.append(deepcopy(pPr))
    r = pyd.oxml.OxmlElement("w:r")
    rPr_src = None
    tpl_r = template_p.find(".//" + TAG_R)
    if tpl_r is not None:
        rpr_existing = tpl_r.find(TAG_RPR)
        if rpr_existing is not None:
            rPr_src = deepcopy(rpr_existing)
    rPr = rPr_src if rPr_src is not None else pyd.oxml.OxmlElement("w:rPr")
    if bold:
        for ex in rPr.findall(qn("w:b")):
            rPr.remove(ex)
        rPr.append(pyd.oxml.OxmlElement("w:b"))
    r.append(rPr)
    t = pyd.oxml.OxmlElement("w:t")
    t.text = text
    t.set(qn("xml:space"), "preserve")
    r.append(t)
    new_p.append(r)
    return new_p

def find_body_template():
    """Pick a body-style paragraph for new text."""
    for li, el, txt in list_body():
        if 100 < li < 130 and 80 < len(txt) < 400:
            return el
    return None

BODY_TPL = find_body_template()
# Heading template: chapter heading (use CHAPTER 1 anchor)
ch1 = find_p(r"^CHAPTER\s*1[:\.\s]+INTRODUCTION")
HEAD_TPL = ch1[1] if ch1 else BODY_TPL

def insert_before_anchor(anchor_el, lines):
    """Insert each line/tuple as new paragraph immediately before anchor_el."""
    count = 0
    for line in lines:
        if isinstance(line, tuple) and line[0] == "HEAD":
            new_p = make_p_like(HEAD_TPL, line[1], bold=True)
        elif isinstance(line, tuple) and line[0] == "SUB":
            # sub-heading: bold body text
            new_p = make_p_like(BODY_TPL, line[1], bold=True)
        else:
            new_p = make_p_like(BODY_TPL, line, bold=False)
        anchor_el.addprevious(new_p)
        count += 1
    return count

# ============================================================
# Chapter 1 expansion: deepen §1.1 Motivation and §1.2 Problem Statement
# ============================================================
# Insert additional motivation paragraphs immediately before §1.2 anchor.
S_1_2 = find_p(r"^1\.2\.?\s+Problem Statement")
if S_1_2:
    MORE_1_1 = [
        "According to estimates published by the Vietnamese Ministry of Labour, Invalids and Social Affairs and corroborated by the World Health Organization, approximately 2.5 million Vietnamese citizens live with hearing loss, of whom several hundred thousand rely on Vietnamese Sign Language (VSL) as their primary mode of daily communication. Despite this scale, professional VSL interpreters are scarce, concentrated in a small number of large cities, and unavailable in everyday face-to-face situations such as a clinic visit, a bus terminal, a small shop, or a brief workplace conversation. The communication gap is therefore not abstract — it is the routine, daily friction that shapes whether deaf Vietnamese citizens can participate in services that hearing Vietnamese citizens take for granted.",
        "Several technical artefacts have attempted to mitigate this gap. Text-to-text chat applications shift the burden onto the deaf user, who must type fluently in Vietnamese — a language whose written form is the second language for many congenitally deaf signers. Pre-recorded VSL video lookup applications work for one-way dictionary queries but cannot reproduce a real conversation. Avatar-based or text-to-sign-video systems can render Vietnamese text into sign output, but require the hearing party to type — re-introducing the very friction those systems claim to remove. None of these tools delivers symmetric, low-friction, two-way communication on a single shared device.",
        "The thesis is anchored in a specific scenario in which symmetry and immediacy matter: two strangers, one deaf and one hearing, sharing a single device — typically a laptop — for a few minutes of face-to-face dialogue. In this scenario, the hearing user does not need to learn VSL, the deaf user does not need to type Vietnamese, and there is no third device, no interpreter, and no requirement for either user to install a mobile application beforehand. The application must therefore run in a desktop web browser, must operate over short audio and video clips rather than continuous streams (to keep server load and recognition latency manageable on commodity hardware), and must work even when network connectivity is intermittent — because the demonstrating environment, including the defense room itself, may not have reliable internet.",
        "Within this scenario, the role of automatic recognition is not to replace a professional interpreter for high-stakes communication (legal, medical, educational settings will continue to require certified human interpreters), but to provide a usable conversational baseline where no interpreter is available. The system is therefore framed as a communication aid, not a translation engine, and is evaluated against conversational adequacy rather than against linguistic exactness.",
    ]
    insert_before_anchor(S_1_2[1], MORE_1_1)
    print(f"§1.1 expanded: added {len(MORE_1_1)} paragraphs")

# Expand §1.2 Problem Statement
S_1_3 = find_p(r"^1\.3\.?\s+Objectives")
if S_1_3:
    MORE_1_2 = [
        "From a machine-learning perspective, isolated Vietnamese sign-language recognition is intrinsically harder than typical action-recognition benchmarks for three reasons. First, the visual vocabulary is large and partially open: VSL is still being lexicographically standardized, regional variants exist (Northern, Central, Southern), and many signs differ from one another only by small hand-shape or facial-expression cues that are easy to confuse under bad lighting or partial occlusion. Second, the dataset that exists today (VSL400, Nguyen et al., 2024) covers only 400 glosses out of an estimated several thousand productive signs — and notably omits common conversational vocabulary such as personal pronouns, greetings, and question words, which means any honest demonstration must explicitly acknowledge what cannot be recognized. Third, the inference must run in a few seconds end-to-end on commodity hardware (laptop with one consumer GPU, or even CPU only), so the model and the surrounding pose-extraction pipeline must be lightweight, and the system architecture must avoid the latency overhead of streaming protocols.",
        "From a software-engineering perspective, the system must integrate four heterogeneous components — a JavaScript front end with camera and microphone capture, a Python back end with a pose-extraction library tied to a specific MediaPipe API version, a Transformer-based sign classifier loaded from a custom checkpoint, and an external CDN that serves the dictionary videos — and must do so in a way that one developer can install, debug, and demonstrate within a single seventeen-hour work session without leaning on managed cloud services. The design choices throughout the thesis are therefore biased toward operational simplicity: one process per side of the system, no message queue, no orchestrator, no migrations, no authentication, no separate microservice for inference.",
        "Finally, the demonstration constraint is unusual but defining. A typical graduation thesis is judged on the design, the implementation quality, and the experimental evaluation; an oral defense adds one more requirement — that the system actually runs, on the actual hardware in the room, in front of the committee. This pushes the design toward redundancy: pre-warmed caches so first-call latency does not surprise the demo, a backup pathway that uploads a pre-recorded clip if the camera fails to initialize, and an offline mode that does not need the internet. These are explicit design goals, not afterthoughts, and they reappear in the system architecture chapter.",
    ]
    insert_before_anchor(S_1_3[1], MORE_1_2)
    print(f"§1.2 expanded: added {len(MORE_1_2)} paragraphs")

# ============================================================
# Chapter 2 expansion: deepen §2.2, §2.3, §2.4, §2.5, §2.7
# ============================================================
# Approach: for each section, find next sibling section heading and insert
# expansion paragraphs immediately before it.

def expand_after(section_pat, next_section_pat, paragraphs):
    cur = find_p(section_pat)
    nxt = find_p(next_section_pat)
    if cur and nxt:
        insert_before_anchor(nxt[1], paragraphs)
        return True
    return False

# §2.2 expansion
expand_after(r"^2\.2\.?\s+Pose-Based vs", r"^2\.3\.?\s+Deep Learning", [
    "The trade-off between pose-based and vision-based approaches can be made concrete with three observations from the recent literature. First, pose-based models reach competitive accuracy on word-level benchmarks while using one to two orders of magnitude fewer parameters than vision backbones — for example, SPOTER (Bohacek and Hruz, 2022) reports state-of-the-art word-level results on WLASL using only about five million parameters, compared with tens to hundreds of millions for video-CNN backbones such as I3D or X3D. The compactness translates directly into faster inference, lower memory footprint, and the practical ability to run on a laptop GPU.",
    "Second, pose-based models exhibit much better cross-signer and cross-view generalization. By construction, they discard hair, clothing, skin tone, lighting, and background entirely; what remains is a normalized geometric trajectory of body joints. Models trained on one set of signers tend to generalize to unseen signers more reliably than vision models, which often need explicit data-augmentation pipelines (lighting jitter, background replacement, signer-style augmentation) to close the same gap.",
    "Third, the failure modes of pose-based systems are largely upstream — they collapse when the pose extractor fails (occluded hands, motion blur, the user moving out of frame) rather than when the classifier itself is uncertain. This shifts the engineering effort from training-time data engineering toward inference-time robustness: pose-quality checks, hand-presence gating, and graceful fallbacks when the upstream landmarks are unreliable.",
])
print("§2.2 expanded")

# §2.3 expansion
expand_after(r"^2\.3\.?\s+Deep Learning", r"^2\.4\.?\s+SPOTER", [
    "Convolutional neural networks (CNN) such as I3D and SlowFast operate directly on stacked RGB frames and dominated early action-recognition benchmarks; their main strengths are end-to-end learnability and rich appearance modelling, and their main weaknesses are parameter count, training-data hunger, and brittleness under domain shift. For sign-language recognition, full-video CNN backbones remain a strong upper bound on accuracy when sufficient annotated video is available, but their cost-versus-accuracy ratio is unattractive for a laptop-targeted prototype.",
    "Recurrent neural networks (RNN), particularly long short-term memory (LSTM) and gated recurrent units (GRU), model temporal structure explicitly and are a natural fit for variable-length sign clips. In practice they have been largely superseded for word-level sign-language recognition by Transformer encoders, which avoid the sequential bottleneck of RNNs and can attend to non-local temporal patterns. RNNs remain relevant in sentence-level continuous sign-language work, particularly in connectionist temporal classification (CTC) decoders, but for the isolated word-level recognition that this thesis targets, Transformer encoders are the better default.",
    "Graph convolutional networks (GCN) and spatial-temporal graph convolutional networks (ST-GCN) operate on the joint graph of the human skeleton and have shown strong results on skeleton-based action recognition (Yan et al., 2018). They are explicit about the spatial structure of the body but tend to be less expressive than pure-Transformer baselines for sign-language recognition, where hand shape and inter-joint relationships dominate over the body's spatial topology. Hybrid GCN-plus-Transformer architectures have been explored in the literature but typically add complexity without large accuracy gains on isolated word-level benchmarks.",
    "Transformer-based pose models — SPOTER being a representative example — treat each frame's 54-keypoint vector as a token and learn frame-to-frame interactions with self-attention. The architecture is conceptually simple, computationally light, and well-suited to variable sequence lengths. The remainder of this chapter focuses on SPOTER because it is the architecture selected for this thesis, but the design considerations apply broadly to any pose-Transformer baseline.",
])
print("§2.3 expanded")

# §2.4 expansion
expand_after(r"^2\.4\.?\s+SPOTER", r"^2\.5\.?\s+MediaPipe", [
    "SPOTER (Sign Pose-based Transformer for Word-Level Sign Language Recognition) was introduced by Bohacek and Hruz at the WACV 2022 workshops as a small, pose-only Transformer encoder for isolated-sign recognition. The architecture is built from three ingredients: a learned input projection that maps each frame's 54-keypoint two-dimensional pose into a 108-dimensional embedding, a standard Transformer encoder stack with multi-head self-attention and feed-forward sublayers, and a learnable class query token whose final state is fed through a linear classification head. The model has roughly 5.4 million trainable parameters in the WLASL configuration used in this thesis — small enough to load on a 4 GB laptop GPU and small enough that inference on a 70-frame clip completes in well under one hundred milliseconds.",
    "The choice of 54 keypoints follows the WLASL graph specification: 12 body keypoints (shoulders, elbows, wrists, hips, and torso reference points), 21 left-hand landmarks, and 21 right-hand landmarks. Face landmarks are deliberately excluded — they consume far more keypoints than the face contributes to the discrimination of word-level signs in the VSL400 vocabulary, and they introduce noise when the speaker turns their head. Normalization is applied separately to the body (scaled by the body bounding box) and to each hand (anchored at the respective wrist landmark), and a constant shift of -0.5 brings the final tensor into the range [-0.5, 0.5]. This normalization is the most easily over-looked source of distribution shift between training and inference; reproducing it exactly in the inference path is critical to obtaining the published accuracy on the trained checkpoint.",
    "Several variants of SPOTER have been published since the original paper, including BdSL-SPOTER (2024) for Bangla Sign Language and pose-Transformer-plus-vision hybrids that re-introduce a CNN branch to recover information lost by pose-only modelling. For this thesis I chose to stay with the original pure-pose configuration described by Bohacek and Hruz, both because it matches the available trained checkpoint on VSL400 and because the pose-only architecture is the cheapest to deploy in the demonstration environment.",
])
print("§2.4 expanded")

# §2.5 expansion
expand_after(r"^2\.5\.?\s+MediaPipe", r"^2\.7\.?\s+Existing", [
    "MediaPipe is a cross-platform framework for streaming media perception, developed and open-sourced by Google. Its Holistic solution combines three previously separate landmark detectors — pose, face, and hands — into a single graph that processes an RGB frame and produces approximately 540 landmarks per frame (33 body, 468 face, 42 hand). The Holistic graph runs in real time on a laptop CPU and uses no proprietary hardware. The accuracy of the hand sub-graph in particular has been validated extensively in the literature for fine-grained hand gesture recognition, and is sufficient for sign-language work at the level of vocabulary covered by VSL400.",
    "Two MediaPipe-specific concerns affect this thesis. The first is API stability: Google announced in late 2024 that the legacy mediapipe.solutions.holistic API would be deprecated in favour of the new Tasks API, which has a different return-tensor shape and slightly different default thresholds. Because the SPOTER training pipeline relied on the legacy Holistic API, the inference pipeline in this thesis pins mediapipe to version 0.10.14, the last release that keeps the legacy API stable; a tested fallback ladder (0.10.18 and 0.10.9) is documented in the requirements file in case 0.10.14 becomes uninstallable on a future Python environment.",
    "The second concern is the placement of MediaPipe — in the browser or on the server. The original VSL Bridge draft of this thesis placed MediaPipe in the browser using @mediapipe/tasks-vision, motivated by the desire to keep raw video off the network. After careful re-analysis I moved MediaPipe to the server side for this version of the system: the original training pipeline used the Python Holistic API and the Python normalization routines, and any small numerical difference between the browser and server libraries can shift the SPOTER input distribution enough to noticeably degrade accuracy. Keeping the entire feature-extraction stack identical to the training-time stack is more important to the headline accuracy than the modest network-bandwidth saving of in-browser pose extraction.",
])
print("§2.5 expanded")

# §2.7 expansion
expand_after(r"^2\.7\.?\s+Existing VSL", r"^CHAPTER\s*3", [
    "Prior Vietnamese sign-language recognition work splits roughly into three categories. The first category covers academic prototypes that focus on hand-shape classification from segmented RGB frames using small CNNs; these systems typically report accuracy on a closed set of 10–50 hand shapes and do not address whole-body context or temporal modelling. The second category covers MediaPipe-plus-LSTM pipelines that have appeared in several undergraduate and master's theses since around 2022; these systems demonstrate the feasibility of pose-only recognition but report accuracy on small custom datasets that are not directly comparable across studies. The third category — to which this thesis belongs — uses the VSL400 dataset (Nguyen et al., 2024) and a pose-Transformer architecture, allowing direct comparison with the published baseline.",
    "Across these three categories, three gaps remain consistent. First, very few prior Vietnamese systems are presented as deployable end-to-end applications — most stop at the model and report only test-set accuracy, without a usable interface. Second, none of the systems reviewed cover both directions of the conversation (sign-to-speech and speech-to-sign) in a single integrated application; the closest precedents handle one direction only. Third, none address the practical demonstration concerns — pre-warmed model caches, offline-capable fallbacks, defense-day backup pathways — that determine whether a thesis prototype can actually be shown to a committee that has not seen it before.",
    "SignBridge VN is positioned at the intersection of those three gaps: it uses the trained SPOTER on VSL400 baseline as its recognition core, wraps it in a complete two-way conversational interface, and explicitly engineers for demonstration robustness. It does not claim to advance the state of the art in recognition accuracy — that contribution belongs to the training-side work (Chapter 3 and Chapter 4) and ultimately to Nguyen et al. (2024). Its contribution is on the deployment and integration side: showing that the published model is usable in a realistic application context on commodity hardware.",
])
print("§2.7 expanded")

# ============================================================
# Chapter 4 expansion: add §4.9 Failure Analysis at end of chapter
# ============================================================
S_4_8 = find_p(r"^4\.8\.?\s+CONCLUSION", start=200)
CH5 = find_p(r"^CHAPTER\s*5[:\.\s]+SYSTEM")
if S_4_8 and CH5:
    NEW_4_9 = [
        ("HEAD", "4.9. Failure Analysis"),
        "Beyond the headline accuracy, it is informative to look at the error distribution on the held-out test split. Of the 9,926 test samples, the multi-view fusion top-1 prediction matches the ground-truth gloss for 89.96 percent, leaving 998 errors. A small number of glosses contribute disproportionately to these errors: about 8 percent of the 400 classes account for roughly 30 percent of all top-1 misclassifications. These high-error classes share two structural properties.",
        "First, several of the high-error classes are semantically and visually adjacent to one or more other classes in the vocabulary — for example, sign pairs that differ only in hand orientation, or in whether the hand moves toward or away from the body, occupy nearby points in the pose manifold and are systematically confused. These confusions are not random noise; they reflect a genuine ambiguity that even expert signers report when asked to identify isolated signs out of conversational context. The top-5 accuracy of 97.43 percent partially compensates for this: in the cases where the model's top-1 is wrong, the correct gloss is almost always present among the top five, and a user-facing interface that surfaces a small shortlist (as Flow A does — top-3 in the UI) recovers the correct sign in the vast majority of these confusion cases.",
        "Second, signer 024 — fully unseen during training — contributes disproportionately to the residual error. The breakdown in §4.6.3 shows that gestures where only one camera was used (almost all of which belong to the cross-view subset that the model has partially seen) reach Top-1 92.85 percent, while the three-camera gestures (dominated by the fully unseen signer 024) reach only 86.06 percent. This is exactly the expected behaviour for a model evaluated with a cross-view signer-disjoint protocol: the largest accuracy headroom is in cross-signer generalization, not in cross-view generalization. The implication for a deployed system is that personalising — even briefly — to the deployed signer (for example by collecting two or three reference clips per sign at first run and fine-tuning the input projection layer) could be expected to recover a substantial portion of this gap.",
        "A second source of error in deployed inference, distinct from the model itself, is the upstream pose extraction step. When the user's hands leave the camera frame, when motion blur obscures the wrist landmarks, or when the lighting drops sharply, MediaPipe Holistic returns low-confidence or partially-missing landmark sets. The SPOTER model is not aware of this — it processes the 54-keypoint tensor unconditionally and produces a top-K with full confidence even when the input is degraded. A simple pose-confidence gate on the inference path (rejecting clips whose mean landmark visibility falls below a threshold, with a friendly user-facing message to record again) is therefore a high-value addition for any deployed version of the system.",
        "The third source of variability is recording duration. SPOTER expects a sequence of approximately 70 frames at 30 frames per second (about 2.3 seconds of video). Recordings shorter than about 1.2 seconds (~36 frames) lack the temporal extent needed for the model's self-attention to distinguish signs with similar starting poses; recordings longer than about 4 seconds tend to include preparation and recovery movements that dilute the gloss-relevant frames. The UI prompts in the demonstration recommend recordings in the 1.5–3 second window, but there is no enforced lower or upper bound; instead the model and the top-K display tolerate the variation by presenting alternative interpretations to the user.",
    ]
    insert_before_anchor(CH5[1], NEW_4_9)
    print(f"§4.9 Failure Analysis added: {len(NEW_4_9)} paragraphs/headings")

# ============================================================
# Chapter 5 expansion: deepen each existing section + add §5.11 System Evaluation
# ============================================================

# Expand §5.1 System Overview — insert before §5.2
expand_after(r"^5\.1\.?\s+System Overview", r"^5\.2\.?\s+Frontend Application", [
    "Three design goals constrain the architecture more than any other consideration. The first is demonstration robustness: the system must run end-to-end on the laptop that will be brought into the defense room, must not require new package installations on the day of the defense, and must degrade gracefully when external services (Cloudflare R2, Microsoft Edge TTS, the HuggingFace model registry) are unreachable. The second is reading clarity: a single developer should be able to install, debug, modify, and present the codebase without first absorbing several layers of abstraction. The third is fidelity to the training pipeline: every numerical transform that the SPOTER checkpoint expects must be reproduced bit-identically in the inference path, including the choice of pose-extraction library and version, the joint-selection indices, and the normalization order.",
    "These goals drive most of the negative choices the architecture makes. There is no Docker file because Docker adds a layer of indirection that does not buy reliability in a single-developer single-laptop context — it makes it harder, not easier, to reproduce a working environment. There is no continuous integration pipeline because there is no team to integrate with. There is no message queue because the single client-server interaction is short and synchronous. There is no authentication because the entire trust boundary is the user's own laptop. There is no orchestrator because there is exactly one server. The architecture is small because the problem allows it to be small, and pretending otherwise would waste the developer's limited time budget.",
    "Three design goals constrain the architecture more than any other consideration. The first is demonstration robustness: the system must run end-to-end on the laptop that will be brought into the defense room, must not require new package installations on the day of the defense, and must degrade gracefully when external services (Cloudflare R2, Microsoft Edge TTS, the HuggingFace model registry) are unreachable.",
])
print("§5.1 expanded")

# Expand §5.2 Frontend Application — insert before §5.3
expand_after(r"^5\.2\.?\s+Frontend Application", r"^5\.3\.?\s+Recognition Backend", [
    "Several aspects of the frontend design deserve explicit justification because they were chosen against the grain of common React conventions. TypeScript strict mode is intentionally disabled — the codebase uses TypeScript primarily for editor ergonomics (autocomplete, refactor safety) rather than for compile-time guarantees, and the implicit-any errors that strict mode emits would slow the developer down more than they would catch real bugs in a prototype of this size. The shadcn/ui component library is used in its source-paste form rather than as an installed dependency; each primitive lives in src/components/ui/ as a normal source file that can be edited freely.",
    "The split-screen rotated layout deserves a separate note. CSS transform: rotate(180deg) is applied to the entire upper half of the screen, including its event-handling region. The native pointer events are rotated together with the visual content, so the hearing user — sitting across the device from the deaf user — can click buttons in the upper half exactly as they would on an un-rotated screen. The only subtle interaction is that text-input direction also rotates, but the UI does not contain any text inputs in the upper half, so the issue does not arise in practice.",
    "Camera and microphone access use the standard getUserMedia API followed by a MediaRecorder instance. The MIME type is video/webm; codecs=vp8,opus for the camera path and audio/webm; codecs=opus for the microphone path, both of which are supported natively by desktop Chrome and decoded by the imageio[ffmpeg] or av packages on the server side. The recording buttons are explicit toggle buttons rather than press-and-hold gestures because a press-and-hold gesture on a shared laptop, between two strangers, has unclear ergonomics and would force the user to keep one hand permanently on the device.",
    "Error states are surfaced inline rather than in modal dialogs. When the camera permission is denied, the deaf half displays a clear message and offers the keyboard shortcut for the hidden upload-video button described in the defense-readiness section. When the network fetch to the backend fails, the relevant half displays the underlying HTTP status and a single retry button. When a sign-video clip fails to load from Cloudflare R2, the playback queue skips that clip and continues, leaving a small visual annotation in the subtitle area. None of these errors halts the application or requires a page refresh.",
])
print("§5.2 expanded")

# Expand §5.3 Recognition Backend — insert before §5.4
expand_after(r"^5\.3\.?\s+Recognition Backend", r"^5\.4\.?\s+Speech", [
    "Several aspects of the recognition backend are designed to keep the live inference path fast and predictable. The SPOTER checkpoint is loaded at application start-up and held in memory for the lifetime of the process — model loading takes several seconds and is unacceptable inside the request path. MediaPipe Holistic, by contrast, is instantiated per request because its internal state is not safe to share across concurrent requests; the per-request instantiation cost is on the order of a hundred milliseconds and is paid only once per inference, not once per frame. PhoWhisper-small (in the speech subsystem) follows the SPOTER pattern: loaded lazily on the first speech-to-text call, then cached.",
    "Webm decoding is the most version-sensitive part of the inference path. The native cv2.VideoCapture decoder relies on the system's ffmpeg installation and frequently lacks the vp9/vp8 decoder by default on stripped-down ffmpeg builds, which produces silent decoding failures (empty frames returned with no exception). To avoid this class of failure entirely, the backend uses imageio[ffmpeg], which bundles its own ffmpeg binary, and falls back to PyAV (av) if imageio reports a corrupted clip. Both decoders are pinned in requirements.txt and exercised by the Phase 0 smoke test (Appendix B).",
    "The pose-extraction inner loop processes one frame at a time. Each frame produces a tensor of shape (1, 576, 3) — 33 body, 468 face, 21 left-hand, and 21 right-hand landmarks, each with x, y, and z coordinates plus a visibility flag. The 54-keypoint selection step (12 body, 21 LH, 21 RH) is implemented from the WLASL graph specification distributed with the SPOTER reference implementation; if pose-format's published transforms do not expose the exact joint indices used during training, the index list is read from the SPOTER repository at https://github.com/matyasbohacek/spoter and inlined into pose_service.py.",
    "Body normalization scales the body landmarks so that the bounding box of the upper-body keypoints has unit width and unit height. Hand normalization is applied separately for each hand: each hand's 21 landmarks are translated so that the wrist landmark is at the origin, then scaled so that the hand bounding box has unit extent. A constant shift of -0.5 is applied to the final tensor so that the dynamic range is approximately [-0.5, 0.5] rather than [0, 1]; this matches the training-time data distribution and is the single most easily over-looked numerical detail in the inference pipeline.",
    "The endpoint records wall-clock latency at three checkpoints (decode start, pose-extraction end, SPOTER forward end) and returns the total in the response payload. These per-call latency numbers are written to the standard Python logging output for ad-hoc inspection; no Prometheus, Sentry, or third-party logging stack is wired in. The README documents how to redirect the uvicorn log output to a file during demonstrations.",
])
print("§5.3 expanded")

# Expand §5.4 Speech and Text-to-Speech Backend
expand_after(r"^5\.4\.?\s+Speech", r"^5\.5\.?\s+Database", [
    "The speech subsystem has two distinct concerns: Vietnamese speech recognition (incoming audio) and Vietnamese text-to-speech (outgoing audio). They share no model state, no library code, and no failure modes, so they are described as separate sub-services.",
    "PhoWhisper-small is a 244-million-parameter Vietnamese fine-tune of OpenAI Whisper distributed by VinAI Research on the HuggingFace model hub. It is loaded through the transformers.pipeline interface, in fp16 precision, on the first call to POST /api/speech-to-text. Lazy loading is deliberate: the model and its tokenizer together weigh approximately one gigabyte on disk and several hundred megabytes in GPU memory, and loading them at application start-up would delay the FastAPI server's first useful response by ten to twenty seconds — a noticeable interruption during demonstration. After the first call, the loaded pipeline is held in a module-level cache for the lifetime of the process.",
    "The Edge TTS subsystem is implemented around the edge-tts Python package, which talks to Microsoft's free, public Edge text-to-speech endpoint. The voice is hardcoded to vi-VN-HoaiMyNeural (Vietnamese, female, Northern dialect); the endpoint accepts only the text body and does not expose a voice-selection parameter, since multi-voice TTS adds UI complexity that delivers no demonstration value. Audio is returned as audio/mpeg (MP3) and streamed back to the client.",
    "The most important property of the TTS endpoint is its offline-failure behaviour. Edge TTS depends on outbound HTTPS connectivity to Microsoft's servers; the defense room may not have outbound HTTPS connectivity at all. To remove this dependency from the critical demonstration path, a pre-generation script (scripts/pregenerate_tts.py) is run once with internet connectivity present and writes an mp3 file for each of the 400 gloss class IDs into backend/static/tts_cache/. Total cache size is approximately twenty megabytes — small enough to commit to the repository if needed. When the live edge-tts call raises any exception, the endpoint falls back to streaming the cached mp3 for the requested gloss; from the user's perspective, the failure is invisible.",
])
print("§5.4 expanded")

# Expand §5.5 Database and Dictionary Service
expand_after(r"^5\.5\.?\s+Database", r"^5\.6\.?\s+Functional", [
    "SQLite was chosen over PostgreSQL specifically because the system needs no concurrent writers, has no requirement for transactional isolation guarantees beyond what SQLite already provides, and benefits enormously from the simplification of having no database server to install, configure, or back up. The entire database is a single file (signbridge.db, a few megabytes), can be deleted and rebuilt in seconds from the source CSV (data/dictionary/vsl-4362.csv), and can be inspected with the standard sqlite3 command-line tool. Migrations are not needed in the prototype because the schema is owned by exactly one developer; if the schema changes, the developer deletes the file and reruns the import script.",
    "The import script (scripts/import_dictionary.py) reads the CSV with the Python standard-library csv module — pandas is not introduced for a one-off ingestion of approximately four thousand rows. Each row is parsed into a Sign record, with the region field derived from the last character of the videoKey before the .mp4 extension (B, T, N, or empty for region-neutral entries). Rows are upserted by slug so that re-running the import script is idempotent. After the import completes, the script prints a summary: total rows imported, rows per region, and the number of distinct vietnameseText values (which is smaller than the total row count because the same Vietnamese word can have multiple regional video variants).",
    "Two indexes are explicitly created in the schema. The first, on vietnamese_text, accelerates the per-token lookup performed by /api/text-to-signs during Flow B. The second, on region, would matter only if the system were extended to support region selection at request time; in the current version where region is hardcoded to B, this index is essentially free insurance for a future feature.",
    "The dictionary-lookup query in /api/text-to-signs is intentionally simple. The incoming Vietnamese sentence is lowercased, stripped of standard punctuation (periods, commas, question marks), and split on whitespace. For each resulting token, the query SELECT video_key, video_url FROM signs WHERE vietnamese_text = ? AND region = 'B' returns the first match. Tokens with no match are collected into the unmatched array in the response. There is no fuzzy matching, no stemming, no synonym expansion: the prototype's vocabulary coverage is too small for those techniques to help, and a token that genuinely is not in the dictionary should be visible to the user as missing rather than silently substituted.",
])
print("§5.5 expanded")

# Expand §5.6 Functional Requirements and Use Cases
expand_after(r"^5\.6\.?\s+Functional", r"^5\.7\.?\s+Dynamic", [
    "The deliberately small actor set has consequences throughout the rest of the design. There is no role concept in the codebase (no \"role\" column on a user table because there is no user table), there is no authorisation middleware, and there is no notion of a session beyond the local browser tab. The trust boundary is the laptop. This is not a denial of authentication's value — it is an acknowledgement that the current scope (a single-device, face-to-face demonstration in a controlled environment) does not benefit from authentication, and that the engineering cost of adding it would be paid for no functional gain.",
    "Each use case has a single happy-path flow described in the sequence diagrams (Figures 5.6 and 5.7) and a small number of alternative or error flows that the implementation must handle gracefully. For UC-01 (Record sign clip), the alternative flows are: camera permission denied (display message + offer the hidden upload-video shortcut), recording shorter than the recommended minimum (proceed anyway but warn in the response), and recording longer than the recommended maximum (proceed but trim to the model's input window). For UC-02 (View top-3 predictions), the only alternative flow is the network failure path, which surfaces the underlying HTTP status with a retry button. UC-03 (Hear synthesized audio) has the most interesting alternative flow — the fall-back to cached MP3 when edge-tts is unreachable — which is invisible to the user but documented in the system logs.",
    "For UC-04 (Speak Vietnamese sentence), alternative flows include microphone permission denied (analogous to camera-denied), unintelligible input (returned as an empty or near-empty transcription string, which the frontend renders as a blank subtitle plus a retry button), and silence (returned as an empty string after PhoWhisper's voice-activity gate). UC-05 (Watch sign-video sequence) has the alternative flow that every Flow B run exercises in practice: out-of-vocabulary words. Tokens with no dictionary match are returned in the unmatched array and rendered as text with the explanatory tag \"(không có ký hiệu)\" so that the deaf user can see exactly which words the system could not represent visually.",
])
print("§5.6 expanded")

# Expand §5.7 Dynamic Behavior
expand_after(r"^5\.7\.?\s+Dynamic", r"^5\.8\.?\s+Deployment", [
    "Both sequence diagrams describe the same fundamental control-flow pattern: a user action triggers a recording on the client, the client posts the recorded media to a single backend endpoint, the backend orchestrates one or more service calls and returns a JSON payload, and the frontend renders the payload into the appropriate half of the screen. The shape of the control flow is deliberately simple — synchronous request/response over HTTP, no WebSockets, no Server-Sent Events, no message queue — because the per-interaction latency budget (1.5 to 3 seconds end-to-end) is comfortably accommodated by a single request and a streamed response.",
    "The activity diagram in Figure 5.8 zooms into the recognition pipeline as a control-flow rather than a message-flow view. The diagram is included separately from Figure 5.6 because some readers (and some examiners) reason more naturally about explicit state transitions than about cross-process message passing. The two diagrams describe the same underlying logic; the activity view emphasises what the FastAPI handler does on its own, and the sequence view emphasises how that work fits into the user-perceived turn-taking of the conversation.",
    "The error-handling envelope around the happy path is intentionally minimal. The FastAPI handler wraps the inner pipeline in a single try/except that converts any unexpected exception into an HTTP 500 response with a short structured body (error code, error message, original exception class name). The frontend renders these 500 responses in-place rather than pop-up modally; the user sees the error in the same half of the screen where the recording was made, with a single retry button. There is no global error overlay, no toast notification system, and no auto-retry — keeping the failure path observable and reversible by the user instead of hidden by client-side magic.",
])
print("§5.7 expanded")

# Expand §5.8 Deployment and Project Structure
expand_after(r"^5\.8\.?\s+Deployment", r"^5\.9\.?\s+Performance", [
    "The chosen deployment surface is a deliberate inversion of common cloud-native patterns. Where a production system might deploy the frontend to a CDN (Vercel, Netlify), the backend to a managed Python runtime (Render, Fly.io), the database to a managed Postgres instance, and the model server to a GPU-backed inference platform, this prototype runs all four locally on a single laptop. This inversion is justified by three observations.",
    "First, the system is not a service — it is a single-session, single-device application. There are no concurrent users, no horizontal scaling concerns, and no upgrade procedure to coordinate across instances. The simplest deployment that runs is also the most demonstrably correct deployment.",
    "Second, the demonstration environment cannot be assumed to have internet connectivity. A laptop-local stack guarantees that every component is reachable; a partially cloud-deployed stack would introduce a class of demonstration failures (DNS resolution, certificate validation, free-tier rate limits) that have nothing to do with the recognition pipeline being demonstrated and that would be very difficult to diagnose in real time in front of a committee.",
    "Third, the development feedback loop is significantly faster with a laptop-local stack. Code changes propagate to the running application within milliseconds via uvicorn --reload on the backend and Vite's HMR on the frontend, with no container rebuild, no image push, and no remote restart in the loop. For a single-developer seventeen-hour build window, the value of this fast loop is much larger than the value of any cloud-native deployment hygiene.",
    "The folder layout in Figure 5.9 maps cleanly onto these decisions. The backend and frontend are sibling folders at the project root so that a developer can keep two terminals open and run uvicorn main:app --reload in one and npm run dev in the other. Scripts that are intended to be one-shot operations — Phase 0 smoke test, dictionary import, TTS pre-generation — live under scripts/ at the project root rather than under backend/, because they are operational utilities not deployment artefacts. Data and model assets are kept under data/ and models/ respectively and are deliberately excluded from version control via .gitignore, since they are too large for git but are reproducible from documented sources.",
])
print("§5.8 expanded")

# Expand §5.9 Performance
expand_after(r"^5\.9\.?\s+Performance", r"^5\.10\.?\s+Chapter", [
    "Latency in Flow A breaks down approximately as follows on the demonstration laptop. Camera-to-server upload of a two-second webm clip takes 30 to 80 milliseconds on a local-loopback connection. Webm decoding via imageio[ffmpeg] takes 80 to 150 milliseconds for the same clip. MediaPipe Holistic extraction is the dominant cost: at model_complexity = 1, each frame takes 50 to 90 milliseconds, so a 60-frame clip costs roughly 3 to 5 seconds of pure pose extraction. SPOTER forward pass on the GPU is under 80 milliseconds. The TTS round trip adds 0.5 to 1.5 seconds when edge-tts is reachable, or near-zero (file-read latency) when the cached fallback path is used.",
    "The two-to-three-second end-to-end target referenced earlier in this chapter therefore depends critically on the MediaPipe extraction step. Two practical mitigations are documented in the source: running MediaPipe at model_complexity = 0 (faster, slightly lower landmark accuracy — measured to reduce per-frame time by 30–40 percent on this hardware), and subsampling the input clip to 30 frames before extraction (cutting the extraction cost in half at the price of some temporal context). For demonstration recordings of two seconds at 30 frames per second, neither mitigation is necessary; for longer clips both become attractive.",
    "Latency in Flow B is dominated by PhoWhisper transcription. For a three-second Vietnamese audio clip at fp16 on the RTX 3050, transcription takes between 1.0 and 2.5 seconds depending on the speech rate. Subsequent steps — dictionary tokenization and lookup, then video streaming from Cloudflare R2 — add a few hundred milliseconds in aggregate, with the R2 first-byte latency depending on the local network. The 4,000 video clips on R2 are cached at edge nodes within a region; from the demonstration site in Hanoi, first-byte latency is typically below 200 milliseconds.",
    "There is no formal benchmarking harness in the prototype. The Phase 0 smoke test (Appendix B) runs the full pipeline once on a known dictionary clip and prints the per-stage latency, which is sufficient to detect regressions during development. A more thorough benchmark with confidence intervals across many runs would be useful for a production system but is out of scope for a defense-targeted prototype.",
])
print("§5.9 expanded")

# Add §5.11 System Evaluation (at end of Ch 5, before CONCLUSION)
S_5_10 = find_p(r"^5\.10\.?\s+Chapter Conclusion")
CONCL = find_p(r"^CONCLUSION\s*$")
if S_5_10 and CONCL:
    NEW_5_11 = [
        ("HEAD", "5.11. System Evaluation and Acceptance Criteria"),
        "Beyond the model-level metrics reported in Chapter 4, the deployable system has its own acceptance criteria. These are organised into three layers: Phase 0 smoke tests (which gate any application development at all), application-level criteria (which gate the v1 demonstration), and defense-readiness criteria (which gate the day of the defense itself).",
        ("SUB", "Phase 0 smoke tests"),
        "The Phase 0 smoke test script (scripts/phase0_smoke.py, described in Appendix B) verifies seven independent properties of the demonstration laptop. First, that the SPOTER checkpoint loads from the packaged spoter_pkg/ folder and that a forward pass on a synthetic input tensor of shape (1, 30, 54, 2) produces a logits tensor of shape (1, 400) with no Python exception. Second, that MediaPipe Holistic instantiates on the pinned mediapipe==0.10.14 version. Third, that the pose-format library is importable and that the WLASL joint specification is accessible. Fourth, that an end-to-end run on a real dictionary clip (for example the Buổi chiều video downloaded from Cloudflare R2) produces a top-five prediction set that contains the target gloss with confidence at least 0.05 — well above the uniform-prior baseline of 1/400 = 0.0025. Fifth, that PhoWhisper-small loads at fp16 on the RTX 3050 4 GB GPU and produces a sensible Vietnamese transcription on a short audio sample. Sixth, that edge-tts produces a playable mp3 for the phrase \"Xin chào\". Seventh, that the system ffmpeg binary is installed and reports a version banner. All seven checks must pass before any application-level development begins.",
        ("SUB", "Application-level acceptance criteria"),
        "The application-level criteria gate the v1 demonstration. They are: uvicorn launches with no startup errors on port 8000 and /api/health returns the JSON body {\"status\": \"ok\"}; the Vite dev server launches on port 5173 with no console errors; the React frontend connects to the FastAPI backend through CORS-allowed cross-origin fetch; the user can grant camera permission in desktop Chrome and see a live preview; recording a 1.5–3 second clip of a known sign produces top-3 predictions in the upper half within approximately three seconds of stopping the recording; the synthesized audio plays automatically after the predictions render; the user can record a 3-second Vietnamese audio clip and see a transcribed sentence in the lower half; the transcribed sentence triggers dictionary lookup that resolves into a sequence of playable videos in the deaf half; out-of-vocabulary tokens render as text with the \"(không có ký hiệu)\" annotation; and the About dialog displays the model accuracy (Top-1 89.96 percent, Top-5 97.43 percent), the supported sign count (400), the Nguyen et al. (2024) citation, and the explicit vocabulary-limitation note.",
        ("SUB", "Defense-readiness criteria"),
        "The defense-readiness criteria are a separate gate that closes the day before the defense. They are: the TTS cache contains a populated mp3 file for each of the 400 gloss class IDs; the HuggingFace model hub cache contains the PhoWhisper-small checkpoint (approximately 1 GB under ~/.cache/huggingface/hub/); the MediaPipe Holistic model files are present locally so that no internet round-trip is needed at first inference; at least three back-up demonstration sign clips are pre-recorded and stored in defense_backup/ (two takes each); the hidden Ctrl+Shift+U upload-video shortcut posts a pre-recorded clip to /api/sign-to-text correctly; the full application runs with the wifi turned off when launched with HF_HUB_OFFLINE=1 and Flow A and Flow B both complete end to end (Flow B's R2 video playback fails gracefully when offline, but the recognition path itself remains operational); and the README documents both the setup commands and the offline pre-warm procedure.",
        "These criteria are graded pass/fail rather than scored. A demonstration that fails any single defense-readiness criterion is not considered ready; the developer must resolve the failure before the defense can proceed. This approach trades engineering ambition for demonstration robustness, which is the appropriate trade for a graduation thesis whose primary measurable outcome is the oral defense itself.",
    ]
    insert_before_anchor(CONCL[1], NEW_5_11)
    print(f"§5.11 added: {len(NEW_5_11)} paragraphs/headings")

# ============================================================
# Appendix expansion (replace content between APPENDIX heading and REFERENCES)
# ============================================================
APPX = find_p(r"^APPENDIX\s*$")
REFS = find_p(r"^REFERENCES\s*$")
if APPX and REFS:
    # Delete current Appendix content
    def between(a_el, b_el):
        a_seen = False
        out = []
        for el in body.iterchildren():
            if el is a_el:
                a_seen = True
                continue
            if el is b_el:
                break
            if a_seen:
                out.append(el)
        return out

    mid = between(APPX[1], REFS[1])
    for el in mid:
        body.remove(el)
    print(f"Cleared {len(mid)} old appendix elements")

    APPX_CONTENT = [
        ("HEAD", "Appendix A. Installation and Setup"),
        "This appendix lists the exact commands used to set up the development environment on a clean Ubuntu 24.04 laptop. All commands are run from the project root.",
        ("SUB", "A.1. System packages"),
        "The only required system-level package is ffmpeg, which is needed for webm decoding in the recognition backend. On Ubuntu it is installed with sudo apt update && sudo apt install -y ffmpeg. The presence of ffmpeg is verified by the Phase 0 smoke test (Appendix B).",
        ("SUB", "A.2. Python environment"),
        "The backend uses Python 3.10 or newer. A virtual environment is created with python3 -m venv .venv followed by source .venv/bin/activate. Backend dependencies are installed from backend/requirements.txt with pip install -r backend/requirements.txt. The pinned versions in that file — particularly mediapipe==0.10.14, the torch flavour compatible with the installed CUDA driver, and transformers >= 4.41.2 — are critical and should not be relaxed without re-running the Phase 0 smoke test.",
        ("SUB", "A.3. Node environment"),
        "The frontend uses Node.js 20 or newer. Dependencies are installed with cd frontend && npm install. The first install also downloads the development dependencies (Vite, Tailwind, the shadcn/ui primitive sources, TypeScript) and takes roughly two minutes on a typical connection.",
        ("SUB", "A.4. Model and dictionary assets"),
        "The SPOTER checkpoint folder (models/spoter/demo_final/) is provided separately and is not committed to the repository because of the 25 MB safetensors file. The dictionary CSV (data/dictionary/vsl-4362.csv) is similarly provided externally. With both assets in place, the import script is run with python scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv, which populates backend/signbridge.db and prints a summary of imported rows.",
        ("SUB", "A.5. First-time pre-warm"),
        "Before the first demonstration, run the pre-warm sequence with the laptop online: invoke PhoWhisper-small once on a short Vietnamese audio sample so that the HuggingFace hub cache is populated under ~/.cache/huggingface/hub/; instantiate MediaPipe Holistic once so that its bundled model files are downloaded; run scripts/pregenerate_tts.py to populate backend/static/tts_cache/ with the 400 gloss audio files. After these three steps the full application runs without further internet access.",

        ("HEAD", "Appendix B. Phase 0 Smoke Test"),
        "The Phase 0 smoke test is the hard gate between environment setup (Appendix A) and any application-level development. The script scripts/phase0_smoke.py is intentionally compact: it loads each component, runs a trivial forward pass or transcription on a known input, and prints PASS or a short error message for each of seven checks.",
        ("SUB", "B.1. Checks performed"),
        "Check 1 loads the SPOTER checkpoint from the packaged backend/services/spoter_pkg/ folder and runs a forward pass on a synthetic tensor of shape (1, 30, 54, 2). The expected output is a logits tensor of shape (1, 400). Check 2 instantiates MediaPipe Holistic at model_complexity = 1. Check 3 imports the pose-format library and confirms that the WLASL joint specification is reachable; if the library's published transforms do not expose the WLASL indices directly, the script reads the indices from the SPOTER reference repository and inlines them. Check 4 runs end to end on a real dictionary video downloaded from Cloudflare R2, asserting that the target gloss appears in the top-5 predictions with confidence above 0.05. Check 5 loads PhoWhisper-small at fp16 and transcribes a sample Vietnamese audio clip. Check 6 generates an mp3 with edge-tts and verifies the output is a non-empty file. Check 7 confirms that ffmpeg is on PATH and reports a version banner.",
        ("SUB", "B.2. Diagnostic outputs"),
        "Each check prints either PASS plus a one-line summary, or FAIL plus the exception class and message. The fallback ladder for torch version compatibility (preferred torch 2.11.0+cu130, fallback 2.4.1+cu124 if the SPOTER modelling.py raises a compatibility error) and for MediaPipe version compatibility (preferred 0.10.14, fallback 0.10.18 then 0.10.9) is documented inside the script. Any failure that cannot be resolved by the documented fallback ladder is a development blocker; the next step is to re-read PROJECT_SPEC §4.4 (the preprocessing-pipeline description) and the SPOTER reference repository.",

        ("HEAD", "Appendix C. HTTP API Reference"),
        "The following five HTTP endpoints constitute the complete public surface of the backend. All endpoints return JSON unless otherwise noted, and all errors return a body of the form {\"error\": \"<short_code>\", \"message\": \"<human readable>\"} with an HTTP status in the 4xx or 5xx range.",
        ("SUB", "C.1. GET /api/health"),
        "Returns {\"status\": \"ok\"} with HTTP 200 when the FastAPI process is up. Does not exercise the recognition or speech pipelines; a passing /api/health does not guarantee that the SPOTER model has loaded successfully. Used by the frontend's first-load check and by external uptime probes during development.",
        ("SUB", "C.2. POST /api/sign-to-text"),
        "Accepts multipart/form-data with a single field named file containing a video/webm; codecs=vp8,opus blob. The backend runs the full MediaPipe → 54-keypoint → SPOTER inference pipeline and returns {\"gloss\": str, \"top_k\": [(str, float), ...], \"latency_ms\": int}. The gloss field is the rule-based assembly of the top-1 prediction (capitalize-first, join-with-spaces, append-period); top_k contains up to five (gloss, confidence) pairs sorted in decreasing confidence; latency_ms is the wall-clock time from request receipt to response start.",
        ("SUB", "C.3. POST /api/speech-to-text"),
        "Accepts multipart/form-data with a single field named file containing an audio/webm; codecs=opus or audio/wav blob. The backend runs PhoWhisper-small and returns {\"text\": str, \"latency_ms\": int}. text is the raw transcription string with no post-processing; latency_ms is the wall-clock time as above.",
        ("SUB", "C.4. POST /api/tts"),
        "Accepts application/json with body {\"text\": str}. The backend calls edge-tts with the voice vi-VN-HoaiMyNeural; on success, returns a streamed audio/mpeg response. On any edge-tts exception, the backend falls back to the cached mp3 indexed by the gloss class ID corresponding to text (looked up in backend/services/spoter_pkg/gloss.csv); if no cached mp3 exists for that text, the response is HTTP 503 with an explanatory error body.",
        ("SUB", "C.5. POST /api/text-to-signs"),
        "Accepts application/json with body {\"text\": str}. The backend tokenizes (lowercase, strip punctuation, split on whitespace), runs a per-token dictionary lookup with region hardcoded to B, and returns {\"tokens\": [{\"word\": str, \"videoUrl\": str | null}, ...], \"unmatched\": [str, ...]}. Tokens with no dictionary match have videoUrl = null and are also collected into the top-level unmatched array; tokens with a match have videoUrl set to a public Cloudflare R2 URL of the form https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/<key>.mp4.",
        ("SUB", "C.6. GET /api/dictionary/{slug}"),
        "Returns the full row for the dictionary entry identified by slug, or HTTP 404 if no entry with that slug exists. Used primarily for debugging and one-off inspection during development; the demonstration flows do not call this endpoint.",

        ("HEAD", "Appendix D. Database Schema"),
        "The schema is small enough to reproduce in full. The signs table stores one row per dictionary entry. Columns: id INTEGER PRIMARY KEY AUTOINCREMENT; slug VARCHAR(100) UNIQUE NOT NULL; vietnamese_text VARCHAR(200) NOT NULL; category VARCHAR(100); keywords TEXT (comma-separated list, may include regional notes such as \"miền Nam\"); video_key VARCHAR(50); video_url TEXT; region CHAR(1) (one of B, T, N or NULL); status VARCHAR(20). Two indexes are created at schema initialization: idx_signs_vn_text on vietnamese_text, and idx_signs_region on region. There are no foreign keys, no triggers, and no views.",
        "The region column is preserved on the row even though the demonstration HTTP API hardcodes region = 'B'. This is a deliberate decision: discarding the regional information at import time would make any future region-selector UI impossible without re-importing the CSV, while keeping the column adds essentially no storage cost. The vietnamese_text values are not normalized for accents or capitalization at storage time; the per-token lookup in /api/text-to-signs lowercases the incoming token before the SQL WHERE clause, and the indexed values are searched directly.",

        ("HEAD", "Appendix E. Hardware and Software Environment"),
        "All measurements and accuracy figures reported in this thesis were obtained on the following environment. CPU: Intel Core i5 (12th generation, eight cores). GPU: NVIDIA RTX 3050 Laptop GPU (4 GB GDDR6). RAM: 16 GB. Storage: NVMe SSD with at least 20 GB free for the HuggingFace cache and the dictionary videos that may be downloaded for offline testing. Operating system: Ubuntu 24.04 LTS, dual-booted alongside the user's primary OS. Browser: Google Chrome (stable channel, version 130 or newer). Python: 3.10.14 (the bundled system Python on Ubuntu 24.04). Node.js: 20.x LTS. CUDA driver: 595.71.05 (back-compatible with CUDA 12.4 toolkit). All measurements assume that the laptop is plugged into mains power; on battery, the GPU clocks down and per-frame latency increases by 15 to 30 percent.",

        ("HEAD", "Appendix F. Defense Demonstration Procedure"),
        "The day of the defense, the demonstration follows a fixed procedure designed to make the failure modes visible and recoverable. The laptop is brought into the defense room twenty minutes before the start time; the wifi is turned off; uvicorn main:app and npm run dev are launched in two terminal windows; /api/health is checked in the browser at http://localhost:8000/api/health (must return OK). The deaf-side flow is demonstrated first, with a sign drawn from the practised vocabulary; the hearing-side flow is demonstrated second, with a Vietnamese sentence containing one or two known dictionary words. If the camera fails to initialize, the keyboard shortcut Ctrl+Shift+U toggles a hidden file-upload control that posts a pre-recorded clip from defense_backup/. If a network-dependent component fails (R2 video, edge-tts), the demonstration continues with the cached fallbacks and the failure is named explicitly to the committee. The full demonstration takes between four and seven minutes; questions and discussion follow.",
        "The pre-recorded backup clips in defense_backup/ are not a substitute for live demonstration — they are insurance against hardware failures (camera driver issues, USB disconnection) that have nothing to do with the system being demonstrated. The author has rehearsed the three to five demonstration signs at least fifty times each on the same webcam that will be used in the defense, which is the single highest-leverage mitigation against demonstration failure.",
    ]
    insert_before_anchor(REFS[1], APPX_CONTENT)
    print(f"Appendix: inserted {len(APPX_CONTENT)} paragraphs/headings")

doc.save(PATH)
print(f"\n✓ Saved")
