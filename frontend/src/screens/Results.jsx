import { useState, useEffect } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { AuthImage } from '../components/AuthImage'
import { IconArrowLeft, IconHanger } from '../components/Icons'
import { tryonImageRelativePath } from '../api/client'
import { tryonApi } from '../api/tryon'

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

  const realUrls  = result?.resultUrls || history.flatMap(h => h.result_urls)
  const hasReal   = realUrls.length > 0
  const variations = hasReal
    ? realUrls.map((url, i) => ({
        name:    result?.product?.name || `Try-on ${i + 1}`,
        match:   94 - i * 3,
        url,
        garment: result?.garment || "top_and_pants",
      }))
    : []

  const current = variations[active] || variations[0]
  const resultImagePath = current?.url ? tryonImageRelativePath(current.url) : null

  const goToWardrobe = () => go("wardrobe", { tab: "Looks" })

  return (
    <div className="page screen-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>— Compare & decide</div>
          <h1 className="h-1">Results.</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => go("tryon")}><IconArrowLeft size={14}/> Back to try-on</button>
          <button className="btn btn-primary" onClick={goToWardrobe}><IconHanger size={14}/> View in wardrobe</button>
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
              {resultImagePath ? (
                <AuthImage relativePath={resultImagePath} alt="try-on result"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  fallback={<AvatarIllus pose="front" garment={current?.garment} label="AFTER" showScan={false}/>}
                />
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
            {!hasReal && (
              <div className="card" style={{ padding: 18, fontSize: 14, color: "var(--fg-2)" }}>
                Run a try-on to see results here. Preview looks are saved to your wardrobe automatically.
              </div>
            )}
            {variations.map((v, i) => (
              <div key={i} className="card" onClick={() => setActive(i)} style={{
                padding: 14, cursor: "pointer", display: "flex", gap: 14,
                border: `1px solid ${active === i ? "var(--accent-2)" : "var(--line)"}`
              }}>
                <div style={{ width: 64, height: 84, borderRadius: 10, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface-2)" }}>
                  {v.url ? (
                    <AuthImage relativePath={tryonImageRelativePath(v.url)} alt={v.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      fallback={<AvatarIllus pose="front" garment={v.garment} accent={false}/>}
                    />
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
