import { useState, useEffect } from 'react'
import { CATALOG } from '../data/catalog'
import { GarmentTile } from '../components/Illustrations'
import { IconFilter, IconHeart, IconSparkle } from '../components/Icons'
import { productsApi } from '../api/products'

const CAT_MAP = { Tops: "tops", Bottoms: "bottoms", Shoes: "shoes", Dresses: "one-pieces" }

function toDisplayProduct(p) {
  // normalise backend product shape to match the mock shape Catalog/Product expect
  return {
    id:    p.id,
    name:  p.name,
    brand: p.brand,
    price: p.price,
    kind:  p.category === "tops" ? "top" : p.category === "bottoms" ? "pants" : p.category === "shoes" ? "shoe" : "dress",
    tone:  "a",
    tags:  p.tags || [],
    cat:   p.category.charAt(0).toUpperCase() + p.category.slice(1),
    _raw:  p,
  }
}

export const Catalog = ({ go }) => {
  const [cat, setCat]     = useState("All")
  const [sort, setSort]   = useState("Curated")
  const [products, setProducts] = useState(null) // null = loading
  const cats = ["All", "Tops", "Bottoms", "Shoes", "Dresses"]

  useEffect(() => {
    const params = cat !== "All" ? { category: CAT_MAP[cat] } : {}
    productsApi.list({ ...params, limit: 100 })
      .then(data => setProducts(data.length > 0 ? data.map(toDisplayProduct) : null))
      .catch(() => setProducts(null))
  }, [cat])

  // fall back to mock data when backend has no products yet
  const raw = products ?? (cat === "All" ? CATALOG : CATALOG.filter(p => p.cat === cat))
  const list = sort === "Price"
    ? [...raw].sort((a, b) => a.price - b.price)
    : raw

  return (
    <div className="page screen-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24, gap: 20, flexWrap: "wrap" }}>
        <div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>
            — {list.length} pieces · Spring 26{products === null && " (demo)"}
          </div>
          <h1 className="h-1">The <em style={{ fontStyle: "italic" }}>Edit.</em></h1>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button className="btn btn-ghost"><IconFilter size={14}/> Filters</button>
          <div className="seg">
            {["Curated", "Newest", "Price"].map(s => (
              <button key={s} className={sort === s ? "active" : ""} onClick={() => setSort(s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="chips" style={{ marginBottom: 24 }}>
        {cats.map(c => (
          <button key={c} className={`chip ${c === cat ? "active" : ""}`} onClick={() => setCat(c)}>{c}</button>
        ))}
        <div style={{ width: 1, height: 26, background: "var(--line)", alignSelf: "center", margin: "0 6px" }}/>
        {["Under $100", "AI-Picked", "New", "Sustainable", "Premium"].map(t => (
          <button key={t} className="chip">{t}</button>
        ))}
      </div>

      <div className="catalog-grid">
        {list.map(p => (
          <div key={p.id} className="card" style={{ cursor: "pointer" }} onClick={() => go("product", p)}>
            <div style={{ aspectRatio: "3/4", position: "relative", background: "var(--surface-2)" }}>
              {p.image
                ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                : <GarmentTile kind={p.kind} tone={p.tone}/>
              }
              {p.tags?.[0] && (
                <div className="badge" style={{ position: "absolute", top: 10, left: 10, background: "var(--fg)", color: "var(--bg)", borderColor: "var(--fg)" }}>
                  {p.tags[0]}
                </div>
              )}
              <button style={{
                position: "absolute", top: 10, right: 10, width: 32, height: 32, borderRadius: 999,
                background: "color-mix(in oklab, var(--surface) 70%, transparent)", backdropFilter: "blur(6px)",
                border: "1px solid var(--line)", color: "var(--fg)", display: "grid", placeItems: "center", cursor: "pointer"
              }} onClick={(e) => e.stopPropagation()}>
                <IconHeart size={14}/>
              </button>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <div className="micro" style={{ marginBottom: 4 }}>{p.brand}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontSize: 14, lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ fontFamily: "var(--serif)", fontSize: 17 }}>${p.price}</div>
              </div>
              <button className="btn btn-ghost" style={{ marginTop: 12, padding: "8px 12px", fontSize: 12, justifyContent: "center", width: "100%" }}
                onClick={(e) => { e.stopPropagation(); go("tryon", p) }}>
                <IconSparkle size={12}/> Try on
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
