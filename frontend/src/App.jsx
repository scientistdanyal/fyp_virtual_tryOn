import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import {
  IconHome, IconSparkle, IconShirt, IconHanger, IconCamera,
  IconUser, IconCart, IconSearch, IconBell, IconSettings,
  IconSun, IconMoon
} from './components/Icons'
import { Splash, AuthShell } from './screens/Auth'
import { Home } from './screens/Home'
import { Catalog } from './screens/Catalog'
import { Product } from './screens/Product'
import { UploadPhoto } from './screens/Upload'
import { TryOn } from './screens/TryOn'
import { Results } from './screens/Results'
import { Wardrobe } from './screens/Wardrobe'
import { Profile } from './screens/Profile'
import { Checkout } from './screens/Checkout'
import { userApi } from './api/user'

const SCREEN_LABELS = {
  home: "Home", catalog: "Discover", product: "Product",
  upload: "My Mirror", tryon: "Try-on", results: "Results",
  wardrobe: "Wardrobe", profile: "Profile", checkout: "Bag"
}

function Shell({ onLogout }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [seed, setSeed]   = useState(null)
  const [theme, setTheme] = useState(() => localStorage.getItem("fm_theme") || "dark")
  const [type]            = useState(() => localStorage.getItem("fm_type")  || "instrument")
  const [toast, setToast] = useState(null)
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem("fm_user") || "null") } catch { return null }
  })

  useEffect(() => {
    document.body.dataset.theme = theme
    localStorage.setItem("fm_theme", theme)
  }, [theme])

  useEffect(() => {
    document.body.dataset.type = type
    localStorage.setItem("fm_type", type)
  }, [type])

  // keep displayed user fresh when profile updates
  useEffect(() => {
    const handler = () => {
      try { setUser(JSON.parse(localStorage.getItem("fm_user") || "null")) } catch {}
    }
    window.addEventListener("fm_user_updated", handler)
    return () => window.removeEventListener("fm_user_updated", handler)
  }, [])

  const go = (s, payload) => {
    if (payload) setSeed(payload)
    navigate(`/${s}`)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  const showToast = (t) => { setToast(t); setTimeout(() => setToast(null), 1800) }

  const segment = location.pathname.replace("/", "") || "home"

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "ME"

  const nav = [
    { k: "home",     l: "Home",      i: <IconHome size={16}/> },
    { k: "catalog",  l: "Discover",  i: <IconSparkle size={16}/> },
    { k: "tryon",    l: "Try-on",    i: <IconShirt size={16}/>, accent: true },
    { k: "wardrobe", l: "Wardrobe",  i: <IconHanger size={16}/> },
    { k: "upload",   l: "My mirror", i: <IconCamera size={16}/> },
  ]

  const handleLogout = () => {
    localStorage.removeItem("fm_token")
    localStorage.removeItem("fm_user")
    onLogout()
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"/>
          <div className="brand-name">Fitmirror<span className="brand-dot">.ai</span></div>
        </div>

        <div className="nav-label">Navigate</div>
        {nav.map(n => (
          <button key={n.k} className={`nav-item ${segment === n.k ? "active" : ""}`} onClick={() => go(n.k)}>
            {n.i} <span>{n.l}</span>
            {n.accent && (
              <span className="badge" style={{ marginLeft: "auto", padding: "2px 6px", fontSize: 9, background: "linear-gradient(135deg, var(--accent), var(--accent-2))", color: "var(--bg)", borderColor: "transparent" }}>
                AI
              </span>
            )}
          </button>
        ))}

        <div className="nav-label">Account</div>
        <button className={`nav-item ${segment === "profile" ? "active" : ""}`} onClick={() => go("profile")}>
          <IconUser size={16}/> <span>Profile</span>
        </button>
        <button className={`nav-item ${segment === "checkout" ? "active" : ""}`} onClick={() => go("checkout")}>
          <IconCart size={16}/> <span>Bag</span>
          <span className="badge" style={{ marginLeft: "auto", padding: "2px 6px", fontSize: 9 }}>3</span>
        </button>

        <div className="sidebar-foot">
          <div className="profile-chip" onClick={() => go("profile")}>
            <div className="avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.name || "My Account"}
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-3)" }}>
                {user?.is_premium ? "Premium member" : "Free member"}
              </div>
            </div>
            <IconSettings size={14} style={{ color: "var(--fg-3)" }}/>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="crumb">
            FITMIRROR / <b>{SCREEN_LABELS[segment] || segment}</b>
          </div>
          <div className="search">
            <IconSearch size={14}/>
            <input placeholder="Search pieces, brands, or looks…"/>
            <span className="kbd">⌘ K</span>
          </div>
          <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <IconSun size={16}/> : <IconMoon size={16}/>}
          </button>
          <button className="icon-btn"><IconBell size={16}/></button>
          <button className="icon-btn" onClick={() => go("checkout")}><IconCart size={16}/></button>
        </div>

        <Routes>
          <Route path="/home"     element={<Home go={go}/>}/>
          <Route path="/catalog"  element={<Catalog go={go}/>}/>
          <Route path="/product"  element={<Product go={go} product={seed}/>}/>
          <Route path="/upload"   element={<UploadPhoto go={go}/>}/>
          <Route path="/tryon"    element={<TryOn go={go} seedProduct={seed}/>}/>
          <Route path="/results"  element={<Results go={go} result={seed}/>}/>
          <Route path="/wardrobe" element={<Wardrobe go={go} seed={seed}/>}/>
          <Route path="/profile"  element={<Profile go={go} onLogout={handleLogout} showToast={showToast}/>}/>
          <Route path="/checkout" element={<Checkout go={go} seed={seed}/>}/>
          <Route path="*"         element={<Navigate to="/home" replace/>}/>
        </Routes>
      </main>

      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  )
}

