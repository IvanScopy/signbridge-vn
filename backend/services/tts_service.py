import asyncio
import csv
import hashlib
from pathlib import Path

import edge_tts

# Resolve relative to this file so uvicorn can launch from any cwd.
_GLOSS_CSV = Path(__file__).resolve().parents[2] / "models" / "spoter" / "demo_final" / "data" / "gloss.csv"

GLOSS_TO_ID: dict[str, str] = {}
with open(_GLOSS_CSV, newline="", encoding="utf-8") as _f:
    _reader = csv.reader(_f)
    _rows = list(_reader)
    if _rows and _rows[0] and not _rows[0][0].strip().isdigit():
        _rows = _rows[1:]
    for _row in _rows:
        if len(_row) >= 2:
            _name = _row[1].strip()
            _id = _row[0].strip()
            if _name and _id:
                GLOSS_TO_ID[_name.lower()] = _id
print(f"[tts_service] Loaded {len(GLOSS_TO_ID)} gloss mappings from gloss.csv")

CACHE_DIR = Path(__file__).parent.parent / "static" / "tts_cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)


def synthesize(text: str) -> bytes | None:
    async def _generate() -> bytes:
        buf = bytearray()
        async for chunk in edge_tts.Communicate(text, "vi-VN-HoaiMyNeural").stream():
            if chunk["type"] == "audio":
                buf.extend(chunk["data"])
        return bytes(buf)

    try:
        return asyncio.run(_generate())
    except Exception as e:
        print(f"[tts_service] edge-tts failed for '{text}': {e}")
        return None


def get_cached_mp3(text: str) -> bytes | None:
    key = text.strip().lower()
    class_id = GLOSS_TO_ID.get(key)
    if class_id is not None:
        cache_path = CACHE_DIR / f"{class_id}.mp3"
    else:
        hash_prefix = hashlib.sha256(text.encode()).hexdigest()[:8]
        cache_path = CACHE_DIR / f"{hash_prefix}.mp3"
    if cache_path.exists():
        print(f"[tts_service] Cache hit for '{text}' -> {cache_path.name}")
        return cache_path.read_bytes()
    print(f"[tts_service] Cache miss for '{text}'")
    return None
