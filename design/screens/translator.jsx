/* global React, Ic, AppHeader */
// Translator — main workspace. Two flows in one page.
// Safe layout: input pane (camera/mic) on left, result pane on right.

const { useState: useStateT } = React;

function TranslatorScreen({ flow = "A", state = "result" }) {
  // flow: "A" = sign→text, "B" = speech→sign
  // state: "idle" | "recording" | "result"
  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "flex", flexDirection: "column", background: "var(--bg-base)" }}>
      <AppHeader active="translate" />

      {/* — Flow switcher row — */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 32px 16px" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Trình dịch</div>
          <h1 style={{ fontSize: 26, marginTop: 4 }}>Chọn hướng dịch</h1>
        </div>

        {/* Flow toggle */}
        <div style={{ display: "flex", background: "var(--bg-surface)", border: "1px solid var(--ink-100)", borderRadius: "var(--r-pill)", padding: 5, boxShadow: "var(--shadow-xs)" }}>
          <FlowTab active={flow === "A"} icon={<Ic.hand s={16} />} label="Ký hiệu" arrow icon2={<Ic.speaker s={16} />} label2="Lời nói" />
          <FlowTab active={flow === "B"} icon={<Ic.mic s={16} />} label="Lời nói" arrow icon2={<Ic.hand s={16} />} label2="Ký hiệu" />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button className="sb-btn-outline" style={{ padding: "10px 16px", fontSize: 13 }}>
            <Ic.swap s={14} /> Đổi chiều
          </button>
          <button className="sb-btn-ghost" style={{ padding: "10px 14px", fontSize: 13 }}>
            <Ic.refresh s={14} /> Bắt đầu lại
          </button>
        </div>
      </div>

      {/* — Workspace — */}
      <div style={{ flex: 1, padding: "0 32px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {flow === "A" ? <SignInputPane state={state} /> : <SpeechInputPane state={state} />}
        {flow === "A" ? <TextOutputPane state={state} /> : <SignOutputPane state={state} />}
      </div>

      {/* — Bottom strip: recent — */}
      <div style={{ borderTop: "1px solid var(--ink-100)", background: "var(--bg-surface)", padding: "14px 32px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Gần đây</div>
        <div style={{ display: "flex", gap: 8, flex: 1, overflow: "hidden" }}>
          {[
            { word: "cảm ơn", flow: "A", time: "vừa xong" },
            { word: "tôi muốn uống nước", flow: "B", time: "2 phút" },
            { word: "xin chào", flow: "A", time: "5 phút" },
            { word: "bạn khoẻ không", flow: "B", time: "10 phút" },
            { word: "tạm biệt", flow: "A", time: "hôm qua" },
          ].map((it, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 14px", background: "var(--bg-sunken)",
              borderRadius: "var(--r-pill)", fontSize: 13, color: "var(--ink-700)",
              border: "1px solid transparent",
            }}>
              {it.flow === "A" ? <Ic.hand s={12} /> : <Ic.mic s={12} />}
              <span style={{ fontWeight: 500 }}>{it.word}</span>
              <span style={{ color: "var(--ink-400)", fontSize: 11 }}>· {it.time}</span>
            </div>
          ))}
        </div>
        <button className="sb-btn-ghost" style={{ fontSize: 13 }}>
          Xem lịch sử <Ic.arrowRight s={14} />
        </button>
      </div>
    </div>
  );
}

function FlowTab({ active, icon, label, icon2, label2 }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 16px", borderRadius: "var(--r-pill)",
      background: active ? "var(--ink-900)" : "transparent",
      color: active ? "white" : "var(--ink-500)",
      fontSize: 13, fontWeight: 500, cursor: "pointer",
    }}>
      {icon}
      <span>{label}</span>
      <Ic.arrowRight s={12} />
      {icon2}
      <span>{label2}</span>
    </div>
  );
}

