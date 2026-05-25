from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()

@router.post("/sign-to-text")
async def sign_to_text():
    # Real implementation comes in Plan 01-02.
    # Returning 501 so /docs shows this endpoint exists but callers know it's not wired yet.
    return JSONResponse(status_code=501, content={"error": "Not implemented yet — will be wired in Plan 01-02"})
