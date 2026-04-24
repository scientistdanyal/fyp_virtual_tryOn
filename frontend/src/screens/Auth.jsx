import { useState, useRef } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { IconArrowRight, IconGoogle, IconApple, IconEye } from '../components/Icons'
import { authApi } from '../api/auth'

const STYLE_TAGS = ["Minimalist","Monochrome","Streetwear","Romantic","Avant-garde","Athleisure"]

export const Splash = ({ onNext }) => {
  const [step, setStep] = useState(0)
  const slides = [
    { tag: "01 / INTRODUCTION", title: <>See the fit <em>before</em> you commit.</>, desc: "Upload one photo. Try thousands of pieces in seconds — with AI that actually understands how fabric falls." },
    { tag: "02 / HOW IT WORKS",  title: <>Your mirror, <em>redefined</em>.</>, desc: "A neural wardrobe that learns your proportions, tones, and taste. Compare looks side-by-side before you buy." },
    { tag: "03 / READY",         title: <>Welcome to <em>Fitmirror.ai</em>.</>, desc: "Create your profile and step into the future of fitting rooms." },
  ]
  const s = slides[step]

  return (
    <div className="onboard screen-enter">
      <div className="rings"/>
      <div style={{ position: "relative", maxWidth: 1100, width: "92%", display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 60, alignItems: "center" }}>
        <div>
          <div className="brand" style={{ padding: 0, border: 0, marginBottom: 30 }}>
            <div className="brand-mark"/>
            <div className="brand-name">Fitmirror<span className="brand-dot">.ai</span></div>
          </div>
          <div className="h-eyebrow" style={{ marginBottom: 20 }}>{s.tag}</div>
          <h1 className="h-display" style={{ marginBottom: 22 }}>{s.title}</h1>
          <p className="muted" style={{ fontSize: 18, lineHeight: 1.55, maxWidth: 520, marginTop: 0 }}>{s.desc}</p>

          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 40 }}>
            <button className="btn btn-primary btn-lg" onClick={() => step < 2 ? setStep(step + 1) : onNext("signup")}>
              {step < 2 ? "Continue" : "Create account"} <IconArrowRight size={16}/>
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => onNext("login")}>I have an account</button>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 38 }}>
            {slides.map((_, i) => (
              <div key={i} onClick={() => setStep(i)} style={{
                height: 3, flex: i === step ? 2 : 1, minWidth: 24, borderRadius: 999,
                background: i === step ? "var(--fg)" : "var(--line-2)",
                cursor: "pointer", transition: "all 0.3s"
              }}/>
            ))}
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <div style={{
            aspectRatio: "3/4", borderRadius: 28, overflow: "hidden",
            border: "1px solid var(--line)", background: "var(--surface)",
            boxShadow: "0 40px 80px rgba(0,0,0,0.35)"
          }}>
            <AvatarIllus
              pose={step === 1 ? "side" : step === 2 ? "walk" : "front"}
              garment={step === 0 ? "top_and_pants" : step === 1 ? "dress" : "shirt"}
              showScan={step === 1}
            />
          </div>
          <div style={{ position: "absolute", top: 30, right: -14, animation: "float 4s ease-in-out infinite" }} className="badge">
            <span className="ok"/> FIT SCORE 94%
          </div>
          <div style={{ position: "absolute", bottom: 40, left: -16, animation: "float 5s ease-in-out infinite" }} className="badge">
            <span className="acc"/> AI DRAPE v4.2
          </div>
        </div>
      </div>
    </div>
  )
}

