/**
 * Resolve image URL from backend (e.g. /api/files/xxx) to a full URL
 * so img src works when API is on another origin or behind proxy.
 */
export function resolveImageUrl(url) {
  if (!url || typeof url !== 'string') return url
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  let apiBase = ''
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) {
    apiBase = String(import.meta.env.VITE_API_BASE_URL).replace(/\/api\/?$/, '')
  } else if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
    // Dev: default to backend so image requests go to backend (dashboard proxy may not apply to img src)
    apiBase = 'http://localhost:8080'
  } else if (typeof window !== 'undefined') {
    apiBase = window.location.origin
  }
  const path = url.startsWith('/') ? url : `/${url}`
  return apiBase ? apiBase + path : path
}

export function resolveImageUrls(urls) {
  if (!Array.isArray(urls) || urls.length === 0) return []
  return urls.map(resolveImageUrl).filter(Boolean)
}
