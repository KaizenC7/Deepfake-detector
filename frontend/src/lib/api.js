/**
 * api.js — All backend calls matched to the real RawNetLite backend.
 *
 * Real /predict response shape:
 * { filename, label, is_fake, confidence, fake_prob, real_prob }
 */

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

async function request(url, options = {}) {
  const res = await fetch(url, options)
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try { const b = await res.json(); detail = b.detail || b.message || detail } catch {}
    const err = new Error(detail)
    err.status = res.status
    throw err
  }
  return res.json()
}

// ── Audio ──────────────────────────────────────────────────────────────────
export async function checkAudioHealth() {
  return request(`${BASE}/health`)
}

export async function predictAudio(file) {
  const form = new FormData()
  form.append('file', file, file.name)
  return request(`${BASE}/predict`, { method: 'POST', body: form })
}

export async function getAudioModelInfo() {
  try { return await request(`${BASE}/model/info`) }
  catch (e) { if (e.status === 404) return null; throw e }
}

export async function startTraining(opts = {}) {
  return request(`${BASE}/train`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(opts),
  })
}

export async function getTrainingStatus() {
  return request(`${BASE}/train/status`)
}

// ── Image ──────────────────────────────────────────────────────────────────
export async function checkImageHealth() {
  try { return await request(`${BASE}/image/health`) }
  catch { return { status: 'error', model_loaded: false } }
}

export async function predictImage(file) {
  const form = new FormData()
  form.append('file', file, file.name)
  return request(`${BASE}/image/predict`, { method: 'POST', body: form })
}

export async function getImageModelInfo() {
  try { return await request(`${BASE}/image/model/info`) }
  catch (e) { if (e.status === 404 || e.status === 501) return null; throw e }
}
