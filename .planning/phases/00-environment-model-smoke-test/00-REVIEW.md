---
phase: 00-environment-model-smoke-test
reviewed: 2026-05-25T00:00:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - backend/requirements.txt
  - backend/services/spoter_pkg/__init__.py
  - backend/services/spoter_pkg/modelling.py
  - backend/services/spoter_pkg/configuration.py
  - backend/services/spoter_pkg/config.json
  - scripts/phase0_smoke.py
findings:
  critical: 2
  warning: 4
  info: 3
  total: 9
status: issues_found
---

# Phase 00: Code Review Report

**Reviewed:** 2026-05-25T00:00:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the Phase 0 smoke test environment: SPOTER model package (`spoter_pkg/`) and the seven-check smoke runner (`phase0_smoke.py`). Two blockers will cause the smoke test to fail unconditionally on any machine, including defense day:

1. `config.json` ships with `id2label: null` / `label2id: null`. `SPOTERForGraphClassification.__init__` calls `len(self.label2id)` unconditionally, crashing with `TypeError: object of type 'NoneType' has no len()` before any weights are loaded. Verified by running `from_pretrained` against the actual package directory — it crashes every time.

2. `requirements.txt` omits the `av` package. `imageio.v3.imiter(..., plugin="pyav")` used in Check 4 and Check 7 requires `av` to be installed. `imageio[ffmpeg]` does **not** pull in `av`. On a fresh install from `requirements.txt`, Checks 4 and 7 fail with a plugin-not-found error.

Both blockers must be fixed before Phase 0 can pass. The remaining four warnings are real correctness/robustness defects; the three info items are low-severity and can be deferred.

---

## Critical Issues

### CR-01: `config.json` null labels crash `SPOTERForGraphClassification.__init__`

**File:** `backend/services/spoter_pkg/config.json:17-18` and `backend/services/spoter_pkg/modelling.py:106`

**Issue:** `config.json` stores `"id2label": null` and `"label2id": null`. `SPOTERConfig` preserves `None` for these fields (it assigns them directly in `__init__` rather than forwarding to `super().__init__` where `PretrainedConfig` would substitute defaults). In `SPOTERForGraphClassification.__init__` line 106:

```python
self.num_classes = len(self.label2id)   # len(None) -> TypeError
```

Both the `label2id` parameter and `config.label2id` are `None`, so neither branch of the assignment at line 104 produces a usable dict. The crash fires before safetensors weights are loaded, so the entire model is unloadable from the package directory. Confirmed by live execution: `SPOTERForGraphClassification.from_pretrained("backend/services/spoter_pkg")` raises `TypeError: object of type 'NoneType' has no len()`.

This makes Check 1 always fail, which cascades: `model` stays `None`, Check 4 raises `RuntimeError("SPOTER model not loaded")`, and Check 7 (which reads the video downloaded by Check 4) may also fail.

**Fix:** Populate `id2label` and `label2id` in `config.json` from `gloss.csv`, OR add a fallback in `__init__`:

```python
# modelling.py line 106 — add a hard fallback for the 400-class WLASL model
self.label2id = label2id if label2id is not None else config.label2id
if self.label2id is None:
    self.label2id = {str(i): i for i in range(400)}   # fallback: numeric labels
self.id2label = id2label if id2label is not None else config.id2label
if self.id2label is None:
    self.id2label = {i: str(i) for i in range(400)}
self.num_classes = len(self.label2id)  # now 400, not crash
```

The cleaner long-term fix is to regenerate `config.json` with the 400-entry label maps from `gloss.csv`, matching what the model was trained with.

---

### CR-02: `av` (PyAV) missing from `requirements.txt` — `plugin="pyav"` fails on fresh install

**File:** `backend/requirements.txt:31` and `scripts/phase0_smoke.py:112,305`

**Issue:** Both Check 4 (`_check4`, line 112) and Check 7 (`_check7`, line 305) call `iio.imiter(..., plugin="pyav")`. This requires the `av` package. `imageio[ffmpeg]` (the only imageio entry in `requirements.txt`) installs `imageio-ffmpeg`, which bundles a static ffmpeg binary for the `ffmpeg` plugin — it does **not** install `av`. On this machine `av==17.0.1` happens to be installed by some other means, but `pip install -r requirements.txt` on a clean environment will not install it. The test will fail with `imageio` plugin lookup failure or `ImportError: No module named 'av'`.

**Fix:** Add `av>=12.0.0` as an explicit, uncommented dependency:

```text
# backend/requirements.txt — replace the current imageio block with:
imageio[ffmpeg]>=2.34.0
av>=12.0.0   # required by imageio plugin="pyav" (used in Check 4 + Check 7)
```

---

## Warnings

### WR-01: Check 3 produces a false FAIL — `pose_format` has no `__version__`

**File:** `scripts/phase0_smoke.py:78`

**Issue:** `_check3` does:

```python
print(f"  pose-format version: {pose_format.__version__}")
```

`pose_format` does not expose a `__version__` attribute. This raises `AttributeError`, which the outer `check()` wrapper catches and records as `("FAIL", ...)`. The library itself imports and works correctly — the check is testing the wrong thing. On the current machine `pose_format` is version `0.13.0` (accessible via `importlib.metadata`), but the check reports FAIL regardless.

**Fix:**

```python
def _check3():
    import pose_format
    import importlib.metadata
    version = importlib.metadata.version("pose-format")
    print(f"  pose-format version: {version}")
```

---

### WR-02: Check 7 silently depends on Check 4's video download with no guard

**File:** `scripts/phase0_smoke.py:305`

