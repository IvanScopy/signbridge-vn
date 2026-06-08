import time
import tempfile
import os
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool

from services.pose_service import extract_pose
from services.spoter_service import predict_gloss

router = APIRouter()

MAX_UPLOAD_BYTES = 50 * 1024 * 1024  # 50 MB — reject to prevent OOM on 4GB GPU


@router.post("/sign-to-text")
async def sign_to_text(video: UploadFile = File(...)):
    """
    Accept a webm video clip, run MediaPipe → SPOTER inference, return top-K gloss predictions.

    Request: multipart/form-data, field name "video", content-type video/webm.
    Response: { gloss: str, top_k: [[gloss, confidence], ...], latency_ms: int }
    """
    t_start = time.time()

    try:
        content = await video.read()
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"Failed to read upload: {e}"})

    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Upload too large ({len(content)} bytes). Max is {MAX_UPLOAD_BYTES} bytes (50 MB).",
        )

    # Preserve the uploaded file's real extension so the decoder picks the right
    # container (webcam recordings are .webm; uploaded clips may be .mp4/.mov).
    suffix = os.path.splitext(video.filename or "")[1].lower()
    if suffix not in (".webm", ".mp4", ".mov", ".m4v", ".avi", ".mkv"):
        suffix = ".webm"

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(content)
            tmp_path = tmp.name

        # Offload blocking CPU/GPU work off the event loop so one inference
        # doesn't freeze the whole server for several seconds.
        tensor = await run_in_threadpool(extract_pose, tmp_path)
        result = await run_in_threadpool(predict_gloss, tensor, 5)

    except RuntimeError as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
    except Exception as e:
        print(f"[sign_to_text] Unexpected error: {e}")
        return JSONResponse(status_code=500, content={"error": f"Internal error: {e}"})
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)

    latency_ms = int((time.time() - t_start) * 1000)

    return {
        "gloss": result["gloss"],
        "top_k": result["top_k"],
        "latency_ms": latency_ms,
    }
