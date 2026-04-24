import { useState } from 'react'
import { CATALOG } from '../data/catalog'
import { GarmentTile } from '../components/Illustrations'
import {
  IconArrowLeft, IconStar, IconSparkle, IconCart, IconHeart,
  IconZap, IconShield, IconDiamond
} from '../components/Icons'

export const Product = ({ go, product }) => {
  const p = product || CATALOG[0]
  const [size, setSize] = useState("M")
  const [color, setColor] = useState(0)
  const sizes = ["XS", "S", "M", "L", "XL"]
  const colors = ["oklch(0.15 0 0)", "oklch(0.92 0 0)", "oklch(0.55 0.04 260)", "oklch(0.72 0.14 235)"]
  const colorNames = ["Obsidian", "Ivory", "Slate", "Indigo"]

  return (
    <div className="page screen-enter">
      <button className="btn btn-ghost" style={{ marginBottom: 18 }} onClick={() => go("catalog")}>
        <IconArrowLeft size={14}/> Back to Edit
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 40 }}>
        <div>
          <div className="card" style={{ aspectRatio: "3/4", marginBottom: 10, background: "var(--surface-2)", overflow: "hidden" }}>
            {p.image
              ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
              : <GarmentTile kind={p.kind} tone={p.tone}/>
            }
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {[0,1,2,3].map(i => (
              <div key={i} className="card" style={{ aspectRatio: "1", opacity: i===0?1:0.6, cursor: "pointer", background: "var(--surface-2)", overflow: "hidden" }}>
                {p.image
                  ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                  : <GarmentTile kind={p.kind} tone={["a","b","c","d"][i]}/>
                }
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="micro" style={{ marginBottom: 10 }}>{p.brand}</div>
          <h1 className="h-1" style={{ marginBottom: 10 }}>{p.name}</h1>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 22 }}>
            <div style={{ fontFamily: "var(--serif)", fontSize: 32 }}>${p.price}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--fg-2)", fontSize: 13 }}>
              {[1,2,3,4,5].map(i => <IconStar key={i} size={13} style={{ color: i <= 4 ? "var(--fg)" : "var(--fg-3)" }}/>)}
              <span style={{ marginLeft: 6 }}>4.8 · 212 reviews</span>
            </div>
          </div>

          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>
            Cut from compact organic jersey with a tailored shoulder and mid-weight drape.
            Runs true to size. Our AI detected a <b style={{ color: "var(--fg)" }}>94% silhouette match</b> with your profile.
          </p>

          <div style={{ marginBottom: 22 }}>
            <div className="h-eyebrow" style={{ marginBottom: 10 }}>Color — {colorNames[color]}</div>
            <div style={{ display: "flex", gap: 10 }}>
              {colors.map((c, i) => (
                <button key={i} onClick={() => setColor(i)} style={{
                  width: 36, height: 36, borderRadius: "50%", background: c,
                  border: `2px solid ${i === color ? "var(--fg)" : "var(--line)"}`,
                  cursor: "pointer", padding: 0, boxShadow: "inset 0 0 0 2px var(--bg)"
                }}/>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div className="h-eyebrow">Size</div>
              <a href="#" style={{ fontSize: 12, color: "var(--fg-2)" }}>Size guide</a>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {sizes.map(s => (
                <button key={s} onClick={() => setSize(s)} style={{
                  flex: 1, padding: "12px", borderRadius: 10,
                  background: size === s ? "var(--fg)" : "var(--surface)",
                  color: size === s ? "var(--bg)" : "var(--fg)",
                  border: `1px solid ${size === s ? "var(--fg)" : "var(--line)"}`,
                  cursor: "pointer", fontSize: 14, fontWeight: 500
                }}>
                  {s}
                  {s === "M" && (
                    <div style={{ fontSize: 10, color: size === s ? "color-mix(in oklab, var(--bg) 70%, var(--fg))" : "var(--fg-3)", marginTop: 2 }}>
                      AI pick
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 16, display: "flex", gap: 14, alignItems: "center", background: "var(--surface-2)", marginBottom: 24 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, var(--accent), var(--accent-2))", display: "grid", placeItems: "center", color: "var(--bg)" }}>
              <IconSparkle size={18}/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Try it on yourself first</div>
              <div style={{ fontSize: 12, color: "var(--fg-2)" }}>See the drape on your body before you decide.</div>
            </div>
            <button className="btn btn-accent" onClick={() => go("tryon", p)}>Open try-on</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
            <button className="btn btn-primary btn-lg" style={{ justifyContent: "center" }} onClick={() => go("checkout", p)}>
              <IconCart size={15}/> Add to bag · ${p.price}
            </button>
            <button className="btn btn-ghost btn-lg"><IconHeart size={16}/></button>
          </div>

          <div style={{ marginTop: 30, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {[
              { icon: <IconZap size={14}/>,     t: "Free delivery", s: "2–3 days" },
              { icon: <IconShield size={14}/>,   t: "30-day returns", s: "Free & easy" },
              { icon: <IconDiamond size={14}/>,  t: "Fit guarantee",  s: "Or refund" },
            ].map((f, i) => (
              <div key={i} style={{ padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 10 }}>
                <div style={{ color: "var(--accent-2)", marginBottom: 4 }}>{f.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{f.t}</div>
                <div style={{ fontSize: 11, color: "var(--fg-3)" }}>{f.s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
