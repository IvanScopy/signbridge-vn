from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.sign import router as sign_router
from api.speech import router as speech_router
from api.tts import router as tts_router
from api.dictionary import router as dictionary_router
from api.auth import router as auth_router
from db.database import create_tables

app = FastAPI(
    title="SignBridge VN API",
    description="Backend API for SignBridge VN — Vietnamese Sign Language recognition and translation.",
    version="0.1.0",
)

# CORS — allow Vite dev servers. Credentials=False; JWT sent via Authorization header instead.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    allow_credentials=False,
)

app.include_router(sign_router, prefix="/api")
app.include_router(speech_router, prefix="/api")
app.include_router(tts_router, prefix="/api")
app.include_router(dictionary_router, prefix="/api")
app.include_router(auth_router, prefix="/api")

@app.on_event("startup")
def on_startup():
    create_tables()

@app.get("/api/health")
def health():
    return {"status": "ok"}
