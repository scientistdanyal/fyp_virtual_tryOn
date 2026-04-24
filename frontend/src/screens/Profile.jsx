import { useState, useRef, useEffect } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { userApi } from '../api/user'

const STYLE_TAGS = ["Minimalist","Monochrome","Editorial","Streetwear","Workwear","Romantic","Avant-garde","Athleisure"]

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 26 }}>
    <div className="h-3" style={{ marginBottom: 12 }}>{title}</div>
    <div className="card" style={{ padding: 18 }}>{children}</div>
  </div>
)

const Toggle = ({ label, on }) => {
  const [v, setV] = useState(on)
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
      <span style={{ fontSize: 13 }}>{label}</span>
      <div onClick={() => setV(!v)} style={{
        width: 36, height: 20, borderRadius: 999, cursor: "pointer",
        background: v ? "var(--accent-2)" : "var(--surface-2)", border: "1px solid var(--line)", position: "relative",
        transition: "background 0.2s"
      }}>
        <div style={{ position: "absolute", top: 2, left: v ? 17 : 2, width: 14, height: 14, borderRadius: "50%", background: "var(--bg)", transition: "left 0.2s" }}/>
      </div>
    </div>
  )
}

const Row = ({ label, value }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
    <span style={{ color: "var(--fg-2)", fontSize: 13 }}>{label}</span>
    <span style={{ fontSize: 13 }}>{value}</span>
  </div>
)

export const Profile = ({ go, onLogout, showToast }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fm_user") || "null") } catch { return null }
  })
  const [activeStyles, setActiveStyles] = useState(user?.style_tags || ["Minimalist","Monochrome","Editorial"])
  const [saving, setSaving]             = useState(false)
  const [avatar, setAvatar]             = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    userApi.me().then(u => {
      setUser(u)
      setActiveStyles(u.style_tags || [])
      localStorage.setItem("fm_user", JSON.stringify(u))
      window.dispatchEvent(new Event("fm_user_updated"))
    }).catch(() => {})
  }, [])

  const toggleStyle = (t) => setActiveStyles(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t])

  const saveStyles = async () => {
    setSaving(true)
    try {
      const updated = await userApi.update({ style_tags: activeStyles })
      setUser(updated)
      localStorage.setItem("fm_user", JSON.stringify(updated))
      window.dispatchEvent(new Event("fm_user_updated"))
      showToast?.("Style preferences saved.")
    } catch { showToast?.("Failed to save.") }
    finally { setSaving(false) }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (file) setAvatar(URL.createObjectURL(file))
    // NOTE: avatar upload to a file storage service would go here
  }

  const m = user?.measurements

  return (
  <div className="page screen-enter">
    <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 28 }}>
      <div>
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <div
            onClick={() => fileRef.current.click()}
            style={{ width: 100, height: 100, borderRadius: "50%", margin: "0 auto 14px", overflow: "hidden", border: "1px solid var(--line)", cursor: "pointer", position: "relative" }}
            title="Change profile photo"
          >
            {avatar
              ? <img src={avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
              : <AvatarIllus pose="front" accent/>
            }
            <div style={{
              position: "absolute", inset: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(0,0,0,0.45)", opacity: 0, transition: "opacity 0.2s",
              fontSize: 11, color: "#fff", letterSpacing: 0.5, fontFamily: "var(--mono)"
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0}
            >
              EDIT
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange}/>
          <div style={{ fontFamily: "var(--serif)", fontSize: 24 }}>{user?.name || "—"}</div>
          <div style={{ fontSize: 13, color: "var(--fg-2)", marginTop: 2 }}>{user?.email || "—"}</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
            {user?.is_premium && <span className="badge"><span className="ok"/> Premium</span>}
            {user?.created_at && <span className="badge">Joined {new Date(user.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>}
          </div>
        </div>

        <div className="card" style={{ padding: 20, marginTop: 16 }}>
          <div className="h-eyebrow" style={{ marginBottom: 14 }}>Fit stats</div>
          {[
            ["Height",   m?.height_cm ? `${m.height_cm} cm` : "—"],
            ["Size",     m?.size || "—"],
            ["Waist",    m?.waist_cm ? `${m.waist_cm} cm` : "—"],
            ["Chest",    m?.chest_cm ? `${m.chest_cm} cm` : "—"],
            ["Hips",     m?.hips_cm  ? `${m.hips_cm} cm`  : "—"],
          ].map(([k, v], i, a) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < a.length - 1 ? "1px solid var(--line)" : "none", fontSize: 13 }}>
              <span style={{ color: "var(--fg-2)" }}>{k}</span>
              <span>{v}</span>
            </div>
          ))}
          <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => go("upload")}>
            Re-calibrate mirror
          </button>
        </div>
      </div>

      <div>
        <div className="h-eyebrow" style={{ marginBottom: 10 }}>— Settings</div>
        <h1 className="h-1" style={{ marginBottom: 24 }}>Preferences.</h1>

        <Section title="Style preferences">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {STYLE_TAGS.map(t => (
              <button key={t} className={`chip ${activeStyles.includes(t) ? "active" : ""}`} onClick={() => toggleStyle(t)}>{t}</button>
            ))}
          </div>
          <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={saveStyles} disabled={saving}>
            {saving ? "Saving…" : "Save preferences"}
          </button>
        </Section>

        <Section title="Privacy">
          <Toggle label="Store photos on device only" on={true}/>
          <Toggle label="Allow AI training on my data" on={false}/>
          <Toggle label="Share try-on with friends" on={false}/>
        </Section>

        <Section title="Notifications">
          <Toggle label="Weekly curation drop" on={true}/>
          <Toggle label="Fit alerts (new size matches)" on={true}/>
          <Toggle label="Price drops on saved items" on={true}/>
          <Toggle label="Marketing & promotions" on={false}/>
        </Section>

        <Section title="Account">
          <Row label="Email"           value={user?.email || "—"}/>
          <Row label="Linked accounts" value="Google, Apple"/>
          <Row label="Payment method"  value="•••• 4729"/>
        </Section>

        <div style={{ display: "flex", justifyContent: "space-between", padding: 16, border: "1px solid var(--line)", borderRadius: 14, marginTop: 30 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>Sign out</div>
            <div style={{ fontSize: 12, color: "var(--fg-2)" }}>End your current session.</div>
          </div>
          <button className="btn btn-ghost" onClick={onLogout}>Sign out</button>
        </div>
      </div>
    </div>
  </div>
  )
}
