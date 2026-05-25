from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()

@router.post("/text-to-signs")
async def text_to_signs():
    return JSONResponse(status_code=501, content={"error": "Not implemented — Phase 3"})

@router.get("/dictionary/{slug}")
async def get_dictionary_entry(slug: str):
    return JSONResponse(status_code=501, content={"error": "Not implemented — Phase 3"})
