import { useState, useRef, useEffect } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { userApi } from '../api/user'

const STYLE_TAGS = ["Minimalist","Monochrome","Editorial","Streetwear","Workwear","Romantic","Avant-garde","Athleisure"]
const DEFAULT_PRIVACY = {
  photos_device_only: true,
  allow_ai_training: false,
  share_tryon_with_friends: false,
}
const DEFAULT_NOTIFICATIONS = {
  weekly_curation_drop: true,
  fit_alerts: true,
  price_drops: true,
  marketing_promotions: false,
}
const mergePrivacy = (settings) => ({ ...DEFAULT_PRIVACY, ...(settings || {}) })
const mergeNotifications = (settings) => ({ ...DEFAULT_NOTIFICATIONS, ...(settings || {}) })

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 26 }}>
    <div className="h-3" style={{ marginBottom: 12 }}>{title}</div>
    <div className="card" style={{ padding: 18 }}>{children}</div>
  </div>
)

const Toggle = ({ label, on, onChange }) => {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
      <span style={{ fontSize: 13 }}>{label}</span>
      <div onClick={() => onChange?.(!on)} style={{
        width: 36, height: 20, borderRadius: 999, cursor: "pointer",
        background: on ? "var(--accent-2)" : "var(--surface-2)", border: "1px solid var(--line)", position: "relative",
        transition: "background 0.2s"
      }}>
        <div style={{ position: "absolute", top: 2, left: on ? 17 : 2, width: 14, height: 14, borderRadius: "50%", background: "var(--bg)", transition: "left 0.2s" }}/>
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
  const [avatar, setAvatar]             = useState(user?.avatar_url || null)
  const [fitStats, setFitStats]         = useState(() => ({
    height_cm: user?.measurements?.height_cm ?? "",
    size: user?.measurements?.size ?? "",
    waist_cm: user?.measurements?.waist_cm ?? "",
    chest_cm: user?.measurements?.chest_cm ?? "",
    hips_cm: user?.measurements?.hips_cm ?? "",
  }))
  const [privacy, setPrivacy]           = useState(mergePrivacy(user?.privacy_settings))
  const [notifications, setNotifications] = useState(mergeNotifications(user?.notification_settings))
  const fileRef = useRef(null)

  useEffect(() => {
    userApi.me().then(u => {
      setUser(u)
      setAvatar(u.avatar_url || null)
      setActiveStyles(u.style_tags || [])
      setFitStats({
        height_cm: u?.measurements?.height_cm ?? "",
        size: u?.measurements?.size ?? "",
        waist_cm: u?.measurements?.waist_cm ?? "",
        chest_cm: u?.measurements?.chest_cm ?? "",
        hips_cm: u?.measurements?.hips_cm ?? "",
      })
      setPrivacy(mergePrivacy(u?.privacy_settings))
      setNotifications(mergeNotifications(u?.notification_settings))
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

  const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

  const compressAvatarDataUrl = async (sourceDataUrl) => {
    const img = await loadImage(sourceDataUrl)
    const canvas = document.createElement("canvas")
    const maxSide = 96
    const ratio = Math.min(maxSide / img.width, maxSide / img.height, 1)
    canvas.width = Math.max(1, Math.round(img.width * ratio))
    canvas.height = Math.max(1, Math.round(img.height * ratio))
    const ctx = canvas.getContext("2d")
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

    const qualityLevels = [0.75, 0.6, 0.45, 0.35]
    for (const q of qualityLevels) {
      const dataUrl = canvas.toDataURL("image/jpeg", q)
      if (dataUrl.length <= 9000) return dataUrl
    }
    return null
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith("image/")) {
      showToast?.("Please select an image file.")
      return
    }
    try {
      const sourceDataUrl = await fileToDataUrl(file)
      const compressedDataUrl = await compressAvatarDataUrl(sourceDataUrl)
      if (!compressedDataUrl) {
        showToast?.("Couldn't optimize this image. Try another photo.")
        return
      }
      setAvatar(compressedDataUrl)
    } catch {
      showToast?.("Failed to process image.")
    }
  }

  const parseNumber = (value) => {
    if (value === "" || value === null || value === undefined) return null
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }

  const normalizeMeasurements = (m = {}) => ({
    height_cm: m?.height_cm ?? null,
    size: m?.size ?? null,
    waist_cm: m?.waist_cm ?? null,
    chest_cm: m?.chest_cm ?? null,
    hips_cm: m?.hips_cm ?? null,
  })

  const currentMeasurements = normalizeMeasurements({
    height_cm: parseNumber(fitStats.height_cm),
    size: fitStats.size || null,
    waist_cm: parseNumber(fitStats.waist_cm),
    chest_cm: parseNumber(fitStats.chest_cm),
    hips_cm: parseNumber(fitStats.hips_cm),
  })

  const savedMeasurements = normalizeMeasurements(user?.measurements)
  const isAvatarDirty = (avatar || null) !== (user?.avatar_url || null)
  const isMeasurementsDirty = JSON.stringify(currentMeasurements) !== JSON.stringify(savedMeasurements)
  const isProfileDirty = isAvatarDirty || isMeasurementsDirty
  const savedPrivacy = mergePrivacy(user?.privacy_settings)
  const savedNotifications = mergeNotifications(user?.notification_settings)
  const isPrivacyDirty = JSON.stringify(privacy) !== JSON.stringify(savedPrivacy)
  const isNotificationsDirty = JSON.stringify(notifications) !== JSON.stringify(savedNotifications)

  const saveProfile = async () => {
    if (!isProfileDirty) return
    setSaving(true)
    try {
      const payload = {
        avatar_url: avatar || null,
        measurements: currentMeasurements,
      }
      const updated = await userApi.update(payload)
      setUser(updated)
      setAvatar(updated.avatar_url || null)
      setFitStats({
        height_cm: updated?.measurements?.height_cm ?? "",
        size: updated?.measurements?.size ?? "",
        waist_cm: updated?.measurements?.waist_cm ?? "",
        chest_cm: updated?.measurements?.chest_cm ?? "",
        hips_cm: updated?.measurements?.hips_cm ?? "",
      })
      localStorage.setItem("fm_user", JSON.stringify(updated))
      window.dispatchEvent(new Event("fm_user_updated"))
      showToast?.("Profile changes saved.")
    } catch {
      showToast?.("Failed to save profile changes.")
    } finally {
      setSaving(false)
    }
  }

  const savePrivacy = async () => {
    if (!isPrivacyDirty) return
    setSaving(true)
    try {
      const updated = await userApi.update({ privacy_settings: privacy })
      setUser(updated)
      setPrivacy(mergePrivacy(updated?.privacy_settings))
      localStorage.setItem("fm_user", JSON.stringify(updated))
      window.dispatchEvent(new Event("fm_user_updated"))
      showToast?.("Privacy settings saved.")
    } catch {
      showToast?.("Failed to save privacy settings.")
    } finally {
      setSaving(false)
    }
  }

  const saveNotifications = async () => {
    if (!isNotificationsDirty) return
    setSaving(true)
    try {
      const updated = await userApi.update({ notification_settings: notifications })
      setUser(updated)
      setNotifications(mergeNotifications(updated?.notification_settings))
      localStorage.setItem("fm_user", JSON.stringify(updated))
      window.dispatchEvent(new Event("fm_user_updated"))
      showToast?.("Notification settings saved.")
    } catch {
      showToast?.("Failed to save notification settings.")
    } finally {
      setSaving(false)
    }
  }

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
            ["Height (cm)", "height_cm", "number"],
            ["Size", "size", "text"],
            ["Waist (cm)", "waist_cm", "number"],
            ["Chest (cm)", "chest_cm", "number"],
            ["Hips (cm)", "hips_cm", "number"],
          ].map(([label, key, type], i, a) => (
            <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < a.length - 1 ? "1px solid var(--line)" : "none", gap: 12, fontSize: 13 }}>
              <span style={{ color: "var(--fg-2)" }}>{label}</span>
              <input
                type={type}
                value={fitStats[key]}
                onChange={(e) => setFitStats((s) => ({ ...s, [key]: e.target.value }))}
                placeholder="—"
                style={{
                  width: 110,
                  border: "1px solid var(--line)",
                  borderRadius: 8,
                  padding: "6px 8px",
                  background: "var(--surface)",
                  color: "var(--fg)",
                  textAlign: "right",
                }}
              />
            </div>
          ))}
          <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={saveProfile} disabled={saving || !isProfileDirty}>
            {saving ? "Saving…" : "Save profile changes"}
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
          <Toggle
            label="Store photos on device only"
            on={privacy.photos_device_only}
            onChange={(v) => setPrivacy((s) => ({ ...s, photos_device_only: v }))}
          />
          <Toggle
            label="Allow AI training on my data"
            on={privacy.allow_ai_training}
            onChange={(v) => setPrivacy((s) => ({ ...s, allow_ai_training: v }))}
          />
          <Toggle
            label="Share try-on with friends"
            on={privacy.share_tryon_with_friends}
            onChange={(v) => setPrivacy((s) => ({ ...s, share_tryon_with_friends: v }))}
          />
          <button className="btn btn-ghost" style={{ fontSize: 12, marginTop: 12 }} onClick={savePrivacy} disabled={saving || !isPrivacyDirty}>
            {saving ? "Saving…" : "Save privacy settings"}
          </button>
        </Section>

        <Section title="Notifications">
          <Toggle
            label="Weekly curation drop"
            on={notifications.weekly_curation_drop}
            onChange={(v) => setNotifications((s) => ({ ...s, weekly_curation_drop: v }))}
          />
          <Toggle
            label="Fit alerts (new size matches)"
            on={notifications.fit_alerts}
            onChange={(v) => setNotifications((s) => ({ ...s, fit_alerts: v }))}
          />
          <Toggle
            label="Price drops on saved items"
            on={notifications.price_drops}
            onChange={(v) => setNotifications((s) => ({ ...s, price_drops: v }))}
          />
          <Toggle
            label="Marketing & promotions"
            on={notifications.marketing_promotions}
            onChange={(v) => setNotifications((s) => ({ ...s, marketing_promotions: v }))}
          />
          <button className="btn btn-ghost" style={{ fontSize: 12, marginTop: 12 }} onClick={saveNotifications} disabled={saving || !isNotificationsDirty}>
            {saving ? "Saving…" : "Save notification settings"}
          </button>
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
