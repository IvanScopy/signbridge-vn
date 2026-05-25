import csv
import os
import torch
from services.spoter_pkg.modelling import SPOTERForGraphClassification

# Module-level singletons — initialized on first call, not at import time.
# This keeps `uvicorn --reload` fast (no 5-second model load at startup).
_model = None
_glosses = {}  # int id -> str name


def _load_model():
    global _model
    if _model is None:
        print("[spoter_service] Loading SPOTER model from services/spoter_pkg ...")
        _model = SPOTERForGraphClassification.from_pretrained("services/spoter_pkg")
        _model.eval()
        print("[spoter_service] SPOTER model loaded.")
    return _model


def _load_glosses():
    global _glosses
    if not _glosses:
        here = os.path.dirname(os.path.abspath(__file__))
        gloss_path = os.path.join(here, "..", "..", "models", "spoter", "demo_final", "data", "gloss.csv")
        gloss_path = os.path.normpath(gloss_path)
        with open(gloss_path, newline="", encoding="utf-8") as f:
            reader = csv.reader(f)
            for row in reader:
                if len(row) >= 2:
                    try:
                        _glosses[int(row[0])] = row[1].strip()
                    except ValueError:
                        pass
        print(f"[spoter_service] Loaded {len(_glosses)} gloss names from CSV.")
    return _glosses


def predict_gloss(tensor: torch.Tensor, top_k: int = 5) -> dict:
    """
    Run SPOTER inference on a pose tensor and return top-K predictions.

    Args:
        tensor: shape (1, T, 54, 2) — output of pose_service.extract_pose()
        top_k: number of top predictions to return (default 5)

    Returns:
        {
          "gloss": str,                          # rule-based assembled top-1 (capitalize + period)
          "top_k": [[gloss_name, confidence], …] # list of length top_k
        }
    """
    model = _load_model()
    glosses = _load_glosses()

    with torch.no_grad():
        out = model(poses=tensor)

    logits = out.logits
    if logits.dim() > 1 and logits.shape[0] > 1:
        logits = logits[-1]
    else:
        logits = logits.squeeze(0)

    probs = torch.softmax(logits, dim=-1)
    top_k_vals, top_k_idx = torch.topk(probs, top_k)

    top_k_list = []
    for val, idx in zip(top_k_vals.tolist(), top_k_idx.tolist()):
        name = glosses.get(idx, f"gloss_{idx}")
        top_k_list.append([name, round(val, 4)])

    top1_name = top_k_list[0][0] if top_k_list else ""
    if top1_name:
        assembled = top1_name[0].upper() + top1_name[1:] + "."
    else:
        assembled = ""

    return {
        "gloss": assembled,
        "top_k": top_k_list,
    }
