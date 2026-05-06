import { useState, useEffect, useRef } from 'react'
import { AvatarIllus } from '../components/Illustrations'
import { IconUpload, IconCamera, IconCheck, IconArrowRight, IconClose } from '../components/Icons'
import { savePersonPhoto, getPersonPhotos, removePersonPhoto, dataUrlToFile } from '../utils/personGallery'

export const UploadPhoto = ({ go }) => {
  const [stage, setStage] = useState("idle") // idle | uploading | analyzing | done
  const [drag, setDrag] = useState(false)
  const [preview, setPreview] = useState(null)
  const [gallery, setGallery] = useState([])
  const [pendingDelete, setPendingDelete] = useState(null)
  const fileInputRef   = useRef(null)
  const cameraInputRef = useRef(null)

  useEffect(() => {
    setGallery(getPersonPhotos())
  }, [])

  useEffect(() => {
    if (stage === "uploading") {
      const t = setTimeout(() => setStage("analyzing"), 1300)
      return () => clearTimeout(t)
    }
    if (stage === "analyzing") {
      const t = setTimeout(() => setStage("done"), 2600)
      return () => clearTimeout(t)
    }
  }, [stage])

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return
    setPreview(URL.createObjectURL(file))
    setStage("uploading")
    window._uploadedPersonFile = file
    savePersonPhoto(file).then(() => setGallery(getPersonPhotos()))
  }

  const handlePickFromGallery = async (item) => {
    const file = await dataUrlToFile(item.dataUrl, item.name || "mirror-photo.jpg")
    handleFile(file)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    removePersonPhoto(pendingDelete.id)
    setGallery(getPersonPhotos())
    setPendingDelete(null)
  }

  const start = () => fileInputRef.current?.click()

  const steps = [
    { id: "u", label: "Uploading photo",       done: stage !== "uploading",                     active: stage === "uploading" },
    { id: "s", label: "Scanning body landmarks", done: stage === "done",                         active: stage === "analyzing" },
    { id: "c", label: "Calibrating fit model",   done: stage === "done",                         active: stage === "analyzing" },
    { id: "r", label: "Building your mirror",    done: stage === "done",                         active: false },
  ]

  return (
    <div className="page screen-enter">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "start" }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 12 }}>— Step 01 · Body calibration</div>
          <h1 className="h-1" style={{ marginBottom: 14 }}>Upload your <em style={{ fontStyle: "italic" }}>mirror shot.</em></h1>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 26 }}>
            One full-body photo is enough. Our neural calibration extracts your proportions and cleans the background automatically.
          </p>

          {stage === "idle" && (
            <>
              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="user"
                style={{ display: "none" }}
                onChange={(e) => handleFile(e.target.files?.[0])}
              />

              <div
                className={`dz ${drag ? "drag" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault(); setDrag(false)
                  handleFile(e.dataTransfer.files?.[0])
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--surface-2)", margin: "0 auto 14px", display: "grid", placeItems: "center", border: "1px solid var(--line)" }}>
                  <IconUpload size={22}/>
                </div>
                <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>Drop your photo here</div>
                <div style={{ fontSize: 13, color: "var(--fg-2)", marginBottom: 18 }}>or browse · JPG, PNG, HEIC up to 20MB</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                  <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
                    <IconUpload size={14}/> Upload photo
                  </button>
                  <button className="btn btn-ghost" onClick={() => cameraInputRef.current?.click()}>
                    <IconCamera size={14}/> Use camera
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 20 }}>
                {[
                  { t: "Full-body",      s: "Head to feet visible" },
                  { t: "Plain backdrop", s: "Flat lighting is best" },
                  { t: "Fitted clothes", s: "Avoid baggy silhouettes" },
                ].map((g, i) => (
                  <div key={i} style={{ padding: "14px", border: "1px solid var(--line)", borderRadius: 12 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-2)", marginBottom: 8 }}/>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{g.t}</div>
                    <div style={{ fontSize: 12, color: "var(--fg-3)" }}>{g.s}</div>
                  </div>
                ))}
              </div>

              {gallery.length > 0 && (
                <div className="card" style={{ marginTop: 16, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase", color: "var(--fg-3)", fontWeight: 600 }}>
                      My mirror uploads
                    </div>
                    <div style={{ fontSize: 12, color: "var(--fg-3)" }}>{gallery.length} saved</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                    {gallery.map((item) => (
                      <div key={item.id} style={{ position: "relative", borderRadius: 10, overflow: "hidden", border: "1px solid var(--line)" }}>
                        <img
                          src={item.dataUrl}
                          alt="mirror upload"
                          style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover", cursor: "pointer" }}
                          onClick={() => handlePickFromGallery(item)}
                        />
                        <button
                          type="button"
                          onClick={() => setPendingDelete(item)}
                          style={{
                            position: "absolute", top: 6, right: 6, width: 22, height: 22,
                            borderRadius: "50%", border: "1px solid var(--line)", background: "var(--surface)",
                            color: "var(--fg)", display: "grid", placeItems: "center", cursor: "pointer"
                          }}
                          title="Delete photo"
                        >
                          <IconClose size={12}/>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {stage !== "idle" && (
            <div className="card" style={{ padding: 24 }}>
              <div className="h-eyebrow" style={{ marginBottom: 16 }}>— Processing</div>
              {steps.map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%",
                    background: s.done ? "var(--accent-2)" : "var(--surface-2)",
                    border: `1px solid ${s.done ? "var(--accent-2)" : "var(--line)"}`,
                    display: "grid", placeItems: "center", color: "var(--bg)",
                    animation: s.active ? "pulse 1s ease-in-out infinite" : "none"
                  }}>
                    {s.done && <IconCheck size={12}/>}
                  </div>
                  <div style={{ fontSize: 14, color: s.done ? "var(--fg)" : "var(--fg-2)" }}>{s.label}</div>
                  {s.active && (
                    <div style={{ marginLeft: "auto", width: 14, height: 14, border: "2px solid var(--line)", borderTopColor: "var(--accent-2)", borderRadius: "50%", animation: "rot 0.8s linear infinite" }}/>
                  )}
                </div>
              ))}
              {stage === "done" && (
                <button className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center", marginTop: 18 }} onClick={() => go("tryon")}>
                  Continue to try-on <IconArrowRight size={14}/>
                </button>
              )}
            </div>
          )}
        </div>

        <div style={{ position: "sticky", top: 90 }}>
          <div className="card" style={{ aspectRatio: "3/4", position: "relative", overflow: "hidden" }}>
            {preview
              ? <img src={preview} alt="uploaded" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
              : <AvatarIllus pose="front" showScan={stage === "analyzing"}/>
            }
            {stage === "analyzing" && (
              <>
                {[
                  { l: "SHOULDER · 42cm", top: "24%", left: "18%" },
                  { l: "CHEST · 96cm",    top: "38%", right: "12%" },
                  { l: "HIP · 94cm",      top: "58%", left: "16%" },
                  { l: "INSEAM · 78cm",   top: "76%", right: "14%" },
                ].map((pt, i) => (
                  <div key={i} style={{
                    position: "absolute", top: pt.top, left: pt.left, right: pt.right,
                    fontFamily: "var(--mono)", fontSize: 10, letterSpacing: 0.8,
                    background: "color-mix(in oklab, var(--surface) 70%, transparent)",
                    padding: "4px 8px", borderRadius: 999, border: "1px solid var(--line)",
                    color: "var(--fg)", backdropFilter: "blur(4px)",
                    animation: `fadeIn 0.4s ease ${i * 0.2}s both`
                  }}>{pt.l}</div>
                ))}
              </>
            )}
            {stage === "done" && (
              <div className="badge" style={{ position: "absolute", bottom: 14, left: 14, background: "var(--fg)", color: "var(--bg)", borderColor: "var(--fg)" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-2)", boxShadow: "0 0 10px var(--accent-2)" }}/>
                MIRROR READY
              </div>
            )}
          </div>
          <div className="micro" style={{ marginTop: 14, textAlign: "center" }}>
            Your photo is processed on-device. No cloud upload without consent.
          </div>
        </div>
      </div>

      {pendingDelete && (
        <div
          onClick={() => setPendingDelete(null)}
          style={{
            position: "fixed", inset: 0, background: "color-mix(in oklab, #000 45%, transparent)",
            zIndex: 200, display: "grid", placeItems: "center", padding: 20
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card"
            style={{ width: "min(420px, 96vw)", padding: 18 }}
          >
            <div className="h-3" style={{ marginBottom: 8 }}>Delete uploaded photo?</div>
            <div style={{ fontSize: 13, color: "var(--fg-2)", marginBottom: 14 }}>
              This removes the photo from your mirror uploads. You can upload it again later.
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button className="btn btn-ghost" onClick={() => setPendingDelete(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
