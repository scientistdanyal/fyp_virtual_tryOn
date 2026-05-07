// In dev, route API calls through /api proxy to avoid clashing with SPA routes.
const BASE = import.meta.env.VITE_API_URL || "/api"

/** Use for guarded static URLs (e.g. try-on uploads) so Vite proxy applies in dev. */
export const API_PUBLIC_PREFIX = import.meta.env.VITE_API_URL || "/api"

export async function fetchAuthedBlobUrl(relativePath) {
  const token = getToken()
  const headers = {}
  if (token) headers["Authorization"] = `Bearer ${token}`
  const res = await fetch(`${API_PUBLIC_PREFIX}${relativePath}`, { headers })
  if (!res.ok) throw new Error("Failed to load image")
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}

/** Build `/tryon/image/<filename>` for an API file path from the try-on response. */
export function tryonImageRelativePath(resultPath) {
  if (!resultPath) return null
  const name = resultPath.split("/").pop()
  return name ? `/tryon/image/${name}` : null
}

function getToken() {
  return localStorage.getItem("fm_token")
}

function clearSession() {
  localStorage.removeItem("fm_token")
  localStorage.removeItem("fm_user")
  window.dispatchEvent(new Event("fm_session_expired"))
}

async function request(path, { method = "GET", body, form } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers["Authorization"] = `Bearer ${token}`

  let fetchBody
  if (form) {
    fetchBody = form // FormData — no Content-Type header (browser sets boundary)
  } else if (body) {
    headers["Content-Type"] = "application/json"
    fetchBody = JSON.stringify(body)
  }

  const res = await fetch(`${BASE}${path}`, { method, headers, body: fetchBody })

  if (res.status === 204) return null
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  if (!res.ok) {
    if (res.status === 401) clearSession()
    throw Object.assign(new Error(data?.detail || "Request failed"), { status: res.status, data })
  }
  return data
}

export const api = {
  get:   (path)         => request(path),
  post:  (path, body)   => request(path, { method: "POST",  body }),
  patch: (path, body)   => request(path, { method: "PATCH", body }),
  del:   (path)         => request(path, { method: "DELETE" }),
  form:  (path, form)   => request(path, { method: "POST",  form }),
}
