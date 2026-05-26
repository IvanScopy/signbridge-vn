/* global React, Ic, Logo */
// Creative translator — single-stage immersive. Camera is the whole canvas.
// More confident, conversation-feel. Less form-y.

function TranslatorImmersive() {
  return (
    <div className="sb-root" style={{
      width: 1440, height: 900, position: "relative", overflow: "hidden",
      background: "linear-gradient(180deg, #051028 0%, #0B1B3A 100%)",
    }}>
      {/* Camera fullscreen */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Faux video gradient */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(circle at 50% 40%, #1E3A66 0%, #0B1B3A 60%, #051028 100%)",
        }}/>

        {/* Big hand silhouette */}
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: 0.45 }}>
          <svg width="420" height="540" viewBox="0 0 100 120" fill="none">
            <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
        </div>

        {/* Landmark dots */}
        {[[50,28],[42,32],[58,32],[35,42],[45,46],[55,46],[65,42],[40,68],[48,70],[60,70],[68,68],[30,86],[52,100]].map((p, i) => (
          <div key={i} style={{
            position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`,
            width: 10, height: 10, borderRadius: "50%",
            background: "var(--warm)",
            boxShadow: "0 0 16px var(--warm), 0 0 4px white",
            transform: "translate(-50%,-50%)",
          }}/>
        ))}

        {/* Vignette */}
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 200px rgba(0,0,0,0.7)" }}/>
      </div>

      {/* — Top bar — */}
      <div style={{
        position: "relative", padding: "20px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Logo mark="white"/>

        {/* Center flow indicator */}
        <div style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "10px 22px",
          background: "rgba(255,255,255,0.08)", backdropFilter: "blur(20px)",
          borderRadius: "var(--r-pill)", border: "1px solid rgba(255,255,255,0.12)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "white", fontSize: 14, fontWeight: 600 }}>
            <Ic.hand s={16}/> Ký hiệu
          </div>
          <Ic.arrowRight s={14}/>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.5)", fontSize: 14, fontWeight: 500 }}>
            <Ic.speaker s={16}/> Lời nói
          </div>
          <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.15)", margin: "0 4px" }}/>
          <button style={{ background: "transparent", border: "none", color: "white", display: "flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer", fontWeight: 500 }}>
            <Ic.swap s={14}/> Đổi
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.08)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.12)", color: "white", display: "grid", placeItems: "center", cursor: "pointer" }}>
            <Ic.clock s={16}/>
          </button>
          <button style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.08)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.12)", color: "white", display: "grid", placeItems: "center", cursor: "pointer" }}>
            <Ic.settings s={16}/>
          </button>
        </div>
      </div>

      {/* — Recording badge — */}
      <div style={{
        position: "absolute", top: 90, left: "50%", transform: "translateX(-50%)",
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 16px",
        background: "rgba(209,67,67,0.2)", backdropFilter: "blur(20px)",
        borderRadius: "var(--r-pill)", border: "1px solid rgba(209,67,67,0.4)",
        color: "white", fontSize: 13, fontWeight: 600,
      }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--danger)" }} className="sb-pulse-rec"/>
        ĐANG GHI · 0:02 / 0:05
      </div>

      {/* — Floating subtitle (result) — */}
      <div style={{
        position: "absolute", bottom: 200, left: "50%", transform: "translateX(-50%)",
        textAlign: "center", color: "white",
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
          Vừa nhận dạng
        </div>
        <div style={{
          fontFamily: "var(--font-display)", fontSize: 128, fontWeight: 600,
          letterSpacing: "-0.04em", lineHeight: 0.95,
          textShadow: "0 4px 40px rgba(0,0,0,0.6)",
        }}>
          xin chào
        </div>
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "5px 14px", borderRadius: "var(--r-pill)",
            background: "rgba(14,159,110,0.2)", border: "1px solid rgba(14,159,110,0.4)",
            color: "#7CECC0", fontSize: 13, fontWeight: 600,
          }}>
            <Ic.check s={12}/> 94.2% chắc chắn
          </span>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "5px 14px", borderRadius: "var(--r-pill)",
            background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            color: "white", fontSize: 13, fontWeight: 500,
          }}>
            <Ic.speaker s={12}/>
            <span style={{ display: "flex", gap: 2, alignItems: "center" }}>
              {[0,1,2,3,4].map(i => <div key={i} className="sb-wave-bar" style={{ animationDelay: `${i*0.1}s`, height: i%2 ? 14 : 8, background: "white", width: 2 }}/>)}
            </span>
            Đang phát
          </span>
        </div>
      </div>

      {/* — Bottom dock — */}
      <div style={{
        position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
        display: "flex", alignItems: "center", gap: 14,
        padding: 14,
        background: "rgba(255,255,255,0.06)", backdropFilter: "blur(30px)",
        borderRadius: "var(--r-2xl)", border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 20px 60px -10px rgba(0,0,0,0.5)",
      }}>
        {/* Big record button */}
        <button style={{
          width: 76, height: 76, borderRadius: "50%",
          background: "var(--danger)", border: "4px solid white", cursor: "pointer",
          display: "grid", placeItems: "center", color: "white",
          boxShadow: "0 10px 30px -6px rgba(209,67,67,0.5)",
        }} className="sb-pulse-rec">
          <span style={{ width: 22, height: 22, background: "white", borderRadius: 4 }}/>
        </button>

        <div style={{ width: 1, height: 50, background: "rgba(255,255,255,0.1)" }}/>

        {/* Top-3 mini */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 200 }}>
          {[
            ["xin chào", 0.942, true],
            ["chào", 0.041, false],
            ["xin", 0.012, false],
          ].map((r, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "4px 10px", borderRadius: 6,
              background: r[2] ? "rgba(242,120,75,0.15)" : "transparent",
              fontSize: 13, color: r[2] ? "white" : "rgba(255,255,255,0.5)",
              fontWeight: r[2] ? 600 : 500,
            }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, background: r[2] ? "var(--warm)" : "rgba(255,255,255,0.08)", color: "white", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700 }}>{i+1}</span>
              <span style={{ flex: 1 }}>{r[0]}</span>
              <span style={{ fontSize: 11, fontVariantNumeric: "tabular-nums" }}>{(r[1]*100).toFixed(1)}%</span>
            </div>
          ))}
        </div>

        <div style={{ width: 1, height: 50, background: "rgba(255,255,255,0.1)" }}/>

        {/* Aux buttons */}
        <button style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "white", display: "grid", placeItems: "center", cursor: "pointer" }}>
          <Ic.mic s={20}/>
        </button>
        <button style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "white", display: "grid", placeItems: "center", cursor: "pointer" }}>
          <Ic.refresh s={20}/>
        </button>
      </div>

      {/* — Recent strip top-right — */}
      <div style={{
        position: "absolute", top: 90, right: 32,
        width: 240, padding: 16,
        background: "rgba(255,255,255,0.06)", backdropFilter: "blur(20px)",
        borderRadius: "var(--r-lg)", border: "1px solid rgba(255,255,255,0.1)",
        color: "white",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Hôm nay</span>
          <Ic.clock s={12}/>
        </div>
        {[
          ["cảm ơn", "5 phút trước"],
          ["tạm biệt", "12 phút"],
          ["yêu", "1 giờ"],
        ].map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{r[0]}</span>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{r[1]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

window.TranslatorImmersive = TranslatorImmersive;
