import { useEffect, useState } from "react"
import { fetchAuthedBlobUrl } from "../api/client"

/**
 * Loads a protected upload URL using the stored Bearer token (plain img src cannot send Authorization).
 * Pass relativePath like `/tryon/image/<filename>`.
 */
export function AuthImage({ relativePath, alt, style, className, fallback }) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    if (!relativePath) {
      setSrc(null)
      return undefined
    }
    let objectUrl = null
    let cancelled = false
    fetchAuthedBlobUrl(relativePath)
      .then((url) => {
        if (!cancelled) {
          objectUrl = url
          setSrc(url)
        }
      })
      .catch(() => {
        if (!cancelled) setSrc(null)
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [relativePath])

  if (!relativePath) return fallback ?? null
  if (!src) return fallback ?? <div style={{ ...style, background: "var(--surface-2)" }} aria-hidden />
  return <img src={src} alt={alt || ""} style={style} className={className} />
}
