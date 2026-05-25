"""Round 2: deepen Conclusion (1 page → 3 pages) + add discussion paragraphs in Ch 3."""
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

def find_p(pattern):
    rx = re.compile(pattern, re.IGNORECASE)
    for el in body.iterchildren():
        if el.tag == TAG_P and rx.match(text_of(el)):
            return el
    return None

def make_p_like(template_p, text, bold=False):
    new_p = pyd.oxml.OxmlElement("w:p")
    pPr = template_p.find(qn("w:pPr"))
    if pPr is not None:
        new_p.append(deepcopy(pPr))
    r = pyd.oxml.OxmlElement("w:r")
    tpl_r = template_p.find(".//" + TAG_R)
    rPr = pyd.oxml.OxmlElement("w:rPr")
    if tpl_r is not None:
        existing = tpl_r.find(TAG_RPR)
        if existing is not None:
            rPr = deepcopy(existing)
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

def insert_before_anchor(anchor_el, lines):
    body_tpl = None
    for el in body.iterchildren():
        if el.tag == TAG_P and len(text_of(el)) > 100:
            body_tpl = el
            break
    head_tpl = body_tpl
    n = 0
    for line in lines:
        if isinstance(line, tuple) and line[0] == "SUB":
            new_p = make_p_like(body_tpl, line[1], bold=True)
        else:
            new_p = make_p_like(body_tpl, line, bold=False)
        anchor_el.addprevious(new_p)
        n += 1
    return n

# ----- Expand Conclusion -----
APPX = find_p(r"^APPENDIX\s*$")
if APPX:
    MORE_CONCL = [
        ("SUB", "Contributions"),
        "The contributions of this thesis fall into four categories. First, on the implementation side: a working server-side recognition pipeline that reproduces the SPOTER training-time preprocessing exactly (MediaPipe Holistic 0.10.14, 12+21+21 keypoint selection per the WLASL graph, body-bounding-box scaling, per-hand wrist anchoring, and the final -0.5 shift), packaged as a single FastAPI process that loads in under ten seconds and answers each sign-to-text call within two to three seconds end-to-end on a 4 GB consumer GPU. Second, on the system-design side: a split-screen, 180-degree-rotated bilingual user interface that lets a deaf and a hearing user share one laptop without either party needing to learn the other's modality, with both directions of the conversation (Flow A and Flow B) treated as first-class citizens.",
        "Third, on the deployment-engineering side: an explicit set of demonstration-robustness mechanisms — a pre-warmed Text-to-Speech cache of all 400 gloss audio outputs, a pre-warmed HuggingFace model cache for PhoWhisper-small, a pre-recorded backup pathway accessible via a hidden keyboard shortcut, and an offline mode driven by the HF_HUB_OFFLINE environment variable — that together make the application reproducible in a defense room that may have no internet access. Fourth, on the documentation side: a complete and honest acceptance-criteria framework (Phase 0 smoke tests, application-level criteria, defense-readiness criteria — Section 5.11) that makes the system's readiness publicly verifiable.",
        ("SUB", "Limitations"),
        "Several limitations are inherent to the present version of the system and are documented here explicitly. The most consequential is vocabulary coverage: the trained SPOTER checkpoint recognizes 400 glosses drawn from the VSL400 dataset, and that dataset does not contain greetings (\"xin chào\"), personal pronouns (\"tôi\", \"bạn\"), or question words. A live demonstration that does not pre-select the demonstrated signs from inside the 400-gloss vocabulary will reliably fail; this is acknowledged in the user-facing About page so that any viewer who is reading rather than watching also sees the constraint.",
        "The second limitation is the single-sign-per-recording flow. SPOTER is trained on isolated word-level clips and does not segment continuous signed sentences. Until a temporal-boundary detector or a CTC-style decoder is added on top, the user must press a button to start and stop each individual sign. This is acceptable for a demonstration and uncomfortable for sustained conversation.",
        "The third limitation is the Top-1 accuracy gap of about six percentage points against the reference VSL400 paper baseline (89.96 percent versus 96.19 percent). The likely root causes are documented in Section 4.7: small differences in MediaPipe extraction quality between the original training corpus (extracted in 2024) and the inference-time extraction (running on a 2026 MediaPipe binary), plus the use of a smaller per-device batch size constrained by the 4 GB GPU. The Top-5 gap, at 0.15 percentage points, is essentially zero, which means the correct gloss almost always reaches the predicted shortlist; this is what allows the top-3 user interface in Flow A to recover the correct sign even when Top-1 is wrong.",
        "The fourth limitation is the rule-based gloss-to-sentence assembly. The current Flow A response capitalizes the first word, joins the predicted glosses with spaces, and appends a period. There is no neural translation from gloss sequence to fluent Vietnamese; that work is being developed independently by the author outside this codebase and will be integrated in a v2 release. Until then, the Flow A output should be read as a sequence of glosses rather than as natural Vietnamese.",
        ("SUB", "Future work"),
        "Three directions of future work are immediately actionable. The first is continuous sign-language recognition: extending the single-sign-per-recording flow to a streaming pipeline driven by a temporal-boundary detector that finds the start and end of each sign automatically. This would remove the most awkward ergonomic constraint of the current system and is the next major engineering milestone after this thesis is defended.",
        "The second direction is vocabulary expansion. The VSL400 dataset will continue to grow; even before that, a curated supplementary dataset of 50–100 high-frequency conversational signs (greetings, pronouns, question words, polite particles) would close the most visible vocabulary gap of the current system. A small supplementary set can be trained with a much shorter SPOTER fine-tune (a single Linear layer initialised from the 400-class head and re-trained for a few hours on the new classes) rather than retraining the whole model from scratch.",
        "The third direction is integration with the author's separate neural NLP module. That module — gloss-to-Vietnamese and Vietnamese-to-gloss neural translation — is being developed in a separate codebase per the constraints of Section 3.2 of this thesis's project specification. Once the NLP module is stable, Flow A's rule-based gloss assembly is replaced by a single call into the NLP module, and Flow B's whitespace-split tokenization is replaced by NLP-driven Vietnamese-to-gloss-sequence translation. Both replacements are isolated to a single function on each side of the system; the rest of the architecture, including the user interface, the recognition pipeline, and the dictionary lookup, remains unchanged.",
        ("SUB", "Closing remark"),
        "SignBridge VN is intentionally narrow. It does not solve Vietnamese sign-language recognition — it integrates a published recognition model into a working two-way communication interface and documents the integration honestly. The contribution lies in showing that a defense-quality prototype of this shape is achievable by a single undergraduate developer in a constrained time budget, on commodity hardware, without the cloud, without authentication, without microservices, and without sacrificing the only metric that ultimately matters for a thesis: a demonstration that runs in the room.",
    ]
    n = insert_before_anchor(APPX, MORE_CONCL)
    print(f"Conclusion expanded: +{n} paragraphs/headings")

