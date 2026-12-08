/* Small API client. Every call fails softly so the storefront still works
   when the backend is not running (e.g. when opened directly from file://). */
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function api(path, options = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) })

/* Non-blocking helpers used by the UI. They never throw and never slow down
   the visitor if the backend is offline. */
export function logEnquiry(payload) {
  return post('/api/enquiries', payload).catch(() => null)
}
export function logContact(payload) {
  return post('/api/contact', payload).catch(() => null)
}
export function logNewsletter(email) {
  return post('/api/newsletter', { email }).catch(() => null)
}
export function syncAuth(payload, mode) {
  return post(`/api/auth/${mode}`, payload).catch(() => null)
}
