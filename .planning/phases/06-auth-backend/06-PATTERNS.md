# Phase 6: Auth Backend - Pattern Map

**Mapped:** 2026-05-26
**Files analyzed:** 5 (2 new, 3 modified)
**Analogs found:** 5 / 5

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/api/auth.py` | router | request-response | `backend/api/dictionary.py` | exact |
| `backend/db/models.py` | model | CRUD | `backend/db/models.py` itself (Sign) | exact — add to file |
| `backend/db/database.py` | config/db | CRUD | `backend/db/database.py` itself | exact — one-line change |
| `backend/main.py` | app entrypoint | request-response | `backend/main.py` itself | exact — additive changes |
| `backend/requirements.txt` | config | — | `backend/requirements.txt` itself | exact — append only |

---

## Pattern Assignments

### `backend/api/auth.py` (router, request-response)

**Analog:** `backend/api/dictionary.py`

**Imports pattern** (`backend/api/dictionary.py` lines 1–7):
```python
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy.orm import Session

from db.database import get_db
from db.models import Sign

router = APIRouter()
```
Mirror this exactly; swap `Sign` for `User` and add `status` imports:
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from db.database import get_db
from db.models import User

router = APIRouter()
```
Add auth-specific imports above (passlib, jose/jwt, datetime, os) — see Shared Patterns below.

**DB query pattern** (`backend/api/dictionary.py` lines 11–15):
```python
def get_dictionary_entry(slug: str, db: Session = Depends(get_db)):
    sign = db.query(Sign).filter(Sign.slug == slug).first()
    if sign is None:
        raise HTTPException(status_code=404, detail=f"Slug '{slug}' not found")
```
Mirror for user lookup:
```python
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    # Do NOT reveal which field was wrong (AUTH-08): always raise the same error
    if user is None or not pwd_context.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không đúng")
```

**POST handler with Body pattern** (`backend/api/dictionary.py` lines 29–30):
```python
@router.post("/text-to-signs")
def text_to_signs(text: str = Body(..., embed=True), db: Session = Depends(get_db)):
```
For auth, use Pydantic request bodies (BaseModel) instead of bare Body — more idiomatic for multi-field payloads:
```python
from pydantic import BaseModel, EmailStr

class RegisterRequest(BaseModel):
    email: str
    ten: str       # display name ("Tên hiển thị")
    password: str

@router.post("/auth/register", status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    ...
```

**Error response pattern** (`backend/api/speech.py` lines 38–40):
```python
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
```
For auth, raise `HTTPException` (consistent with dictionary.py) rather than `JSONResponse`. Keep error messages generic per AUTH-07/08 — never expose which field caused the failure:
```python
raise HTTPException(status_code=400, detail="Đăng ký không thành công")
```

---

### `backend/db/models.py` (model, CRUD — additive change)

**Analog:** `backend/db/models.py` — Sign model (lines 1–20, the whole file)

**Existing imports pattern** (lines 1):
```python
from sqlalchemy import Column, Integer, String, Text, Index
from db.database import Base
```
Add `DateTime` to the import; `func` from `sqlalchemy.sql`:
```python
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from db.database import Base
```

**Existing model structure** (lines 4–20):
```python
class Sign(Base):
    __tablename__ = "signs"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    slug          = Column(String(100), unique=True, nullable=False)
    vietnamese_text = Column(String(200), nullable=False)
    ...
```
Mirror exactly for User. Minimal schema per Claude's-discretion default:
```python
class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    email         = Column(String(254), unique=True, nullable=False)
    ten           = Column(String(100), nullable=False)   # display name "Tên hiển thị"
    password_hash = Column(String(200), nullable=False)   # bcrypt digest; NEVER returned in responses
    created_at    = Column(DateTime, server_default=func.now())
```
No `__table_args__` needed unless a secondary index is required; `unique=True` on `email` already creates an implicit index. Keep style consistent with Sign: aligned column assignments, inline comment for non-obvious fields.

---

### `backend/db/database.py` (config/db — one-line change)

**Analog:** `backend/db/database.py` itself — `create_tables()` function (lines 26–29):
```python
def create_tables():
    """Called once at startup. Creates signs table if it does not exist. No-op if already exists."""
    from db.models import Sign  # noqa: F401 — import triggers model registration with Base
    Base.metadata.create_all(bind=engine)
```
Add exactly one import line so `User` registers with `Base` before `create_all`:
```python
def create_tables():
    """Called once at startup. Creates signs table if it does not exist. No-op if already exists."""
    from db.models import Sign  # noqa: F401 — import triggers model registration with Base
    from db.models import User  # noqa: F401 — registers users table with Base
    Base.metadata.create_all(bind=engine)
```
Do NOT change the docstring, the engine binding, or any other line (surgical change per CLAUDE.md §3).