**Issue:** Check 7 reads `/tmp/smoke_test_video.mp4`, which is downloaded inside `_check4`. If Check 4 fails before the download completes (e.g., because `model is None` from a Check 1 failure, which raises `RuntimeError` immediately on line 93 without ever downloading), `/tmp/smoke_test_video.mp4` does not exist. Check 7 then fails with a confusing file-not-found or imageio error, masking the real root cause.

There is also a stale-file risk in the reverse direction: if a previous run left a corrupt `/tmp/smoke_test_video.mp4`, Check 4 skips the download (`os.path.exists` guard at line 102) and decodes a broken file silently.

**Fix:** Add an explicit guard in `_check7` and a size check on the cached file in `_check4`:

```python
# _check7 — add at the top:
if not os.path.exists("/tmp/smoke_test_video.mp4"):
    raise RuntimeError(
        "Test video not present — Check 4 must pass first to download it."
    )

# _check4 — replace the os.path.exists guard with a size check:
if not os.path.exists(local_path) or os.path.getsize(local_path) < 10_000:
    # re-download if missing or suspiciously small (truncated prior run)
    ...
```

---

### WR-03: `torch.load` called without `weights_only=True`

**File:** `backend/services/spoter_pkg/modelling.py:113`

**Issue:**

```python
state_dict = torch.load(self.config.pretrained)
```

In PyTorch >= 2.6, `torch.load` with `weights_only=None` (the default) raises a `FutureWarning` and may change behavior in future versions. More importantly, `weights_only=False` allows arbitrary pickle deserialization, which is a code-execution risk if `pretrained` ever points to an untrusted file. For a thesis project loading a known `.pt` file this is low exploitability, but it will produce noisy warnings at runtime on the installed torch 2.11.

**Fix:**

```python
state_dict = torch.load(self.config.pretrained, weights_only=True)
```

If the `.pt` file contains non-tensor objects (e.g., numpy arrays), use `weights_only=False` explicitly with a comment explaining why, so the intent is clear.

---

### WR-04: `model.safetensors` contains 110 profiling artifact tensors

**File:** `backend/services/spoter_pkg/model.safetensors` (binary — non-source)

**Issue:** The safetensors file contains 110 keys of the form `model.total_ops`, `model.*.total_ops`, `model.*.total_params` — these are `thop` (torch profiler) metadata that were left attached to the model's submodules during a profiling run and accidentally saved. When `PreTrainedModel.from_pretrained` loads the file, it will emit a `UserWarning` about unexpected keys in the state dict for every one of these 110 entries. The 189 real parameter keys load correctly and the model weights are intact, but the warnings clutter output and could confuse future debugging.

**Fix:** Regenerate `model.safetensors` after stripping the profiling keys before saving:

```python
# One-time cleanup script (not production code)
from safetensors.torch import load_file, save_file
sd = load_file("model.safetensors")
clean = {k: v for k, v in sd.items()
         if "total_ops" not in k and "total_params" not in k}
save_file(clean, "model.safetensors")
```

---

## Info

### IN-01: Mutable default argument `SPOTERConfig()` in two `__init__` signatures

**File:** `backend/services/spoter_pkg/modelling.py:12,99`

**Issue:** Both `SPOTERFeatureExtractor.__init__` (line 12) and `SPOTERForGraphClassification.__init__` (line 99) use `config: SPOTERConfig = SPOTERConfig()` as a default argument. In Python, this default is evaluated once at function-definition time; all calls that omit `config` share the same `SPOTERConfig` instance. If any caller mutates the config object, subsequent calls see the mutated state. Standard pattern: default to `None` and construct inside the body.

**Fix:**

```python
def __init__(self, config: SPOTERConfig = None, ...) -> None:
    if config is None:
        config = SPOTERConfig()
    super().__init__(config=config)
    ...
```

---

### IN-02: Incorrect comment for `BODY_INDICES` in Check 4

**File:** `scripts/phase0_smoke.py:124-127`

**Issue:** The comment reads:

```python
# 12 upper-body joints: nose + inner/outer eyes + ears + mouth corners
```

MediaPipe Holistic `pose_landmarks` index 11 is `left_shoulder`, not a mouth corner (indices 9=`mouth_left`, 10=`mouth_right` are the mouth corners; index 11 is already `left_shoulder`). The code uses the correct indices — only the comment is wrong — but a misleading comment will confuse anyone debugging joint-index mismatches.

**Fix:** Update comment to match the actual landmarks:

```python
# 12 upper-body joints: nose (0), eyes (1-6), ears (7-8), mouth corners (9-10), left_shoulder (11)
```

---

### IN-03: `row_embed` parameter has 50 slots; only slot 0 is ever used

**File:** `backend/services/spoter_pkg/modelling.py:61-68`

**Issue:** `self.row_embed = nn.Parameter(torch.rand(50, hidden_dim))` allocates 50 × 108 = 5,400 trainable parameters. The `pos` initializer uses only `self.row_embed[0]` (line 65). The remaining 49 rows are never read. `pos` is itself an `nn.Parameter` initialized from `row_embed[0]` at construction time — it does not update when `row_embed` updates during training. `row_embed[1:]` therefore accumulates gradients without ever contributing to the forward pass, wasting optimizer memory. This appears to be a design artifact from the original SPOTER paper's positional encoding, preserved as-is.

**Fix:** For this thesis, leave as-is (it doesn't affect correctness). If model size ever matters, replacing `row_embed` with a single-row parameter or removing it entirely would clean up the dead weight.

---

_Reviewed: 2026-05-25T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
