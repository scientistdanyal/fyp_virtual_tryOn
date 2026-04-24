import { CATALOG } from '../data/catalog'
import { AvatarIllus, GarmentTile } from '../components/Illustrations'
import { IconArrowRight, IconSparkle, IconZap, IconDiamond, IconShield } from '../components/Icons'

const FeatureCard = ({ icon, title, desc }) => (
  <div className="card" style={{ padding: 22 }}>
    <div style={{
      width: 36, height: 36, borderRadius: 10,
      background: "var(--surface-2)", display: "grid", placeItems: "center",
      border: "1px solid var(--line)", color: "var(--accent-2)", marginBottom: 14
    }}>{icon}</div>
    <div className="h-3" style={{ marginBottom: 4 }}>{title}</div>
    <div style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.55 }}>{desc}</div>
  </div>
)

export const Home = ({ go }) => {
  const user = (() => {
    try { return JSON.parse(localStorage.getItem("fm_user") || "null") } catch { return null }
  })()

  const displayName  = user?.name  || "Your Profile"
  const styleTags    = user?.style_tags?.length ? user.style_tags.slice(0, 3) : ["Minimalist", "Monochrome"]
  const measurements = user?.measurements
  const fitSummary   = [
    measurements?.height_cm ? `${measurements.height_cm} cm` : null,
    measurements?.size       ? `Size ${measurements.size}`   : null,
  ].filter(Boolean).join(" · ") || "Set up your fit profile"

  return (
  <div className="page screen-enter">
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, marginBottom: 36 }}>
      <div className="card" style={{ padding: 40, position: "relative", overflow: "hidden" }}>
        <div className="h-eyebrow" style={{ marginBottom: 18 }}>— Today · Spring Index 26</div>
        <h1 className="h-display" style={{ maxWidth: 620 }}>
          Dressed <em>by</em> intuition.<br/>Styled <em>by</em> intelligence.
        </h1>
        <p className="muted" style={{ maxWidth: 520, fontSize: 16, lineHeight: 1.55, margin: "20px 0 28px" }}>
          Your personal mirror has curated 42 new pieces based on your proportions, palette, and wardrobe this week.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={() => go("catalog")}>Browse today's edit <IconArrowRight size={14}/></button>
          <button className="btn btn-ghost" onClick={() => go("tryon")}><IconSparkle size={14}/> Open try-on</button>
        </div>
        <div style={{
          position: "absolute", right: -80, top: -80, width: 340, height: 340, borderRadius: "50%",
          background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 24%, transparent), transparent 70%)",
          pointerEvents: "none"
        }}/>
      </div>

      <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div className="h-eyebrow">Your fit profile</div>
          <span className="badge"><span className="ok"/> {user ? "Calibrated" : "Setup needed"}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 16 }}>
          <div style={{ width: 110, height: 140, borderRadius: 14, overflow: "hidden", border: "1px solid var(--line)" }}>
            <AvatarIllus pose="front" garment="shirt"/>
          </div>
          <div>
            <div className="h-2" style={{ marginBottom: 4 }}>{displayName}</div>
            <div style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.6 }}>{fitSummary}</div>
            <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              {styleTags.map(t => <span key={t} className="badge">{t}</span>)}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost" style={{ justifyContent: "center", marginTop: 6 }} onClick={() => go("profile")}>
          Edit profile
        </button>
      </div>
    </div>

    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
      <h2 className="h-1">For you <em style={{ fontStyle: "italic", color: "var(--fg-2)" }}>— curated.</em></h2>
      <button className="btn btn-ghost" onClick={() => go("catalog")}>View all <IconArrowRight size={14}/></button>
    </div>

    <div className="tile-grid" style={{ marginBottom: 44 }}>
      {CATALOG.slice(0, 4).map((p) => (
        <div key={p.id} className="tile card" style={{ cursor: "pointer" }} onClick={() => go("product", p)}>
          <div style={{ aspectRatio: "3/4", background: "var(--surface-2)" }}>
            {p.image
              ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
              : <GarmentTile kind={p.kind} tone={p.tone} label={p.cat}/>
            }
          </div>
          <div style={{ padding: "14px 16px" }}>
            <div className="micro" style={{ marginBottom: 4 }}>{p.brand}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontSize: 14 }}>{p.name}</div>
              <div style={{ fontFamily: "var(--serif)", fontSize: 17 }}>${p.price}</div>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
      <FeatureCard icon={<IconZap size={18}/>}     title="Instant drape"     desc="Neural fabric simulation in under 2 seconds."/>
      <FeatureCard icon={<IconDiamond size={18}/>} title="Body-aware fit"    desc="Millimeter-accurate sizing from a single photo."/>
      <FeatureCard icon={<IconShield size={18}/>}  title="On-device privacy" desc="Your photos never leave your device without consent."/>
    </div>
  </div>
  )
}