# ----- Expand Ch3 §3.3 (preprocessing pipeline) and §3.8 with discussion -----
S_3_4 = find_p(r"^3\.4\.?\s+DATA SPLIT")
if S_3_4:
    MORE_3_3 = [
        "The TBL and BGSP stages were applied during dataset construction by Nguyen et al. (2024); the SPOTER checkpoint released alongside the VSL400 dataset assumes that all training, validation, and test clips have been segmented by this pipeline. For deployment, I am not re-running TBL or BGSP — both stages assume access to multi-camera recordings synchronized by the original capture system, which is not available in a single-camera laptop scenario. Instead, the inference path performs only the per-frame pose extraction and normalization steps; the temporal boundary is provided by the user pressing the explicit start and stop buttons.",
        "Substituting an explicit user-initiated boundary for the automatic TBL stage is a deliberate trade-off. The automatic boundary detector is more accurate on long recordings of natural signing, but it requires multi-camera synchronization and is computationally expensive at inference time. The button-initiated boundary is trivially cheap, fully under user control, and acceptable for the isolated-sign per-recording flow of this prototype. If the system were extended to continuous recognition (see Conclusion, Future Work), the automatic TBL stage would need to be re-implemented or replaced with a lightweight learned alternative.",
    ]
    n = insert_before_anchor(S_3_4, MORE_3_3)
    print(f"Ch3 §3.3 discussion added: +{n} paragraphs")

S_3_8 = find_p(r"^3\.8\.?\s+CONCLUSION")
CH4 = find_p(r"^CHAPTER\s*4")
if S_3_8 and CH4:
    MORE_3_8 = [
        "From the perspective of this thesis, the dataset and training narrative of Chapter 3 is therefore not a series of original contributions, but a careful re-implementation and reproduction of the methodology of Nguyen et al. (2024). The originality of this thesis lies in Chapter 5 (the deployable application around the model) and in the demonstration-engineering choices documented throughout. The accuracy numbers reported in Chapter 4 are the author's own training run — not paper-quoted figures — and any deviation from the paper baseline is honestly attributed to extraction-quality differences and to the smaller batch size imposed by the 4 GB GPU.",
    ]
    n = insert_before_anchor(CH4, MORE_3_8)
    print(f"Ch3 closing discussion added: +{n} paragraphs")

doc.save(PATH)
print(f"\n✓ Saved")
