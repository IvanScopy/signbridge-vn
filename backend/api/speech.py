from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()

@router.post("/speech-to-text")
async def speech_to_text():
    return JSONResponse(status_code=501, content={"error": "Not implemented — Phase 3"})
