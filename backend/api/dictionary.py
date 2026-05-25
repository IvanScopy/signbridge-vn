import re
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from db.database import get_db
from db.models import Sign

router = APIRouter()

@router.get("/dictionary/{slug}")
def get_dictionary_entry(slug: str, db: Session = Depends(get_db)):
    """Return a single dictionary entry by slug. 404 if not found."""
    sign = db.query(Sign).filter(Sign.slug == slug).first()
    if sign is None:
        raise HTTPException(status_code=404, detail=f"Slug '{slug}' not found")
    return {
        "id": sign.id,
        "slug": sign.slug,
        "vietnamese_text": sign.vietnamese_text,
        "category": sign.category,
        "keywords": sign.keywords,
        "video_key": sign.video_key,
        "video_url": sign.video_url,
        "region": sign.region,
        "status": sign.status,
    }

@router.post("/text-to-signs")
async def text_to_signs():
    # Real implementation in Plan 03-02.
    return JSONResponse(status_code=501, content={"error": "Not implemented — Plan 03-02"})