// ============= FLOW A: SIGN -> TEXT =============
function SignInputPane({ state }) {
  return (
    <div className="sb-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--ink-900)", color: "white", display: "grid", placeItems: "center" }}>
            <Ic.hand s={18} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>Ký hiệu</div>
            <div style={{ fontSize: 12, color: "var(--ink-400)" }}>Camera của bạn</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <span className="sb-chip success"><span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }}/>Camera sẵn sàng</span>
        </div>
      </div>

      {/* Video viewport */}
      <div style={{
        flex: 1,
        background: "linear-gradient(180deg, #1E3A66 0%, #0B1B3A 100%)",
        borderRadius: "var(--r-lg)", position: "relative", overflow: "hidden",
        minHeight: 460,
      }}>
        {/* Hand sketch */}
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: 0.4 }}>
          <svg width="220" height="280" viewBox="0 0 100 120" fill="none">
            <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
        </div>
        {/* MediaPipe-style landmarks */}
        {state !== "idle" && [[50,28],[42,32],[58,32],[35,42],[45,46],[55,46],[65,42],[40,68],[48,70],[60,70],[68,68],[30,86],[52,100]].map((p, i) => (
          <div key={i} style={{ position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`, width: 8, height: 8, borderRadius: "50%", background: "var(--warm)", boxShadow: "0 0 12px rgba(242,120,75,0.9)", transform: "translate(-50%,-50%)" }}/>
        ))}

        {/* Recording HUD */}
        {state === "recording" && (
          <div style={{ position: "absolute", top: 16, left: 16, display: "flex", alignItems: "center", gap: 8, background: "rgba(11,27,58,0.75)", backdropFilter: "blur(8px)", padding: "8px 14px", borderRadius: "var(--r-pill)", color: "white", fontSize: 13, fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--danger)" }} className="sb-pulse-rec"/>
            ĐANG GHI · 0:02
          </div>
        )}
        {/* Timer top right */}
        <div style={{ position: "absolute", top: 16, right: 16, background: "rgba(11,27,58,0.6)", color: "white", padding: "6px 12px", borderRadius: "var(--r-pill)", fontSize: 12, fontFamily: "var(--font-display)", fontVariantNumeric: "tabular-nums" }}>
          00:02 / 00:05
        </div>

        {/* Instructions overlay (idle) */}
        {state === "idle" && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
            <div style={{ textAlign: "center", color: "white" }}>
              <div style={{ width: 56, height: 56, margin: "0 auto", borderRadius: "50%", background: "rgba(255,255,255,0.1)", display: "grid", placeItems: "center" }}>
                <Ic.camera s={26} />
              </div>
              <div style={{ marginTop: 14, fontSize: 16, fontWeight: 500 }}>Đặt tay vào khung hình</div>
              <div style={{ marginTop: 6, fontSize: 13, opacity: 0.7 }}>Bấm nút bên dưới để bắt đầu</div>
            </div>
          </div>
        )}

        {/* Bottom hint */}
        <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, alignItems: "center", padding: "6px 12px", background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", borderRadius: "var(--r-pill)", color: "white", fontSize: 12 }}>
          <Ic.info s={12}/> Giữ tay trong khung hình · Ký 1 từ mỗi lần
        </div>
      </div>

      {/* Big record button */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button style={{
          flex: 1, padding: "18px 24px", borderRadius: "var(--r-pill)",
          background: state === "recording" ? "var(--danger)" : "var(--ink-900)",
          color: "white", border: "none", cursor: "pointer",
          fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          boxShadow: state === "recording" ? "0 10px 30px -6px rgba(209,67,67,0.4)" : "var(--shadow-primary)",
        }}>
          {state === "recording"
            ? <><span style={{ width: 12, height: 12, background: "white", borderRadius: 2 }}/>Kết thúc ký hiệu</>
            : <><Ic.hand s={18}/>Bắt đầu ký hiệu</>}
        </button>
        <button style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--bg-surface)", border: "1px solid var(--ink-100)", display: "grid", placeItems: "center", cursor: "pointer", color: "var(--ink-700)" }}>
          <Ic.download s={18} />
        </button>
      </div>
    </div>
  );
}

function TextOutputPane({ state }) {
  const isResult = state === "result";
  return (
    <div className="sb-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--warm-tint)", color: "var(--warm-deep)", display: "grid", placeItems: "center" }}>
            <Ic.speaker s={18} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>Lời nói</div>
            <div style={{ fontSize: 12, color: "var(--ink-400)" }}>Tiếng Việt</div>
          </div>
        </div>
        <button className="sb-btn-ghost" style={{ fontSize: 12 }}>
          <Ic.globe s={14}/> VI
        </button>
      </div>

      {/* Big result */}
      <div style={{
        flex: 1, minHeight: 220,
        background: "linear-gradient(180deg, var(--warm-tint) 0%, var(--bg-surface) 100%)",
        borderRadius: "var(--r-lg)", padding: 32, position: "relative",
        display: "flex", flexDirection: "column", justifyContent: "center",
        border: "1px solid var(--warm-soft)",
      }}>
        {isResult ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <span className="sb-chip success"><Ic.check s={12}/>Chắc chắn 94.2%</span>
              <span className="sb-chip" style={{ background: "white", color: "var(--ink-500)" }}>1.8s xử lý</span>
            </div>
            <div style={{
              fontFamily: "var(--font-display)", fontSize: 96, fontWeight: 600,
              color: "var(--ink-900)", letterSpacing: "-0.04em", lineHeight: 0.95,
            }}>
              xin chào
            </div>
            <div style={{ marginTop: 12, fontSize: 14, color: "var(--ink-500)" }}>/sin˧˧ ˧˨ʔˀaːw˧˨ʔˀ/</div>

            {/* Audio player */}
            <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", background: "white", borderRadius: "var(--r-pill)", boxShadow: "var(--shadow-xs)", border: "1px solid var(--ink-100)" }}>
              <button style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--warm)", border: "none", color: "white", display: "grid", placeItems: "center", cursor: "pointer", boxShadow: "var(--shadow-warm)" }}>
                <Ic.play s={16} />
              </button>
              <div style={{ flex: 1, height: 24, display: "flex", alignItems: "center", gap: 2 }}>
                {Array.from({length: 36}, (_, i) => {
                  const h = 4 + Math.abs(Math.sin(i * 0.7)) * 18;
                  return <div key={i} style={{
                    width: 3, height: h, background: i < 14 ? "var(--warm)" : "var(--ink-200)", borderRadius: 2,
                  }}/>;
                })}
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-500)", fontVariantNumeric: "tabular-nums" }}>0:01 / 0:02</div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center", opacity: 0.5 }}>
            <Ic.sparkle s={28} />
            <div style={{ marginTop: 12, fontFamily: "var(--font-display)", fontSize: 22, color: "var(--ink-500)" }}>
              Kết quả sẽ hiện ở đây
            </div>
          </div>
        )}
      </div>

      {/* Top-3 predictions */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Top dự đoán khác</div>
          <button style={{ background: "transparent", border: "none", color: "var(--ink-500)", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            <Ic.info s={12} /> Mô hình hoạt động ra sao?
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {(isResult ? [
            ["xin chào", 0.942, true],
            ["chào", 0.041, false],
            ["xin", 0.012, false],
          ] : [["—", 0, null], ["—", 0, null], ["—", 0, null]]).map((row, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 14px", background: row[2] ? "var(--ink-050)" : "var(--bg-sunken)",
              borderRadius: "var(--r-md)",
              opacity: isResult ? 1 : 0.4,
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: 6,
                background: row[2] ? "var(--ink-900)" : "var(--ink-100)",
                color: row[2] ? "white" : "var(--ink-500)",
                display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700
              }}>{i+1}</div>
              <span style={{ flex: 1, fontWeight: row[2] ? 600 : 500, fontSize: 14 }}>{row[0]}</span>
              <div style={{ width: 120, height: 6, background: "var(--ink-100)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${row[1]*100}%`, height: "100%", background: row[2] ? "var(--warm)" : "var(--ink-300)" }}/>
              </div>
              <span style={{ width: 50, textAlign: "right", fontSize: 12, color: "var(--ink-500)", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
                {isResult ? `${(row[1]*100).toFixed(1)}%` : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============= FLOW B: SPEECH -> SIGN =============
function SpeechInputPane({ state }) {
  return (
    <div className="sb-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--ink-900)", color: "white", display: "grid", placeItems: "center" }}>
            <Ic.mic s={18} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>Lời nói</div>
            <div style={{ fontSize: 12, color: "var(--ink-400)" }}>Micro của bạn</div>
          </div>
        </div>
        <span className="sb-chip success"><span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }}/>Micro sẵn sàng</span>
      </div>

      {/* Mic viewport */}
      <div style={{
        flex: 1, minHeight: 360,
        background: "linear-gradient(180deg, var(--primary-tint) 0%, var(--bg-sunken) 100%)",
        borderRadius: "var(--r-lg)", display: "grid", placeItems: "center", position: "relative", overflow: "hidden",
      }}>
        {/* Mic button visualizer */}
        <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
          {state === "recording" && (
            <>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "var(--primary-soft)", opacity: 0.5 }} className="sb-ring"/>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "var(--primary-soft)", opacity: 0.5 }} className="sb-ring delay-1"/>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "var(--primary-soft)", opacity: 0.5 }} className="sb-ring delay-2"/>
            </>
          )}
          <div style={{
            position: "relative", width: 180, height: 180, borderRadius: "50%",
            background: state === "recording" ? "var(--danger)" : "var(--primary)",
            display: "grid", placeItems: "center",
            color: "white",
            boxShadow: state === "recording" ? "0 20px 40px -8px rgba(209,67,67,0.45)" : "0 20px 40px -8px rgba(37,70,184,0.45)",
          }}>
            {state === "recording" ? (
              <div style={{ display: "flex", alignItems: "center", gap: 4, color: "white" }}>
                {[0,1,2,3,4,5,6].map(i => (
                  <div key={i} className="sb-wave-bar" style={{ animationDelay: `${i*0.1}s`, height: 8 + (i%3)*8, background: "white", width: 5 }}/>
                ))}
              </div>
            ) : <Ic.mic s={64} />}
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 28, textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 500, color: "var(--ink-900)" }}>
            {state === "recording" ? "Đang nghe..." : "Nhấn để nói"}
          </div>
          <div style={{ marginTop: 4, fontSize: 13, color: "var(--ink-500)" }}>
            {state === "recording" ? "Nói rõ và đầy đủ câu" : "Nói tiếng Việt tự nhiên"}
          </div>
        </div>
      </div>

      <button style={{
        padding: "18px 24px", borderRadius: "var(--r-pill)",
        background: state === "recording" ? "var(--danger)" : "var(--ink-900)",
        color: "white", border: "none", cursor: "pointer",
        fontSize: 16, fontWeight: 600,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        boxShadow: "var(--shadow-primary)",
      }}>
        {state === "recording"
          ? <><span style={{ width: 12, height: 12, background: "white", borderRadius: 2 }}/>Dừng thu âm</>
          : <><Ic.mic s={18}/>Bắt đầu nói</>}
      </button>
    </div>
  );
}

