/* global React, Ic, Logo */
// Mobile responsive view of translator

function MobileTranslator() {
  return (
    <div className="sb-root" style={{
      width: 390, height: 844,
      borderRadius: 44, overflow: "hidden",
      background: "var(--bg-base)",
      border: "10px solid #1a1a1a",
      boxShadow: "0 30px 80px -10px rgba(11,27,58,0.4)",
      position: "relative",
    }}>
      {/* Status bar */}
      <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", paddingTop: 14, fontSize: 14, fontWeight: 600 }}>
        <span>9:41</span>
        <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", width: 110, height: 32, background: "#1a1a1a", borderRadius: 20 }}/>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <svg width="16" height="11" viewBox="0 0 16 11"><path d="M1 7L3 7L3 10L1 10ZM5 5L7 5L7 10L5 10ZM9 3L11 3L11 10L9 10ZM13 1L15 1L15 10L13 10Z" fill="currentColor"/></svg>
          <Ic.wifi s={14}/>
          <div style={{ width: 24, height: 11, border: "1px solid", borderRadius: 3, padding: 1, position: "relative" }}>
            <div style={{ width: "75%", height: "100%", background: "currentColor", borderRadius: 1 }}/>
          </div>
        </div>
      </div>

      {/* App header */}
      <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo size={28}/>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
          color: "white", display: "grid", placeItems: "center",
          fontWeight: 700, fontSize: 13,
        }}>TN</div>
      </div>

      {/* Flow tabs */}
      <div style={{ padding: "0 20px", marginBottom: 14 }}>
        <div style={{ display: "flex", background: "var(--bg-sunken)", padding: 4, borderRadius: "var(--r-pill)" }}>
          <div style={{ flex: 1, textAlign: "center", padding: "10px 16px", borderRadius: "var(--r-pill)", background: "var(--ink-900)", color: "white", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Ic.hand s={14}/> Ký hiệu
          </div>
          <div style={{ flex: 1, textAlign: "center", padding: "10px 16px", borderRadius: "var(--r-pill)", color: "var(--ink-500)", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Ic.mic s={14}/> Lời nói
          </div>
        </div>
      </div>

      {/* Camera area */}
      <div style={{ padding: "0 20px" }}>
        <div style={{
          height: 380,
          background: "linear-gradient(180deg, #1E3A66 0%, #0B1B3A 100%)",
          borderRadius: "var(--r-lg)", position: "relative", overflow: "hidden",
        }}>
          {/* Hand */}
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: 0.4 }}>
            <svg width="140" height="180" viewBox="0 0 100 120" fill="none">
              <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          </div>
          {[[50,28],[42,32],[58,32],[35,42],[45,46],[55,46],[65,42],[40,68],[48,70],[60,70],[68,68]].map((p, i) => (
            <div key={i} style={{ position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`, width: 7, height: 7, borderRadius: "50%", background: "var(--warm)", boxShadow: "0 0 10px rgba(242,120,75,0.8)", transform: "translate(-50%,-50%)" }}/>
          ))}

          {/* REC badge */}
          <div style={{ position: "absolute", top: 12, left: 12, display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: "rgba(11,27,58,0.6)", backdropFilter: "blur(8px)", borderRadius: "var(--r-pill)", color: "white", fontSize: 11, fontWeight: 600 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--danger)" }} className="sb-pulse-rec"/>
            REC 0:02
          </div>

          {/* Result floating */}
          <div style={{
            position: "absolute", bottom: 12, left: 12, right: 12,
            padding: "12px 14px",
            background: "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)",
            borderRadius: "var(--r-md)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Dịch ra</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, color: "var(--ink-900)", lineHeight: 1 }}>xin chào</div>
            </div>
            <button style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--warm)", border: "none", color: "white", display: "grid", placeItems: "center", boxShadow: "var(--shadow-warm)" }}>
              <Ic.play s={14}/>
            </button>
          </div>
        </div>
      </div>

      {/* Top-3 */}
      <div style={{ padding: "12px 20px" }}>
        {[["xin chào", 94.2, true], ["chào", 4.1, false], ["xin", 1.2, false]].map((r, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "7px 10px", borderRadius: 8,
            background: r[2] ? "var(--ink-050)" : "transparent",
            marginBottom: 2,
          }}>
            <span style={{ width: 18, height: 18, borderRadius: 4, background: r[2] ? "var(--ink-900)" : "var(--ink-100)", color: r[2] ? "white" : "var(--ink-500)", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700 }}>{i+1}</span>
            <span style={{ flex: 1, fontSize: 13, fontWeight: r[2] ? 600 : 500, color: "var(--ink-900)" }}>{r[0]}</span>
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{r[1]}%</span>
          </div>
        ))}
      </div>

      {/* Record FAB */}
      <div style={{ position: "absolute", bottom: 90, left: "50%", transform: "translateX(-50%)" }}>
        <button style={{
          width: 72, height: 72, borderRadius: "50%",
          background: "var(--danger)", border: "4px solid white", color: "white",
          display: "grid", placeItems: "center", cursor: "pointer",
          boxShadow: "0 10px 30px -6px rgba(209,67,67,0.5)",
        }} className="sb-pulse-rec">
          <span style={{ width: 18, height: 18, background: "white", borderRadius: 3 }}/>
        </button>
      </div>

      {/* Tab bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: "var(--bg-surface)", borderTop: "1px solid var(--ink-100)",
        padding: "10px 20px 24px",
        display: "flex", justifyContent: "space-around",
      }}>
        {[
          { icon: Ic.swap, label: "Dịch", active: true },
          { icon: Ic.book, label: "Từ điển" },
          { icon: Ic.clock, label: "Lịch sử" },
          { icon: Ic.settings, label: "Cài đặt" },
        ].map((t, i) => {
          const Icon = t.icon;
          return (
            <div key={i} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              color: t.active ? "var(--ink-900)" : "var(--ink-400)",
            }}>
              <Icon s={20}/>
              <span style={{ fontSize: 10, fontWeight: t.active ? 600 : 500 }}>{t.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

window.MobileTranslator = MobileTranslator;