export const AuthShell = ({ mode, onSwitch, onDone }) => {
  const isSignup = mode === "signup"
  const nameRef  = useRef()
  const emailRef = useRef()
  const passRef  = useRef()
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const submit = async () => {
    setError(null)
    const email    = emailRef.current?.value?.trim()
    const password = passRef.current?.value
    const name     = nameRef.current?.value?.trim()

    if (!email || !password) { setError("Email and password are required."); return }
    if (isSignup && !name)   { setError("Name is required.");               return }

    setLoading(true)
    try {
      const data = isSignup
        ? await authApi.signup(name, email, password)
        : await authApi.login(email, password)

      localStorage.setItem("fm_token", data.access_token)
      localStorage.setItem("fm_user",  JSON.stringify(data.user))
      onDone(isSignup ? "upload" : "home")
    } catch (e) {
      setError(e.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth screen-enter">
      <div className="auth-hero">
        <div style={{ position: "absolute", inset: 0 }}>
          <AvatarIllus pose="front" garment="top_and_pants" showScan={isSignup}/>
        </div>
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0.1), color-mix(in oklab, var(--bg) 85%, transparent))"
        }}/>
        <div style={{ position: "absolute", top: 30, left: 30, display: "flex", alignItems: "center", gap: 10 }}>
          <div className="brand-mark" style={{ width: 28, height: 28 }}/>
          <span style={{ fontFamily: "var(--serif)", fontSize: 20 }}>Fitmirror<span style={{ color: "var(--accent-2)", fontStyle: "italic" }}>.ai</span></span>
        </div>
        <div style={{ position: "absolute", bottom: 40, left: 40, right: 40 }}>
          <div className="h-eyebrow" style={{ marginBottom: 14 }}>— Editorial · Spring Index 26</div>
          <h2 className="h-1" style={{ maxWidth: 480 }}>
            {isSignup
              ? <>The fitting room <em style={{ fontStyle: "italic", color: "var(--fg-2)" }}>you carry with you.</em></>
              : <>Welcome back. Your <em style={{ fontStyle: "italic", color: "var(--fg-2)" }}>mirror</em> missed you.</>}
          </h2>
        </div>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-form">
          <div className="h-eyebrow" style={{ marginBottom: 12 }}>{isSignup ? "Create account" : "Sign in"}</div>
          <h1 className="h-1" style={{ marginBottom: 8 }}>
            {isSignup ? <>Step into your <em style={{ fontStyle: "italic" }}>mirror.</em></> : <>Good to see you.</>}
          </h1>
          <p className="muted" style={{ margin: "0 0 24px", fontSize: 14 }}>
            {isSignup ? "A few details and we'll personalize your fit profile." : "Enter your credentials to continue."}
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
            <button className="btn btn-ghost" style={{ justifyContent: "center" }}><IconGoogle size={16}/> Google</button>
            <button className="btn btn-ghost" style={{ justifyContent: "center" }}><IconApple size={16}/> Apple</button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
            <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
            <span className="micro">or email</span>
            <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
          </div>

          {isSignup && (
            <div className="field">
              <label>Full name</label>
              <input ref={nameRef} placeholder="Ayla Reyes"/>
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input ref={emailRef} placeholder="you@studio.com" type="email"/>
          </div>
          <div className="field">
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <input ref={passRef} type={showPass ? "text" : "password"} placeholder="••••••••••"/>
              <IconEye size={16} onClick={() => setShowPass(v => !v)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "var(--fg-3)", cursor: "pointer" }}/>
            </div>
          </div>

          {!isSignup && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, margin: "4px 0 20px" }}>
              <label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--fg-2)" }}>
                <input type="checkbox" defaultChecked/> Remember me
              </label>
              <a href="#" style={{ color: "var(--fg-2)" }}>Forgot password?</a>
            </div>
          )}

          {isSignup && (
            <div style={{ fontSize: 12, color: "var(--fg-2)", margin: "0 0 20px", lineHeight: 1.5 }}>
              By continuing you agree to Fitmirror's <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.
            </div>
          )}

          {error && (
            <div style={{ fontSize: 13, color: "var(--err, #e55)", background: "rgba(229,85,85,0.08)", border: "1px solid rgba(229,85,85,0.2)", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
              {error}
            </div>
          )}

          <button
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", opacity: loading ? 0.6 : 1 }}
            onClick={submit}
            disabled={loading}
          >
            {loading ? "Please wait…" : isSignup ? "Create account" : "Sign in"} {!loading && <IconArrowRight size={16}/>}
          </button>

          <p style={{ textAlign: "center", margin: "22px 0 0", fontSize: 13, color: "var(--fg-2)" }}>
            {isSignup ? "Already have an account? " : "New to Fitmirror? "}
            <a href="#" onClick={(e) => { e.preventDefault(); onSwitch(isSignup ? "login" : "signup") }} style={{ color: "var(--fg)" }}>
              {isSignup ? "Sign in" : "Create one"}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
