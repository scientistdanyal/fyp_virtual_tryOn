import { useState, useEffect, useRef } from 'react'
import { CATALOG } from '../data/catalog'
import { AvatarIllus, GarmentTile } from '../components/Illustrations'
import {
  IconShirt, IconPlus, IconCamera, IconSparkle, IconClose,
  IconCheck, IconCompare, IconHanger, IconCart,
  IconPants, IconDress, IconUpload
} from '../components/Icons'
import { tryonApi } from '../api/tryon'
import { tryonImageRelativePath } from '../api/client'
import { AuthImage } from '../components/AuthImage'
import { getPersonPhotos, dataUrlToFile } from '../utils/personGallery'

const CAT_TO_API = { Top: "tops", Bottom: "bottoms", Dress: "one-pieces" }

const StepCard = ({ n, title, children }) => (
  <div style={{
    background: "var(--surface)", borderRadius: 28, padding: "32px 28px",
    border: "1px solid var(--line)", display: "flex", flexDirection: "column",
    minHeight: 560,
    boxShadow: "0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px rgba(0,0,0,0.06)"
  }}>
    <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 26 }}>
      <div style={{
        width: 34, height: 34, borderRadius: "50%",
        background: "var(--accent-deep)", color: "#fff",
        display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14, flexShrink: 0
      }}>{n}</div>
      <h2 style={{
        margin: 0, fontFamily: "var(--serif)", fontSize: 30,
        lineHeight: 1.05, letterSpacing: "-0.02em", color: "var(--accent-deep)", fontWeight: 600
      }}>{title}</h2>
    </div>
    {children}
  </div>
)

