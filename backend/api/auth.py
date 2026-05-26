import os
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel
from sqlalchemy.orm import Session

from db.database import get_db
from db.models import User

def _load_secret_key() -> str:
    # Production: JWT_SECRET env var wins. Dev/demo: persist a unique random
    # secret to a gitignored file so the signing key is never a known value
    # baked into the repo (would allow trivial token forgery) and never the
    # same across installs. Survives reloads so tokens stay valid in a session.
    env = os.environ.get("JWT_SECRET")
    if env:
        return env
    key_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".jwt_secret"))
    if os.path.exists(key_file):
        return open(key_file).read().strip()
    secret = secrets.token_urlsafe(32)
    with open(key_file, "w") as f:
        f.write(secret)
    return secret


SECRET_KEY = _load_secret_key()
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer_scheme = HTTPBearer()


class RegisterRequest(BaseModel):
    email: str
    ten: str       # "Tên hiển thị" — display name
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Token không hợp lệ hoặc đã hết hạn")
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=401, detail="Token không hợp lệ hoặc đã hết hạn")
    return user


router = APIRouter()


@router.post("/auth/register", status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Đăng ký không thành công")
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing is not None:
        raise HTTPException(status_code=400, detail="Đăng ký không thành công")
    password_hash = pwd_context.hash(payload.password)
    user = User(email=payload.email, ten=payload.ten, password_hash=password_hash)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "Đăng ký thành công", "id": user.id}


@router.post("/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if user is None or not pwd_context.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không đúng")
    token = create_access_token(user.id)
    return {"access_token": token, "token_type": "bearer"}


@router.post("/auth/logout")
def logout():
    return {"message": "Đăng xuất thành công"}


@router.get("/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "ten": current_user.ten,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }
