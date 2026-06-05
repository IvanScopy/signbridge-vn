// Auth API client — talks to the existing FastAPI auth endpoints (backend/api/auth.py).
// Kept separate from lib/api.ts on purpose; the translation pipeline must not import auth.
const API_BASE = 'http://localhost:8000'

export type AuthUser = {
  id: string
  email: string
  ten: string
  created_at: string | null
}

type LoginResponse = { access_token: string; token_type: string }

// Pull FastAPI's {detail: "..."} message out of an error response, with a fallback.
async function readError(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => null)
  if (body && typeof body.detail === 'string') return body.detail
  return fallback
}

// POST /auth/register — create a new account. Throws on failure (e.g. email already used).
export async function registerUser(input: {
  email: string
  ten: string
  password: string
}): Promise<void> {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    throw new Error(await readError(res, 'Đăng ký không thành công. Vui lòng thử lại.'))
  }
}

// POST /auth/login — returns a bearer access token. Throws on bad credentials.
export async function loginUser(input: {
  email: string
  password: string
}): Promise<string> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    throw new Error(await readError(res, 'Email hoặc mật khẩu không đúng.'))
  }
  const data: LoginResponse = await res.json()
  return data.access_token
}

// GET /auth/me — fetch the current user's profile using a bearer token.
export async function fetchMe(token: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error(await readError(res, 'Không lấy được thông tin tài khoản.'))
  }
  return res.json()
}
