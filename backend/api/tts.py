from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()

@router.post("/tts")
async def tts():
    return JSONResponse(status_code=501, content={"error": "Not implemented — Phase 5"})
