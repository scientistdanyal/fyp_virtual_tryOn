// Empty string → Vite proxy handles routing in dev; set VITE_API_URL for production
const BASE = import.meta.env.VITE_API_URL || ""

function getToken() {
  return localStorage.getItem("fm_token")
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
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data?.detail || "Request failed"), { status: res.status, data })
  return data
}

export const api = {
  get:   (path)         => request(path),
  post:  (path, body)   => request(path, { method: "POST",  body }),
  patch: (path, body)   => request(path, { method: "PATCH", body }),
  del:   (path)         => request(path, { method: "DELETE" }),
  form:  (path, form)   => request(path, { method: "POST",  form }),
}
