import os
import time
import tempfile

from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool

from services.whisper_service import transcribe

router = APIRouter()

MAX_AUDIO_SIZE = 52_428_800  # 50 MB — same cap as sign endpoint (prevents OOM on 4GB GPU)

@router.post("/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...)):
    """
    Accept a Vietnamese audio blob (webm/opus or wav).
    Transcribe with PhoWhisper-small. Return { text, latency_ms }.
    First call will be slow (~5-10s) while PhoWhisper loads; subsequent calls are fast.
    """
    # Check file size before reading — reject oversized uploads
    contents = await audio.read()
    if len(contents) > MAX_AUDIO_SIZE:
        raise HTTPException(status_code=413, detail="Audio file exceeds 50MB limit")

    # Write to tempfile so whisper_service can read it by path
    tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp_path = tmp.name
    try:
        tmp.write(contents)
        tmp.close()

        t0 = time.time()
        # Offload PhoWhisper (blocking) off the event loop so transcription
        # doesn't freeze the whole server.
        text = await run_in_threadpool(transcribe, tmp_path)
        latency_ms = int((time.time() - t0) * 1000)

        return {"text": text, "latency_ms": latency_ms}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
    finally:
        # Always clean up the tempfile, even on error
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