---

### `backend/main.py` (app entrypoint — additive changes)

**Analog:** `backend/main.py` itself — router registration block (lines 1–9, 25–28) and CORS block (lines 17–23).

**Existing router import + include pattern** (lines 3–4, 25–28):
```python
from api.sign import router as sign_router
from api.speech import router as speech_router
...
app.include_router(sign_router, prefix="/api")
app.include_router(speech_router, prefix="/api")
```
Add one import and one include in the same style:
```python
from api.auth import router as auth_router
...
app.include_router(auth_router, prefix="/api")
```

**Existing CORS block** (lines 16–23):
```python
# CORS — only allow the Vite dev server. Credentials=False (no auth in this project).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    allow_credentials=False,
)
```
Update `allow_origins` to include both origins; update the comment to drop "no auth":
```python
# CORS — allow Vite dev servers. Credentials=False; JWT sent via Authorization header instead.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    allow_credentials=False,
)
```
Note: per D-02, `allow_headers=["*"]` already covers `Authorization` — no additional change needed.

---

### `backend/requirements.txt` (config — append only)

**Analog:** `backend/requirements.txt` itself — existing section structure (lines 1–48).

**Existing section pattern** (lines 43–44):
```
# --- Database ---
sqlalchemy>=2.0.0
```
Append a new section after the last entry, matching the existing `# --- Noun ---` comment style:
```
# --- Auth ---
passlib[bcrypt]>=1.7.4
python-jose[cryptography]>=3.3.0
```
`python-jose` is chosen (over `pyjwt`) because it provides the full `jose.jwt` API (sign + decode + expiry) in one import with no extra crypto wiring.

---

## Shared Patterns

### Password hashing (passlib)
**Apply to:** `backend/api/auth.py` — register (hash on write) and login (verify on read)
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hash at registration:
password_hash = pwd_context.hash(payload.password)

# Verify at login:
if not pwd_context.verify(payload.password, user.password_hash):
    raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không đúng")
```

### JWT issuance and verification
**Apply to:** `backend/api/auth.py` — login (issue), me (verify)
```python
import os
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError

SECRET_KEY = os.environ.get("JWT_SECRET", "change-me-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7   # Claude's-discretion default; no refresh token

def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user_id(token: str) -> int:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return int(payload["sub"])
    except JWTError:
        raise HTTPException(status_code=401, detail="Token không hợp lệ hoặc đã hết hạn")
```

### Bearer token extraction dependency
**Apply to:** `backend/api/auth.py` — `GET /api/auth/me`
```python
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

bearer_scheme = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    user_id = get_current_user_id(credentials.credentials)
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=401, detail="Token không hợp lệ hoặc đã hết hạn")
    return user
```

### DB session dependency
**Source:** `backend/db/database.py` lines 18–24 — `get_db()`
**Apply to:** `backend/api/auth.py` — all endpoints that touch the DB
```python
from db.database import get_db
...
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
```
Identical pattern to `backend/api/dictionary.py` lines 5, 11. No change to `get_db` itself.

### Generic error messages (AUTH-07/08)
**Apply to:** `backend/api/auth.py` — register, login
- Duplicate email → `400, "Đăng ký không thành công"` (do not say "email already exists")
- Wrong credentials → `401, "Email hoặc mật khẩu không đúng"` (same message whether email is wrong or password is wrong)
- This is enforced by always checking `user is None or not pwd_context.verify(...)` in a single branch.

### Password length validation (AUTH-06)
**Apply to:** `backend/api/auth.py` — register endpoint
```python
if len(payload.password) < 8:
    raise HTTPException(status_code=400, detail="Đăng ký không thành công")
```
Do not return a specific "password too short" message (AUTH-08 generic error rule); fail silently with the same generic message. The 8-character minimum comes from the design artboard placeholder "Tối thiểu 8 ký tự".

---

## No Analog Found

No files fall into this category. All five files have direct analogs in the existing codebase.

---

## Metadata

**Analog search scope:** `backend/api/`, `backend/db/`, `backend/main.py`, `backend/requirements.txt`
**Files read:** 7 (models.py, database.py, main.py, dictionary.py, speech.py, requirements.txt, CONTEXT.md)
**Pattern extraction date:** 2026-05-26
