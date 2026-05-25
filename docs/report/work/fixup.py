"""Post-edit fixup: move sectPr to body end, regenerate List of Figures + List of Tables."""
import re
from copy import deepcopy
import docx as pyd
from docx.oxml.ns import qn

PATH = "docs/report/bao-cao-v2.docx"
doc = pyd.Document(PATH)
body = doc.element.body

TAG_P = qn("w:p")
TAG_SECTPR = qn("w:sectPr")
TAG_T = qn("w:t")
TAG_R = qn("w:r")
TAG_RPR = qn("w:rPr")

# ---- 1. Move sectPr to end ----
children = list(body.iterchildren())
sectPr_elements = [c for c in children if c.tag == TAG_SECTPR]
if sectPr_elements:
    sp = sectPr_elements[0]
    # Remove it, then append it (lxml: just call body.append; it'll be moved)
    body.remove(sp)
    body.append(sp)
    print("sectPr moved to body end")

# ---- 2. Replace List of Figures content ----
def list_body_paragraphs():
    out = []
    li = 0
    for el in body.iterchildren():
        if el.tag != TAG_P:
            continue
        texts = [(t.text or "") for t in el.findall(".//" + TAG_T)]
        out.append((li, el, "".join(texts).strip()))
        li += 1
    return out

def find_anchor(paras, pattern, start=0):
    rx = re.compile(pattern, re.IGNORECASE)
    for li, el, txt in paras:
        if li < start: continue
        if rx.match(txt): return (li, el)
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

paras = list_body_paragraphs()
LIST_FIG = find_anchor(paras, r"^LIST OF FIGURES\s*$")
LIST_ABBR = find_anchor(paras, r"^LIST OF ABBREVIATIONS\s*$")

if LIST_FIG and LIST_ABBR:
    # Pick body template (paragraph between LIST_FIG and LIST_ABBR — the old placeholder rows)
    # Use the first paragraph after LIST_FIG that has content
    tpl = None
    for li, el, txt in paras:
        if LIST_FIG[0] < li < LIST_ABBR[0] and txt:
            tpl = el
            break
    if tpl is None:
        tpl = LIST_FIG[1]
    # Delete all paragraphs strictly between LIST_FIG and LIST_ABBR
    to_del = [el for li, el, txt in paras if LIST_FIG[0] < li < LIST_ABBR[0]]
    for el in to_del:
        body.remove(el)
    print(f"Cleared {len(to_del)} old List-of-Figures entries")

    # Build new list of figures (final figure numbering after edits)
    new_entries = [
        "Figure 1.1. Communication gap between deaf and hearing people and the role of the SignBridge VN system",
        "Figure 1.2. SignBridge VN user-interface mock-up of the split-screen 180-degree rotation",
        "Figure 1.3. High-level processing pipeline of SignBridge VN (Flow A and Flow B)",
        "Figure 2.1. Taxonomy of Sign Language Recognition",
        "Figure 4.1. Cosine learning-rate schedule used in this work",
        "Figure 4.2. Validation Top-1 and Top-5 accuracy over training epochs",
        "Figure 4.3. Training and validation loss curves over 80 epochs",
        "Figure 4.4. Gradient norm per epoch (post-clipping logging)",
        "Figure 4.5. Single-view, multi-view fusion, and paper-reported accuracy on VSL400",
        "Figure 4.6. Top-1 accuracy after multi-view fusion, broken down by number of available cameras",
        "Figure 5.1. Overall architecture of SignBridge VN",
        "Figure 5.2. Component diagram showing the React frontend modules and the FastAPI router/service layout",
        "Figure 5.3. Detailed recognition inference pipeline",
        "Figure 5.4. Entity-relationship diagram for the signs table",
        "Figure 5.5. Use-case diagram with two actors (Deaf User, Hearing User) and five use cases",
        "Figure 5.6. Sequence diagram for Flow A (sign → text → speech)",
        "Figure 5.7. Sequence diagram for Flow B (speech → text → sign videos)",
        "Figure 5.8. Activity diagram for the recognition pipeline",
        "Figure 5.9. Project folder structure",
    ]
    # Re-acquire LIST_ABBR (it may have moved due to deletions — but lxml keeps element refs valid)
    list_abbr_el = LIST_ABBR[1]
    for entry in new_entries:
        new_p = make_p_like(tpl, entry, bold=False)
        list_abbr_el.addprevious(new_p)
    print(f"Inserted {len(new_entries)} new figure entries")

# ---- 3. Replace List of Tables (also has placeholder entries) ----
paras = list_body_paragraphs()
LIST_TBL = find_anchor(paras, r"^LIST OF TABLES\s*$")
LIST_FIG = find_anchor(paras, r"^LIST OF FIGURES\s*$")
if LIST_TBL and LIST_FIG:
    # Find a template paragraph between them
    tpl = None
    for li, el, txt in paras:
        if LIST_TBL[0] < li < LIST_FIG[0] and txt:
            tpl = el
            break
    if tpl is None:
        tpl = LIST_TBL[1]
    to_del = [el for li, el, txt in paras if LIST_TBL[0] < li < LIST_FIG[0]]
    for el in to_del:
        body.remove(el)
    print(f"Cleared {len(to_del)} old List-of-Tables entries")
    # Updated table list — old Ch 5 tables that contained PostgreSQL/Prisma/REST routes are gone.
    new_tables = [
        "Table 3.1. Key statistics of the VSL400 dataset",
        "Table 3.2. Baseline models considered on VSL400",
        "Table 3.3. Cross-view Top-1 / Top-5 accuracy on VSL400",
        "Table 4.1. SPOTER training configuration on VSL400",
        "Table 4.2. Top-1 and Top-5 accuracy of the trained SPOTER model on VSL400 (percent)",
    ]
    list_fig_el = LIST_FIG[1]
    for entry in new_tables:
        new_p = make_p_like(tpl, entry, bold=False)
        list_fig_el.addprevious(new_p)
    print(f"Inserted {len(new_tables)} new table entries")

doc.save(PATH)
print(f"✓ Saved {PATH}")
