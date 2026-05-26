import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLite file lives at backend/signbridge.db.
# When uvicorn runs from backend/, the relative path resolves correctly.
DATABASE_URL = "sqlite:///signbridge.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # SQLite-specific: allows use from multiple threads
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """FastAPI dependency that yields a DB session and closes it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """Called once at startup. Creates signs table if it does not exist. No-op if already exists."""
    from db.models import Sign  # noqa: F401 — import triggers model registration with Base
    from db.models import User  # noqa: F401 — registers users table with Base
    Base.metadata.create_all(bind=engine)