function SignOutputPane({ state }) {
  const isResult = state === "result";
  const tokens = [
    { word: "tôi", videoUrl: "ok" },
    { word: "muốn", videoUrl: "ok" },
    { word: "uống", videoUrl: "ok" },
    { word: "nước", videoUrl: "ok" },
  ];
  const current = 1;

  return (
    <div className="sb-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--warm-tint)", color: "var(--warm-deep)", display: "grid", placeItems: "center" }}>
            <Ic.hand s={18} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>Ký hiệu</div>
            <div style={{ fontSize: 12, color: "var(--ink-400)" }}>{isResult ? `Đang phát ${current+1}/${tokens.length}` : "Chờ giọng nói"}</div>
          </div>
        </div>
        <button className="sb-btn-ghost" style={{ fontSize: 12 }}>
          <Ic.refresh s={14}/> Phát lại
        </button>
      </div>

      {/* Transcript bubble */}
      {isResult && (
        <div style={{ padding: "12px 16px", background: "var(--primary-tint)", borderRadius: "var(--r-md)", border: "1px solid var(--primary-soft)" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--primary-deep)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Câu đã nghe</div>
          <div style={{ fontSize: 15, color: "var(--ink-900)" }}>"Tôi muốn uống nước"</div>
        </div>
      )}

      {/* Big sign video */}
      <div style={{
        flex: 1, minHeight: 280,
        background: "linear-gradient(180deg, #1E3A66 0%, #0B1B3A 100%)",
        borderRadius: "var(--r-lg)", position: "relative", overflow: "hidden",
        display: "grid", placeItems: "center",
      }}>
        {isResult ? (
          <>
            {/* Sign demonstrator silhouette */}
            <svg width="280" height="280" viewBox="0 0 100 120" fill="none" style={{ opacity: 0.85 }}>
              <circle cx="50" cy="22" r="10" fill="white" opacity="0.4"/>
              <path d="M35 38 L65 38 L70 80 L60 90 L40 90 L30 80 Z" fill="white" opacity="0.3"/>
              {/* Hand making "want" sign */}
              <path d="M28 60 V46 a4 4 0 0 1 8 0 V58" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M36 58 V42 a4 4 0 0 1 8 0 V60" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M44 60 V44 a4 4 0 0 1 8 0 V62" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <path d="M52 62 V48 a4 4 0 0 1 8 0 V72 a8 8 0 0 1-8 8 h-8 a8 8 0 0 1-8-8 V60" stroke="white" strokeWidth="3" strokeLinecap="round"/>
            </svg>

            {/* Current word big */}
            <div style={{ position: "absolute", top: 20, left: 20, right: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="sb-chip" style={{ background: "rgba(255,255,255,0.15)", color: "white", backdropFilter: "blur(8px)" }}>
                <Ic.play s={12}/> Đang phát
              </div>
              <div style={{ background: "rgba(255,255,255,0.15)", color: "white", padding: "6px 12px", borderRadius: "var(--r-pill)", fontSize: 12, backdropFilter: "blur(8px)", fontVariantNumeric: "tabular-nums" }}>
                {current+1} / {tokens.length}
              </div>
            </div>

            <div style={{ position: "absolute", bottom: 20, left: 20, right: 20, textAlign: "center" }}>
              <div style={{
                fontFamily: "var(--font-display)", fontSize: 48, fontWeight: 600,
                color: "white", letterSpacing: "-0.03em", textShadow: "0 2px 12px rgba(0,0,0,0.5)",
              }}>
                {tokens[current].word}
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center", color: "white", opacity: 0.5 }}>
            <Ic.hand s={32}/>
            <div style={{ marginTop: 12, fontFamily: "var(--font-display)", fontSize: 22 }}>Ký hiệu sẽ phát ở đây</div>
          </div>
        )}
      </div>

      {/* Token strip */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Chuỗi ký hiệu</div>
        <div style={{ display: "flex", gap: 8 }}>
          {(isResult ? tokens : [{word:"—"},{word:"—"},{word:"—"},{word:"—"}]).map((t, i) => (
            <div key={i} style={{
              flex: 1, padding: 10, borderRadius: "var(--r-md)",
              background: i === current && isResult ? "var(--ink-900)" : "var(--bg-sunken)",
              color: i === current && isResult ? "white" : "var(--ink-700)",
              border: i === current && isResult ? "1px solid var(--ink-900)" : "1px solid transparent",
              opacity: isResult ? 1 : 0.4,
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            }}>
              <div style={{ width: 24, height: 24, borderRadius: 6, background: i === current && isResult ? "var(--warm)" : "var(--ink-100)", color: i === current && isResult ? "white" : "var(--ink-500)", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700 }}>{i+1}</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{t.word}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TranslatorScreen });
