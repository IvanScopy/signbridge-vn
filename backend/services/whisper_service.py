import torch
from transformers import pipeline

# Module-level cache. None until first call to transcribe().
_pipe = None

def _load_pipeline():
    """Load PhoWhisper-small once and cache it. fp16 on GPU, fp32 on CPU fallback."""
    global _pipe
    if _pipe is not None:
        return _pipe
    try:
        # Try GPU with float16 first (RTX 3050, CUDA device 0)
        _pipe = pipeline(
            "automatic-speech-recognition",
            model="vinai/PhoWhisper-small",
            torch_dtype=torch.float16,
            device=0,
        )
        print("[whisper_service] PhoWhisper-small loaded on GPU (fp16)")
    except Exception as e:
        # CUDA OOM or no CUDA — fall back to CPU with float32
        print(f"[whisper_service] GPU load failed ({e}), falling back to CPU (fp32)")
        _pipe = pipeline(
            "automatic-speech-recognition",
            model="vinai/PhoWhisper-small",
            torch_dtype=torch.float32,
            device=-1,
        )
        print("[whisper_service] PhoWhisper-small loaded on CPU (fp32)")
    return _pipe

def transcribe(audio_path: str) -> str:
    """Transcribe a Vietnamese audio file. Returns the transcription string."""
    pipe = _load_pipeline()
    result = pipe(audio_path)
    # transformers pipeline returns {"text": "...", ...}
    return result["text"].strip()
