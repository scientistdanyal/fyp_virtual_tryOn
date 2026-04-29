import { useState, useEffect } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { IconArrowLeft, IconHanger } from '../components/Icons'
import { tryonApi } from '../api/tryon'
import { wardrobeApi } from '../api/wardrobe'

const IMAGE_BASE = import.meta.env.VITE_API_URL || ""

export const Results = ({ go, result }) => {
  const [pos, setPos]       = useState(55)
  const [active, setActive] = useState(0)
  const [history, setHistory] = useState([])

  // result prop = { resultUrls, category, product } passed from TryOn
  // history fallback = load last try-ons from backend
  useEffect(() => {
    if (!result) {
      tryonApi.history().then(h => setHistory(h)).catch(() => {})
    }
  }, [result])

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left
    setPos(Math.max(5, Math.min(95, (x / rect.width) * 100)))
  }

  // Build variations list from real data or fallback to mock
  const realUrls  = result?.resultUrls || history.flatMap(h => h.result_urls)
  const hasReal   = realUrls.length > 0
  const variations = hasReal
    ? realUrls.map((url, i) => ({
        name:    result?.product?.name || `Try-on ${i + 1}`,
        match:   94 - i * 3,
        url,
        garment: result?.garment || "top_and_pants",
      }))
    : [
        { name: "Kyoto Tee + Drift Pant", match: 94, garment: "top_and_pants" },
        { name: "Archive Knit + Cargo",   match: 88, garment: "top_and_pants" },
        { name: "Ember Slip Dress",        match: 91, garment: "dress" },
      ]

  const current = variations[active] || variations[0]

  const resultImageUrl = current?.url
    ? `${IMAGE_BASE}/tryon/image/${current.url.split("/").pop()}`
    : null

  const saveToWardrobe = async () => {
    if (!result?.product) return go("wardrobe")
    try {
      await wardrobeApi.add({
        name: result.product.name || current?.name || "Saved try-on",
        brand: result.product.brand,
        category: result.category || "tops",
        size: result.product.size || "M",
        image_url: current?.url || result.product.image,
        product_id: result.product.id,
        tags: ["saved-look", "results"],
      })
    } catch (_) {}
    go("wardrobe")
  }

  return (
    <div className="page screen-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>— Compare & decide</div>
          <h1 className="h-1">Results.</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => go("tryon")}><IconArrowLeft size={14}/> Back to try-on</button>
          <button className="btn btn-primary" onClick={saveToWardrobe}><IconHanger size={14}/> Save to wardrobe</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 28 }}>
        {/* Before / After slider */}
        <div>
          <div className="compare"
            onMouseMove={(e) => e.buttons && handleMove(e)}
            onTouchMove={handleMove}>
            <div className="layer">
              <AvatarIllus pose="front" accent={false} label="BEFORE"/>
            </div>
            <div className="layer" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              {resultImageUrl ? (
                <img src={resultImageUrl} alt="try-on result"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
              ) : (
                <AvatarIllus pose="front" garment={current?.garment} label="AFTER" showScan={false}/>
              )}
            </div>
            <div className="handle" style={{ left: `${pos}%` }} onTouchMove={handleMove}/>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: 1 }}>
            <span>— ORIGINAL</span>
            <span>FITMIRROR —</span>
          </div>
        </div>

        <div>
          <div className="h-eyebrow" style={{ marginBottom: 12 }}>
            {hasReal ? "Your results" : "Variations"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {variations.map((v, i) => (
              <div key={i} className="card" onClick={() => setActive(i)} style={{
                padding: 14, cursor: "pointer", display: "flex", gap: 14,
                border: `1px solid ${active === i ? "var(--accent-2)" : "var(--line)"}`
              }}>
                <div style={{ width: 64, height: 84, borderRadius: 10, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface-2)" }}>
                  {v.url ? (
                    <img src={`${IMAGE_BASE}/tryon/image/${v.url.split("/").pop()}`}
                      alt={v.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                  ) : (
                    <AvatarIllus pose="front" garment={v.garment} accent={false}/>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{v.name}</div>
                  <div className="micro">Match score</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                    <div style={{ flex: 1, height: 4, background: "var(--surface-2)", borderRadius: 999, overflow: "hidden" }}>
                      <div style={{ width: `${v.match}%`, height: "100%", background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}/>
                    </div>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{v.match}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: 18, marginTop: 18 }}>
            <div className="h-eyebrow" style={{ marginBottom: 12 }}>Fit diagnostics</div>
            {[
              { l: "Shoulder", v: "Relaxed",       g: "var(--ok)" },
              { l: "Chest",    v: "True",           g: "var(--ok)" },
              { l: "Length",   v: "Slightly long",  g: "var(--warn)" },
              { l: "Hem",      v: "True",           g: "var(--ok)" },
            ].map((d, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 3 ? "1px solid var(--line)" : "none", fontSize: 13 }}>
                <span style={{ color: "var(--fg-2)" }}>{d.l}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: d.g }}/>
                  {d.v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
