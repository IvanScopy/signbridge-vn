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
// Returns null on 501 (Phase 5 stub) or any error — caller shows "(TTS chua san sang)" label.
export async function postTts(text: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (res.status === 501) {
      // TTS endpoint is a stub until Phase 5 — degrade gracefully.
      console.warn('[api.postTts] /api/tts returned 501 — TTS not yet implemented (Phase 5). Skipping audio.')
      return null
    }
    if (!res.ok) {
      console.error('[api.postTts] Unexpected error:', res.status)
      return null
    }
    // Backend streams audio/mpeg — create a blob URL for the <audio> element.
    const audioBlob = await res.blob()
    return URL.createObjectURL(audioBlob)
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
  const res = await fetch('http://localhost:8000/api/speech-to-text', {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const errBody = await res.text().catch(() => 'unknown error')
    throw new Error(`/api/speech-to-text returned ${res.status}: ${errBody}`)
  }
  return res.json()
}

export async function postTextToSigns(text: string): Promise<TextToSignsResponse> {
  const res = await fetch('http://localhost:8000/api/text-to-signs', {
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
