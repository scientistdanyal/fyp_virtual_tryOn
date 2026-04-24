import { useState } from 'react'
import { CATALOG } from '../data/catalog'
import { GarmentTile } from '../components/Illustrations'
import { IconArrowLeft, IconCheck, IconLock, IconSparkle, IconCard, IconApple, IconGoogle } from '../components/Icons'

const Block = ({ title, children }) => (
  <div style={{ marginBottom: 22, padding: 20, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface)" }}>
    <div className="h-3" style={{ marginBottom: 14 }}>{title}</div>
    {children}
  </div>
)

const Field = ({ label, value }) => (
  <div style={{ margin: "8px 0" }}>
    <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: 1.4, marginBottom: 6 }}>{label}</div>
    <input defaultValue={value} style={{
      width: "100%", padding: "10px 12px", borderRadius: 8,
      background: "var(--bg-2)", border: "1px solid var(--line)", color: "var(--fg)", outline: "none", fontSize: 13
    }}/>
  </div>
)

const DeliveryOpt = ({ t, s, p, active }) => (
  <div style={{
    padding: 14, borderRadius: 10, cursor: "pointer",
    border: `1px solid ${active ? "var(--fg)" : "var(--line)"}`,
    background: active ? "var(--surface-2)" : "transparent"
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
      <div style={{ fontSize: 13, fontWeight: 500 }}>{t}</div>
      <div style={{ fontSize: 13 }}>{p}</div>
    </div>
    <div style={{ fontSize: 12, color: "var(--fg-3)" }}>{s}</div>
  </div>
)

const PayMethod = ({ icon, label, active }) => (
  <div style={{
    padding: "14px 12px", borderRadius: 10, cursor: "pointer",
    border: `1px solid ${active ? "var(--fg)" : "var(--line)"}`,
    background: active ? "var(--surface-2)" : "transparent",
    display: "flex", alignItems: "center", gap: 8, fontSize: 13, justifyContent: "center"
  }}>
    {icon} {label}
  </div>
)

export const Checkout = ({ go, seed }) => {
  const [success, setSuccess] = useState(false)
  const rawItems = seed ? [seed, CATALOG[4], CATALOG[8]] : [CATALOG[0], CATALOG[4], CATALOG[8]]
  // deduplicate by id so a seed product already in the default list doesn't repeat
  const seen = new Set()
  const items = rawItems.filter(i => seen.has(i.id) ? false : seen.add(i.id))
  const subtotal = items.reduce((s, i) => s + i.price, 0)
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + tax

  return (
    <div className="page screen-enter">
      <button className="btn btn-ghost" style={{ marginBottom: 18 }} onClick={() => go("catalog")}>
        <IconArrowLeft size={14}/> Continue shopping
      </button>

      {success ? (
        <div style={{ textAlign: "center", padding: "80px 20px", maxWidth: 560, margin: "0 auto" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 22px", display: "grid", placeItems: "center", background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
            <IconCheck size={30} style={{ color: "var(--accent-2)" }}/>
          </div>
          <div className="h-eyebrow" style={{ marginBottom: 10 }}>— Order #FM-28047</div>
          <h1 className="h-1" style={{ marginBottom: 12 }}>Order <em style={{ fontStyle: "italic" }}>placed.</em></h1>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>
            Your pieces are on their way. We'll ping you when they ship — estimated arrival <b style={{ color: "var(--fg)" }}>Apr 25–27</b>.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24 }}>
            <button className="btn btn-primary" onClick={() => go("home")}>Back to home</button>
            <button className="btn btn-ghost" onClick={() => go("wardrobe")}>View wardrobe</button>
          </div>
        </div>
      ) : (
        <div className="check-grid">
          <div>
            <h1 className="h-1" style={{ marginBottom: 4 }}>Checkout.</h1>
            <div className="muted" style={{ marginBottom: 28, fontSize: 14 }}>{items.length} pieces · fit-guaranteed by Fitmirror</div>

            <Block title="1 · Delivery">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label="First name" value="Ayla"/>
                <Field label="Last name"  value="Reyes"/>
              </div>
              <Field label="Address" value="Studio 4, Lane 17, Clifton Block 5"/>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <Field label="City"    value="Karachi"/>
                <Field label="Postal"  value="75600"/>
                <Field label="Country" value="Pakistan"/>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
                <DeliveryOpt active t="Standard" s="2–3 days" p="Free"/>
                <DeliveryOpt t="Express" s="Next day" p="$14"/>
              </div>
            </Block>

            <Block title="2 · Payment">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                <PayMethod icon={<IconCard size={16}/>}   label="Card"       active/>
                <PayMethod icon={<IconApple size={16}/>}  label="Apple Pay"/>
                <PayMethod icon={<IconGoogle size={14}/>} label="Google Pay"/>
              </div>
              <Field label="Card number" value="4242 4242 4242 4242"/>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label="Expiry" value="09 / 28"/>
                <Field label="CVC"    value="•••"/>
              </div>
            </Block>

            <button className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }} onClick={() => setSuccess(true)}>
              <IconLock size={14}/> Place order · ${total}
            </button>
            <div style={{ textAlign: "center", fontSize: 12, color: "var(--fg-3)", marginTop: 14 }}>
              Protected by Fitmirror Fit Guarantee · Free 30-day returns if the drape doesn't match.
            </div>
          </div>

          <div>
            <div className="card" style={{ padding: 20, position: "sticky", top: 90 }}>
              <div className="h-eyebrow" style={{ marginBottom: 14 }}>Your bag</div>
              {items.map(i => (
                <div key={i.id} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                  <div style={{ width: 56, height: 70, borderRadius: 8, overflow: "hidden", border: "1px solid var(--line)" }}>
                    <GarmentTile kind={i.kind} tone={i.tone}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="micro" style={{ marginBottom: 2 }}>{i.brand}</div>
                    <div style={{ fontSize: 13, marginBottom: 4 }}>{i.name}</div>
                    <div style={{ fontSize: 12, color: "var(--fg-3)" }}>Size M · Obsidian</div>
                  </div>
                  <div style={{ fontFamily: "var(--serif)", fontSize: 16 }}>${i.price}</div>
                </div>
              ))}
              <div style={{ paddingTop: 14, fontSize: 13 }}>
                {[["Subtotal", `$${subtotal}`], ["Shipping", "Free"], ["Tax", `$${tax}`]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", color: "var(--fg-2)" }}>
                    <span>{k}</span><span>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0 4px", borderTop: "1px solid var(--line)", marginTop: 8, fontSize: 18, fontFamily: "var(--serif)" }}>
                  <span>Total</span><span>${total}</span>
                </div>
              </div>
              <div style={{ marginTop: 16, padding: 12, borderRadius: 10, background: "var(--surface-2)", display: "flex", gap: 10 }}>
                <IconSparkle size={14} style={{ color: "var(--accent-2)", flexShrink: 0, marginTop: 2 }}/>
                <div style={{ fontSize: 12, color: "var(--fg-2)", lineHeight: 1.5 }}>
                  Fit-matched to your mirror. Expected <b style={{ color: "var(--fg)" }}>94% silhouette fit</b>.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
