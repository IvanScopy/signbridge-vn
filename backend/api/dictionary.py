import re
from fastapi import APIRouter, Body, Depends, HTTPException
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
def text_to_signs(text: str = Body(..., embed=True), db: Session = Depends(get_db)):
    """
    Tokenize Vietnamese text and look up each token in the signs table (prefer region='B', fall back to any region).
    Returns { tokens: [{ word, videoUrl|null }], unmatched: [str] }.
    """
    # Step 1: lowercase (Python str.lower() preserves Vietnamese diacritics)
    cleaned = text.lower()
    # Step 2: strip punctuation — keep Unicode word chars and spaces; remove ,.!?;:"' etc.
    cleaned = re.sub(r'[^\w\s]', '', cleaned)
    # Step 3: split on whitespace
    tokens = cleaned.split()

    result_tokens = []
    unmatched = []

    for word in tokens:
        # Prefer a B-region sign; fall back to any region so common vocabulary
        # (e.g. "chào") that has no region still matches instead of going unmatched.
        sign = db.query(Sign).filter(
            Sign.vietnamese_text == word,
            Sign.region == 'B'
        ).first()
        if sign is None:
            sign = db.query(Sign).filter(Sign.vietnamese_text == word).first()

        video_url = sign.video_url if sign else None
        result_tokens.append({"word": word, "videoUrl": video_url})
        if video_url is None:
            unmatched.append(word)

    return {"tokens": result_tokens, "unmatched": unmatched}
