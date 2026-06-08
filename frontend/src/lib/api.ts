const API_BASE = 'http://localhost:8000'

// Prediction shape returned by /api/sign-to-text
export type Prediction = { gloss: string; confidence: number }

export type SignToTextResponse = {
  gloss: string
  top_k: [string, number][]  // list of [gloss_name, confidence_float]
  latency_ms: number
}

// POST a recorded sign video blob to the backend.
// field name must be "video" — backend expects UploadFile named "video".
export async function postSignToText(blob: Blob): Promise<SignToTextResponse> {
  const form = new FormData()
  form.append('video', blob, 'recording.webm')
  const res = await fetch(`${API_BASE}/api/sign-to-text`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
    throw new Error(err.detail || err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

// POST top-1 gloss text to /api/tts and return an audio object URL for playback.
// Returns blob URL on 200; null on 501 (pre-Phase-5 stub), 503 (no cached mp3), or any error.
export async function postTts(text: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (res.ok) {
      const audioBlob = await res.blob()
      return URL.createObjectURL(audioBlob)
    }
    if (res.status === 501) {
      console.warn('[api.postTts] /api/tts returned 501 — Phase 5 backend not deployed. Skipping audio.')
      return null
    }
    if (res.status === 503) {
      console.warn('[api.postTts] /api/tts returned 503 — no cached mp3 for this text. Skipping audio.')
      return null
    }
    console.warn('[api.postTts] Unexpected status:', res.status)
    return null
  } catch (err) {
    console.error('[api.postTts] Fetch failed:', err)
    return null
  }
}

export type SpeechToTextResponse = {
  text: string
  latency_ms: number
}

export type SignToken = {
  word: string
  videoUrl: string | null
}

export type TextToSignsResponse = {
  tokens: SignToken[]
  unmatched: string[]
}

export async function postSpeechToText(blob: Blob): Promise<SpeechToTextResponse> {
  const form = new FormData()
  form.append('audio', blob, 'recording.webm')
  const res = await fetch(`${API_BASE}/api/speech-to-text`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const errBody = await res.text().catch(() => 'unknown error')
    throw new Error(`/api/speech-to-text returned ${res.status}: ${errBody}`)
  }
  return res.json()
}

// A dictionary entry returned by GET /api/dictionary (one card per word).
export type DictEntry = {
  slug: string
  vietnameseText: string
  category: string
  videoUrl: string
}

// Fetch dictionary entries from the real signs DB. Optional search + category filter.
export async function fetchDictionary(q = '', category = ''): Promise<DictEntry[]> {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  const res = await fetch(`${API_BASE}/api/dictionary?${params}`)
  if (!res.ok) {
    const errBody = await res.text().catch(() => 'unknown error')
    throw new Error(`/api/dictionary returned ${res.status}: ${errBody}`)
  }
  return res.json()
}

export async function postTextToSigns(text: string): Promise<TextToSignsResponse> {
  const res = await fetch(`${API_BASE}/api/text-to-signs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) {
    const errBody = await res.text().catch(() => 'unknown error')
    throw new Error(`/api/text-to-signs returned ${res.status}: ${errBody}`)
  }
  return res.json()
}
