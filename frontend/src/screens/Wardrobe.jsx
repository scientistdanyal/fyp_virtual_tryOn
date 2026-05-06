import { useState, useEffect } from 'react'
import { AvatarIllus, GarmentTile } from '../components/Illustrations'
import { AuthImage } from '../components/AuthImage'
import { IconSparkle, IconCart, IconClose } from '../components/Icons'
import { tryonImageRelativePath } from '../api/client'
import { wardrobeApi } from '../api/wardrobe'

const CATEGORIES = ["tops", "bottoms", "one-pieces", "accessories"]

const isTryonSavedLook = (item) =>
  (item.tags || []).some((t) => t === "try-on" || t === "preview")

const resolveWardrobeImagePath = (imageUrl) => {
  if (!imageUrl) return null
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("data:")) return null
  return tryonImageRelativePath(imageUrl)
}

function AddItemModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: "", brand: "", category: "tops", color: "", size: "", tags: "" })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = () => {
    if (!form.name.trim()) return
    onSave({
      name: form.name.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category,
      color: form.color.trim() || undefined,
      size: form.size.trim() || undefined,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    })
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="card" style={{ padding: 28, width: 420, maxWidth: "92vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div className="h-3">Add to wardrobe</div>
          <button className="icon-btn" onClick={onClose}><IconClose size={14}/></button>
        </div>
        {[["Name *", "name", "text"], ["Brand", "brand", "text"], ["Color", "color", "text"], ["Size", "size", "text"], ["Tags (comma-separated)", "tags", "text"]].map(([label, key]) => (
          <div className="field" key={key}>
            <label>{label}</label>
            <input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={label.replace(" *","")}/>
          </div>
        ))}
        <div className="field">
          <label>Category</label>
          <select value={form.category} onChange={e => set("category", e.target.value)}
            style={{ width: "100%", padding: "10px 12px", borderRadius: 8, background: "var(--bg-2)", border: "1px solid var(--line)", color: "var(--fg)", fontSize: 13 }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={submit}>Add item</button>
        </div>
      </div>
    </div>
  )
}

export const Wardrobe = ({ go, seed }) => {
  const [tab, setTab]     = useState(seed?.tab || "Looks")
  const [items, setItems] = useState([])
  const [lookItems, setLookItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [showAdd, setShowAdd] = useState(false)

  useEffect(() => {
    if (seed?.tab) setTab(seed.tab)
  }, [seed])

  const loadItems = () =>
    wardrobeApi.get()
      .then((w) => {
        const all = w.items || []
        setItems(all)
        setLookItems(all.filter(isTryonSavedLook))
      })
      .catch(() => {
        setItems([])
        setLookItems([])
      })

  useEffect(() => {
    if (tab === "Pieces" || tab === "Looks") {
      setLoading(true)
      loadItems().finally(() => setLoading(false))
    }
  }, [tab])

  const addItem = async (data) => {
    try {
      const item = await wardrobeApi.add(data)
      setItems(prev => [item, ...prev])
      if (isTryonSavedLook(item)) {
        setLookItems((prev) => [item, ...prev])
      }
      setShowAdd(false)
    } catch {}
  }

  const removeItem = async (id) => {
    try {
      await wardrobeApi.remove(id)
      setItems(prev => prev.filter(i => i.id !== id))
      setLookItems(prev => prev.filter(i => i.id !== id))
    } catch {}
  }

  return (
    <div className="page screen-enter">
      {showAdd && <AddItemModal onClose={() => setShowAdd(false)} onSave={addItem}/>}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>
            — {tab === "Pieces" ? `${items.length} items`
              : tab === "Looks" ? `${lookItems.length} look${lookItems.length === 1 ? "" : "s"} saved`
              : "Favorites"}
          </div>
          <h1 className="h-1">Your <em style={{ fontStyle: "italic" }}>wardrobe.</em></h1>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {tab === "Pieces" && (
            <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowAdd(true)}>
              + Add item
            </button>
          )}
          <div className="seg">
            {["Looks", "Pieces", "Favorites"].map(t => (
              <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
        </div>
      </div>

      {tab === "Looks" && (
        loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "var(--fg-3)", fontSize: 14 }}>Loading looks…</div>
        ) : lookItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 14, color: "var(--fg-3)", marginBottom: 16 }}>No saved try-ons yet. Run a try-on — your preview will appear here automatically.</div>
            <button className="btn btn-primary" onClick={() => go("tryon")}>Go to try-on</button>
          </div>
        ) : (
        <div className="wardrobe-grid">
          {lookItems.map((l) => {
            const garmentKind = l.category === "one-pieces" ? "dress" : "top_and_pants"
            const imgPath = resolveWardrobeImagePath(l.image_url)
            return (
            <div key={l.id} className="card" style={{ overflow: "hidden" }}>
              <div style={{ aspectRatio: "3/4", position: "relative" }}>
                {imgPath ? (
                  <AuthImage relativePath={imgPath} alt={l.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    fallback={<AvatarIllus pose="front" garment={garmentKind} accent/>}
                  />
                ) : (
                  <AvatarIllus pose="front" garment={garmentKind} accent/>
                )}
                <button type="button" aria-label="Remove" onClick={() => removeItem(l.id)} style={{
                  position: "absolute", top: 12, right: 12, width: 32, height: 32, borderRadius: 999,
                  background: "color-mix(in oklab, var(--surface) 75%, transparent)", backdropFilter: "blur(6px)",
                  border: "1px solid var(--line)", color: "var(--fg)", cursor: "pointer", display: "grid", placeItems: "center"
                }}><IconClose size={14}/></button>
              </div>
              <div style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                  <div style={{ fontFamily: "var(--serif)", fontSize: 20, letterSpacing: "-0.01em" }}>{l.name}</div>
                  {l.brand && <div className="micro">{l.brand}</div>}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center", padding: "8px", fontSize: 12 }} onClick={() => go("tryon")}>
                    <IconSparkle size={12}/> New try-on
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center", padding: "8px", fontSize: 12 }} onClick={() => go("checkout")}>
                    <IconCart size={12}/> Shop
                  </button>
                </div>
              </div>
            </div>
            )
          })}
        </div>
        )
      )}

      {tab === "Pieces" && (
        loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "var(--fg-3)", fontSize: 14 }}>Loading wardrobe…</div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 14, color: "var(--fg-3)", marginBottom: 16 }}>Your wardrobe is empty.</div>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add your first item</button>
          </div>
        ) : (
          <div className="catalog-grid">
            {items.map(item => (
              <div key={item.id} className="card" style={{ position: "relative" }}>
                <div style={{ aspectRatio: "3/4" }}>
                  {(() => {
                    const rel = resolveWardrobeImagePath(item.image_url)
                    const isHttp = item.image_url && (item.image_url.startsWith("http://") || item.image_url.startsWith("https://"))
                    if (rel) {
                      return (
                        <AuthImage relativePath={rel} alt={item.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          fallback={<GarmentTile kind={item.category === "tops" ? "top" : item.category === "bottoms" ? "pants" : "dress"} tone="a"/>}
                        />
                      )
                    }
                    if (isHttp) {
                      return (
                        <img src={item.image_url} alt={item.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      )
                    }
                    return <GarmentTile kind={item.category === "tops" ? "top" : item.category === "bottoms" ? "pants" : "dress"} tone="a"/>
                  })()}
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 999, background: "rgba(0,0,0,0.5)", border: "none", color: "#fff", cursor: "pointer", display: "grid", placeItems: "center" }}
                >
                  <IconClose size={12}/>
                </button>
                <div style={{ padding: 14 }}>
                  {item.brand && <div className="micro" style={{ marginBottom: 4 }}>{item.brand}</div>}
                  <div style={{ fontSize: 13 }}>{item.name}</div>
                  {(item.color || item.size) && (
                    <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 4 }}>
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "Favorites" && (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 14, color: "var(--fg-3)", marginBottom: 16 }}>No favorites yet. Heart pieces from the catalog when that feature is available.</div>
          <button className="btn btn-ghost" onClick={() => go("catalog")}>Browse catalog</button>
        </div>
      )}
    </div>
  )
}
