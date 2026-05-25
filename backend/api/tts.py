from fastapi import APIRouter
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel

from services.tts_service import synthesize, get_cached_mp3

router = APIRouter()


class TtsRequest(BaseModel):
    text: str


@router.post("/tts")
async def tts(req: TtsRequest):
    # synthesize() calls asyncio.run() internally — keep it off the FastAPI event loop.
    audio_bytes = await run_in_threadpool(synthesize, req.text)
    if audio_bytes is None:
        audio_bytes = await run_in_threadpool(get_cached_mp3, req.text)
    if audio_bytes is None:
        return JSONResponse(
            status_code=503,
            content={"error": "TTS unavailable — edge-tts failed and no cached mp3 found for this text"},
        )
    return Response(content=audio_bytes, media_type="audio/mpeg")