export const TryOn = ({ go, seedProduct }) => {
  const [cat, setCat]     = useState("Top")
  const [outfit, setOutfit] = useState({ Top: null, Bottom: null, Dress: null })
  const [photoFile, setPhotoFile]   = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [stage, setStage]   = useState("idle") // idle | scanning | ready | error
  const [picker, setPicker] = useState(false)
  const [resultUrls, setResultUrls] = useState([])
  const [errorMsg, setErrorMsg]     = useState(null)
  const [gallery, setGallery]       = useState([])
  const [savedGarments, setSavedGarments] = useState([])
  const [garmentSelection, setGarmentSelection] = useState({ Top: null, Bottom: null, Dress: null })
  const [pendingDeleteGarment, setPendingDeleteGarment] = useState(null)
  const [garmentUploading, setGarmentUploading] = useState(false)
  const photoInputRef = useRef()
  const garmentInputRef = useRef()
  const lastSeededProductIdRef = useRef(null)

  useEffect(() => { setGallery(getPersonPhotos()) }, [])

  const loadSavedGarments = () => {
    tryonApi.listGarmentPhotos()
      .then(setSavedGarments)
      .catch(() => setSavedGarments([]))
  }

  useEffect(() => { loadSavedGarments() }, [])

  useEffect(() => {
    if (seedProduct?.id && seedProduct.id !== lastSeededProductIdRef.current) {
      const slot = seedProduct.cat === "Tops" ? "Top"
        : seedProduct.cat === "Bottoms" ? "Bottom"
        : "Dress"
      setOutfit(o => ({ ...o, [slot]: seedProduct }))
      // Keep category user-controlled; do not force-switch the active tab.
      lastSeededProductIdRef.current = seedProduct.id
    }
  }, [seedProduct])

  const handlePhotoSelect = (file) => {
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setStage("idle")
    setResultUrls([])
  }

  const handleGarmentUpload = async (file) => {
    if (!file || !file.type.startsWith("image/")) return
    setGarmentUploading(true)
    try {
      const photo = await tryonApi.uploadGarmentPhoto({
        file,
        category: CAT_TO_API[cat],
        name: file.name,
      })
      setSavedGarments(prev => [photo, ...prev])
      setGarmentSelection(s => ({ ...s, [cat]: { source: "saved", photo } }))
      setOutfit(o => ({ ...o, [cat]: null }))
      setStage("idle")
      setResultUrls([])
    } catch (e) {
      setErrorMsg(e.message || "Failed to save garment photo.")
      setStage("error")
    } finally {
      setGarmentUploading(false)
    }
  }

  const selectSavedGarment = (photo) => {
    setGarmentSelection(s => ({ ...s, [cat]: { source: "saved", photo } }))
    setOutfit(o => ({ ...o, [cat]: null }))
    setStage("idle")
    setResultUrls([])
  }

  const clearGarmentForCat = (slot = cat) => {
    setGarmentSelection(s => ({ ...s, [slot]: null }))
    setOutfit(o => ({ ...o, [slot]: null }))
    setStage("idle")
    setResultUrls([])
  }

  const confirmDeleteGarment = async () => {
    if (!pendingDeleteGarment) return
    try {
      await tryonApi.deleteGarmentPhoto(pendingDeleteGarment.id)
      setSavedGarments(prev => prev.filter(p => p.id !== pendingDeleteGarment.id))
      setGarmentSelection(s => {
        const next = { ...s }
        for (const slot of ["Top", "Bottom", "Dress"]) {
          if (next[slot]?.photo?.id === pendingDeleteGarment.id) next[slot] = null
        }
        return next
      })
    } catch (e) {
      setErrorMsg(e.message || "Failed to delete garment photo.")
      setStage("error")
    } finally {
      setPendingDeleteGarment(null)
    }
  }

  const selectCatalogProduct = (product) => {
    setOutfit(o => ({ ...o, [cat]: product }))
    setGarmentSelection(s => ({ ...s, [cat]: null }))
    setPicker(false)
    setStage("idle")
    setResultUrls([])
  }

  const selectedGarment = garmentSelection[cat]
  const catalogGarment = outfit[cat]
  const garmentProduct = catalogGarment
  const hasGarmentForCat = !!(selectedGarment || catalogGarment)
  const garmentsForCat = savedGarments.filter(g => !g.category || g.category === CAT_TO_API[cat])
  const activeGarment = cat === "Dress" ? "dress" : cat === "Bottom" ? "pants" : "shirt"

  const canRun = photoFile && hasGarmentForCat

  const runInference = async () => {
    if (!canRun) return
    const activeProduct = garmentProduct
    const apiCategory  = CAT_TO_API[cat]

    let garmentFile
    let garmentPhotoId
    if (selectedGarment?.source === "saved") {
      garmentPhotoId = selectedGarment.photo.id
    } else {
      const garmentImageSrc = activeProduct?._raw?.images?.[0] || activeProduct?.image
      if (garmentImageSrc) {
        const blob = await fetch(garmentImageSrc).then(r => r.blob())
        garmentFile = new File([blob], "garment.jpg", { type: blob.type })
      } else {
        setErrorMsg("Please upload or select a garment image.")
        setStage("error")
        return
      }
    }

    setStage("scanning")
    setErrorMsg(null)

    try {
      const result = await tryonApi.run({
        personFile: photoFile,
        garmentFile,
        garmentPhotoId,
        category: apiCategory,
        productId: activeProduct?.id,
      })
      setResultUrls(result.result_urls)
      setStage("ready")
    } catch (e) {
      setErrorMsg(e.message || "Try-on failed. Please try again.")
      setStage("error")
    }
  }

  const openWardrobe = () => {
    if (stage !== "ready" || resultUrls.length === 0) return
    go("wardrobe", { tab: "Looks" })
  }

  const cats = [
    { k: "Top",    icon: <IconShirt size={22}/>, filter: "Tops" },
    { k: "Bottom", icon: <IconPants size={22}/>, filter: "Bottoms" },
    { k: "Dress",  icon: <IconDress size={22}/>, filter: "Dresses" },
  ]

  return (
    <div className="page screen-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 26, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>— Three simple steps</div>
          <h1 className="h-1">Try it on.</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => go("results", { resultUrls, category: CAT_TO_API[cat], product: garmentProduct, garment: activeGarment })} disabled={stage !== "ready"} style={{ opacity: stage === "ready" ? 1 : 0.5 }}>
            <IconCompare size={14}/> Compare
          </button>
          <button className="btn btn-primary" onClick={openWardrobe} disabled={stage !== "ready"} style={{ opacity: stage === "ready" ? 1 : 0.5 }}>
            <IconHanger size={14}/> View wardrobe
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {/* STEP 1 */}
        <StepCard n="1" title="Choose Outfit">
          <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
            {cats.map(c => (
              <button key={c.k} onClick={() => setCat(c.k)} style={{
                flex: 1, minWidth: 70, padding: "14px 8px", borderRadius: 14,
                background: cat === c.k ? "var(--accent-deep)" : "var(--accent-tint)",
                color: cat === c.k ? "#fff" : "var(--accent-deep)",
                border: `1px solid ${cat === c.k ? "var(--accent-deep)" : "transparent"}`,
                cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                fontSize: 13, fontWeight: 600, position: "relative"
              }}>
                {(outfit[c.k] || garmentSelection[c.k]) && (
                  <span style={{
                    position: "absolute", top: 6, right: 6, width: 14, height: 14,
                    borderRadius: "50%", background: "var(--ok)", color: "#fff",
                    display: "grid", placeItems: "center"
                  }}><IconCheck size={9} sw={3}/></span>
                )}
                {c.icon}
                <span>{c.k}</span>
              </button>
            ))}
          </div>

          {garmentsForCat.length > 0 && !hasGarmentForCat && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "var(--fg-3)", textTransform: "uppercase", marginBottom: 8 }}>
                Your saved garments
              </div>
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                {garmentsForCat.map(g => (
                  <div key={g.id} style={{ position: "relative", flexShrink: 0 }}>
                    <div onClick={() => selectSavedGarment(g)} style={{
                      width: 68, height: 90, borderRadius: 10, overflow: "hidden", cursor: "pointer",
                      border: selectedGarment?.photo?.id === g.id ? "2px solid var(--accent-deep)" : "2px solid var(--accent-soft-2)",
                    }}>
                      <AuthImage relativePath={tryonImageRelativePath(g.image_url)} alt="saved garment" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                    </div>
                    <button type="button" onClick={() => setPendingDeleteGarment(g)} style={{
                      position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%",
                      border: "1px solid var(--line)", background: "var(--surface)", color: "var(--fg)",
                      display: "grid", placeItems: "center", cursor: "pointer"
                    }} title="Delete garment">
                      <IconClose size={10}/>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <input
            ref={garmentInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={e => {
              handleGarmentUpload(e.target.files?.[0])
              e.target.value = ""
            }}
          />

          <div
            onClick={() => {
              if (!hasGarmentForCat && !garmentUploading) garmentInputRef.current?.click()
            }}
            style={{
            flex: 1, minHeight: 340, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            border: "2px dashed var(--accent-soft-2)", borderRadius: 18,
            background: hasGarmentForCat ? "var(--accent-tint)" : "transparent",
            position: "relative", overflow: "hidden", transition: "background 0.2s",
            cursor: hasGarmentForCat ? "default" : "pointer"
          }}>
            {hasGarmentForCat ? (
              <>
                <div
                  onClick={() => {
                    if (selectedGarment) garmentInputRef.current?.click()
                    else setPicker(true)
                  }}
                  style={{ flex: 1, width: "100%", borderRadius: 14, overflow: "hidden", background: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                >
                  {selectedGarment ? (
                    <AuthImage
                      relativePath={tryonImageRelativePath(selectedGarment.photo.image_url)}
                      alt="saved garment"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  ) : garmentProduct?.image ? (
                    <img src={garmentProduct.image} alt={garmentProduct.name} style={{ width: "100%", height: "100%", objectFit: "contain" }}/>
                  ) : (
                    <GarmentTile kind={garmentProduct.kind} tone={garmentProduct.tone}/>
                  )}
                </div>
                <div style={{ marginTop: 14, textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 500, color: "var(--accent-deep)" }}>
                    {selectedGarment ? (selectedGarment.photo.name || "Your upload") : garmentProduct?.name}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 2 }}>Tap to change</div>
                  <button
                    type="button"
                    className="micro"
                    style={{ marginTop: 8, background: "none", border: "none", color: "var(--fg-3)", textDecoration: "underline", cursor: "pointer" }}
                    onClick={(e) => { e.stopPropagation(); setPicker(true) }}
                  >
                    or browse catalog
                  </button>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); clearGarmentForCat() }} style={{
                  position: "absolute", top: 14, right: 14, zIndex: 3,
                  width: 30, height: 30, borderRadius: "50%",
                  background: "var(--surface)", border: "1px solid var(--line)",
                  display: "grid", placeItems: "center", cursor: "pointer", color: "var(--fg)"
                }}><IconClose size={14}/></button>
              </>
            ) : (
              <>
                <div style={{
                  width: 64, height: 64, borderRadius: "50%",
                  border: "2.5px solid var(--accent-deep)",
                  display: "grid", placeItems: "center",
                  color: "var(--accent-deep)", marginBottom: 20
                }}>
                  <IconPlus size={28} sw={2.5}/>
                </div>
                <div style={{ fontSize: 18, color: "var(--fg-2)", textAlign: "center", lineHeight: 1.4, fontFamily: "var(--serif)" }}>
                  {garmentUploading ? "Saving garment…" : <>Click to upload<br/>{cat.toLowerCase()} image</>}
                </div>
                <button
                  type="button"
                  className="micro"
                  style={{ marginTop: 14, background: "none", border: "none", color: "var(--fg-3)", textDecoration: "underline", cursor: "pointer" }}
                  onClick={(e) => { e.stopPropagation(); setPicker(true) }}
                >
                  or browse catalog
                </button>
              </>
            )}
          </div>
        </StepCard>

        {/* STEP 2 */}
        <StepCard n="2" title="Upload Photo">
          <input ref={photoInputRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => handlePhotoSelect(e.target.files[0])}/>

          {/* Gallery strip — shown when saved photos exist */}
          {gallery.length > 0 && !photoPreview && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "var(--fg-3)", textTransform: "uppercase", marginBottom: 8 }}>
                Your mirror photos
              </div>
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                {gallery.map(g => (
                  <div key={g.id} onClick={async () => {
                    const file = await dataUrlToFile(g.dataUrl, g.name)
                    handlePhotoSelect(file)
                  }} style={{
                    flexShrink: 0, width: 68, height: 90, borderRadius: 10,
                    overflow: "hidden", cursor: "pointer", border: "2px solid var(--accent-soft-2)",
                    transition: "border-color 0.15s"
                  }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent-deep)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "var(--accent-soft-2)"}
                  >
                    <img src={g.dataUrl} alt="saved" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                  </div>
                ))}
                {/* Upload new tile */}
                <div onClick={() => photoInputRef.current.click()} style={{
                  flexShrink: 0, width: 68, height: 90, borderRadius: 10,
                  border: "2px dashed var(--accent-soft-2)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  gap: 4, color: "var(--fg-3)", fontSize: 10, fontWeight: 600, letterSpacing: 0.5
                }}>
                  <IconUpload size={16}/>
                  NEW
                </div>
              </div>
            </div>
          )}

          <div onClick={() => !photoPreview && photoInputRef.current.click()} style={{
            flex: 1, minHeight: gallery.length > 0 ? 300 : 400, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", cursor: photoPreview ? "default" : "pointer",
            border: "2px dashed var(--accent-soft-2)", borderRadius: 18,
            background: photoPreview ? "var(--accent-tint)" : "transparent",
            position: "relative", overflow: "hidden", transition: "background 0.2s"
          }}>
            {photoPreview ? (
              <>
                <img src={photoPreview} alt="person" style={{ position: "absolute", inset: 10, borderRadius: 14, width: "calc(100% - 20px)", height: "calc(100% - 20px)", objectFit: "cover" }}/>
                <button onClick={(e) => { e.stopPropagation(); setPhotoFile(null); setPhotoPreview(null); setStage("idle") }} style={{
                  position: "absolute", top: 14, right: 14, zIndex: 3,
                  width: 30, height: 30, borderRadius: "50%",
                  background: "var(--surface)", border: "1px solid var(--line)",
                  display: "grid", placeItems: "center", cursor: "pointer", color: "var(--fg)"
                }}><IconClose size={14}/></button>
                <div className="badge" style={{ position: "absolute", bottom: 14, left: 14, zIndex: 3, background: "var(--accent-deep)", color: "#fff", borderColor: "var(--accent-deep)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }}/> PHOTO READY
                </div>
              </>
            ) : (
              <>
                <div style={{
                  width: 80, height: 80, borderRadius: 14,
                  background: "var(--accent-deep)", display: "grid", placeItems: "center",
                  color: "#fff", marginBottom: 24
                }}>
                  <IconCamera size={34}/>
                </div>
                <div style={{ fontSize: 18, color: "var(--fg-2)", textAlign: "center", lineHeight: 1.5, fontFamily: "var(--serif)", maxWidth: 220 }}>
                  {gallery.length > 0 ? "Select above or upload new" : "Click to upload or drag photo here"}
                </div>
                <div className="micro" style={{ marginTop: 20, color: "var(--fg-3)" }}>
                  JPG · PNG · HEIC · up to 20MB
                </div>
              </>
            )}
          </div>

          {canRun && stage === "idle" && (
            <button className="btn btn-primary" style={{ marginTop: 14, width: "100%", justifyContent: "center" }} onClick={runInference}>
              <IconSparkle size={14}/> Generate try-on
            </button>
          )}
        </StepCard>

        {/* STEP 3 */}
        <StepCard n="3" title="Preview Result">
          <div style={{
            flex: 1, minHeight: 400, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            border: "2px dashed var(--accent-soft-2)", borderRadius: 18,
            background: stage === "ready" ? "var(--accent-tint)" : "transparent",
            position: "relative", overflow: "hidden"
          }}>
            {stage === "idle" && (
              <>
                <div style={{ color: "var(--accent-deep)", marginBottom: 24 }}>
                  <IconSparkle size={48} sw={2}/>
                </div>
                <div style={{ fontSize: 18, color: "var(--fg-2)", textAlign: "center", lineHeight: 1.5, fontFamily: "var(--serif)", maxWidth: 200 }}>
                  Your outfit<br/>will appear here
                </div>
                <div className="micro" style={{ marginTop: 20, color: "var(--fg-3)", textAlign: "center", maxWidth: 220 }}>
                  Pick an item and upload a photo to begin
                </div>
              </>
            )}
            {stage === "scanning" && (
              <div style={{ position: "absolute", inset: 10, borderRadius: 14, overflow: "hidden" }}>
                <AvatarIllus pose="front" garment={activeGarment} showScan/>
                <div style={{
                  position: "absolute", top: 14, left: 14, right: 14,
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 14px", borderRadius: 999,
                  background: "color-mix(in oklab, var(--surface) 80%, transparent)",
                  backdropFilter: "blur(8px)", border: "1px solid var(--line)",
                  fontFamily: "var(--mono)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase"
                }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", border: "2px solid var(--accent-deep)", borderTopColor: "transparent", animation: "rot 0.8s linear infinite" }}/>
                  Generating your preview…
                </div>
              </div>
            )}
            {stage === "error" && (
              <div style={{ textAlign: "center", padding: 20 }}>
                <div style={{ fontSize: 13, color: "var(--fg-3)", marginBottom: 12 }}>{errorMsg}</div>
                <button className="btn btn-ghost" onClick={() => setStage("idle")}>Try again</button>
              </div>
            )}
            {stage === "ready" && (
              <>
                {resultUrls[0] ? (
                  <div style={{ position: "absolute", inset: 10, borderRadius: 14, overflow: "hidden", width: "calc(100% - 20px)", height: "calc(100% - 20px)" }}>
                    <AuthImage
                      relativePath={tryonImageRelativePath(resultUrls[0])}
                      alt="try-on result"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                ) : (
                  <div style={{ position: "absolute", inset: 10, borderRadius: 14, overflow: "hidden" }}>
                    <AvatarIllus pose="front" garment={activeGarment}/>
                  </div>
                )}
                <div className="badge" style={{ position: "absolute", top: 14, left: 14, background: "var(--accent-deep)", color: "#fff", borderColor: "var(--accent-deep)", zIndex: 3 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }}/> 94% MATCH
                </div>
                <div style={{ position: "absolute", bottom: 14, left: 14, right: 14, zIndex: 3, display: "flex", gap: 8 }}>
                  <button className="btn" style={{ flex: 1, justifyContent: "center", background: "var(--surface)", border: "1px solid var(--line)", fontSize: 12, padding: "10px" }} onClick={() => go("results", { resultUrls, category: CAT_TO_API[cat], product: garmentProduct, garment: activeGarment })}>
                    <IconCompare size={12}/> Compare
                  </button>
                  <button className="btn" style={{ flex: 1, justifyContent: "center", background: "var(--accent-deep)", color: "#fff", fontSize: 12, padding: "10px" }} onClick={() => go("checkout", garmentProduct)}>
                    <IconCart size={12}/> Buy
                  </button>
                </div>
              </>
            )}
          </div>
        </StepCard>
      </div>

      {/* Picker modal */}
      {picker && (
        <div onClick={() => setPicker(false)} style={{
          position: "fixed", inset: 0, background: "color-mix(in oklab, #000 50%, transparent)",
          zIndex: 200, display: "grid", placeItems: "center", padding: 20, backdropFilter: "blur(4px)"
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: "var(--surface)", borderRadius: 22, padding: 26,
            maxWidth: 860, width: "100%", maxHeight: "82vh", overflow: "auto",
            border: "1px solid var(--line)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div>
                <div className="h-eyebrow" style={{ marginBottom: 6 }}>— Choose a {cat.toLowerCase()}</div>
                <div className="h-2">Pick from the edit</div>
              </div>
              <button onClick={() => setPicker(false)} style={{
                width: 36, height: 36, borderRadius: "50%", background: "var(--surface-2)",
                border: "1px solid var(--line)", cursor: "pointer", display: "grid", placeItems: "center", color: "var(--fg)"
              }}><IconClose size={16}/></button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {CATALOG.filter(p => p.cat === cats.find(c => c.k === cat)?.filter).map(p => (
                <div key={p.id} className="card" style={{ cursor: "pointer" }}
                  onClick={() => selectCatalogProduct(p)}>
                  <div style={{ aspectRatio: "3/4", background: "#f5f5f5", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {p.image
                      ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "contain" }}/>
                      : <GarmentTile kind={p.kind} tone={p.tone}/>
                    }
                  </div>
                  <div style={{ padding: 12 }}>
                    <div className="micro" style={{ marginBottom: 4 }}>{p.brand}</div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div style={{ fontSize: 13 }}>{p.name}</div>
                      <div style={{ fontFamily: "var(--serif)", fontSize: 15 }}>${p.price}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {pendingDeleteGarment && (
        <div
          onClick={() => setPendingDeleteGarment(null)}
          style={{
            position: "fixed", inset: 0, background: "color-mix(in oklab, #000 45%, transparent)",
            zIndex: 200, display: "grid", placeItems: "center", padding: 20
          }}
        >
          <div onClick={(e) => e.stopPropagation()} className="card" style={{ width: "min(420px, 96vw)", padding: 18 }}>
            <div className="h-3" style={{ marginBottom: 8 }}>Delete saved garment?</div>
            <div style={{ fontSize: 13, color: "var(--fg-2)", marginBottom: 14 }}>
              This removes the garment from your account. You can upload it again later.
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button className="btn btn-ghost" onClick={() => setPendingDeleteGarment(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmDeleteGarment}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