export default function App() {
  const [authed, setAuthed]     = useState(false)
  const [booting, setBooting]   = useState(true)
  const [authMode, setAuthMode] = useState("splash")

  useEffect(() => {
    let active = true

    const bootstrapSession = async () => {
      const token = localStorage.getItem("fm_token")
      if (!token) {
        if (!active) return
        setAuthed(false)
        setBooting(false)
        return
      }

      try {
        const me = await userApi.me()
        if (!active) return
        localStorage.setItem("fm_user", JSON.stringify(me))
        window.dispatchEvent(new Event("fm_user_updated"))
        setAuthed(true)
      } catch {
        if (!active) return
        localStorage.removeItem("fm_token")
        localStorage.removeItem("fm_user")
        setAuthed(false)
        setAuthMode("login")
      } finally {
        if (active) setBooting(false)
      }
    }

    const onSessionExpired = () => {
      localStorage.removeItem("fm_token")
      localStorage.removeItem("fm_user")
      setAuthed(false)
      setAuthMode("login")
      setBooting(false)
    }

    window.addEventListener("fm_session_expired", onSessionExpired)
    bootstrapSession()

    return () => {
      active = false
      window.removeEventListener("fm_session_expired", onSessionExpired)
    }
  }, [])

  const handleDone = (dest) => {
    setAuthed(true)
    // BrowserRouter hasn't mounted yet so we delay navigation via flag
    window._postAuthDest = dest || "home"
  }

  const handleLogout = () => {
    setAuthed(false)
    setAuthMode("login")
  }

  if (booting) return null

  if (!authed) {
    if (authMode === "splash")  return <Splash onNext={m => setAuthMode(m)}/>
    if (authMode === "login")   return <AuthShell mode="login"  onSwitch={setAuthMode} onDone={handleDone}/>
    if (authMode === "signup")  return <AuthShell mode="signup" onSwitch={setAuthMode} onDone={handleDone}/>
  }

  return (
    <BrowserRouter>
      <Shell onLogout={handleLogout}/>
    </BrowserRouter>
  )
}
