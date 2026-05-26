/* global React, Ic, Logo */
// Landing page — hero + features + CTA

function LandingPage() {
  return (
    <div className="sb-root" style={{ width: 1440, height: 900, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* — Top nav — */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 56px" }}>
        <Logo />
        <nav style={{ display: "flex", gap: 28, fontSize: 14, fontWeight: 500, color: "var(--ink-700)" }}>
          <span>Tính năng</span>
          <span>Từ điển</span>
          <span>Mô hình</span>
          <span>Giới thiệu</span>
        </nav>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button className="sb-btn-ghost">Đăng nhập</button>
          <button className="sb-btn-primary">Bắt đầu dịch <Ic.arrowRight s={16} /></button>
        </div>
      </div>

      {/* — Hero — */}
      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 56, padding: "0 56px", flex: 1, alignItems: "center" }}>
        {/* Left: copy */}
        <div>
          <div className="sb-chip warm" style={{ marginBottom: 24 }}>
            <Ic.sparkle s={14} />
            <span>VSL400 · 89.96% Top-1</span>
          </div>
          <h1 style={{ fontSize: 76, lineHeight: 0.95, fontWeight: 600, color: "var(--ink-900)", letterSpacing: "-0.035em" }}>
            Cây cầu<br/>
            giữa <span style={{
              background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              fontStyle: "italic", fontFamily: "var(--font-display)",
              fontWeight: 500,
            }}>thinh lặng</span><br/>
            và lời nói.
          </h1>
          <p style={{ fontSize: 19, color: "var(--ink-500)", lineHeight: 1.5, marginTop: 24, maxWidth: 480 }}>
            Dịch ngôn ngữ ký hiệu Việt Nam và giọng nói theo thời gian thực.
            Để mỗi cuộc trò chuyện được lắng nghe — bằng mắt, bằng tai, bằng trái tim.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 36 }}>
            <button className="sb-btn-warm" style={{ padding: "16px 28px", fontSize: 16 }}>
              <Ic.hand s={18} /> Bắt đầu dịch miễn phí
            </button>
            <button className="sb-btn-outline" style={{ padding: "14px 22px", fontSize: 15 }}>
              <Ic.play s={14} /> Xem demo (2 phút)
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 36, fontSize: 13, color: "var(--ink-500)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ic.check s={16} /> Không cần đăng ký
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ic.shield s={16} /> Video xử lý trên thiết bị
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ic.zap s={16} /> &lt; 2s độ trễ
            </div>
          </div>
        </div>

        {/* Right: product mock */}
        <div style={{ position: "relative" }}>
          {/* Glow */}
          <div style={{
            position: "absolute", inset: -40,
            background: "radial-gradient(circle at 60% 40%, rgba(242,120,75,0.25), transparent 60%), radial-gradient(circle at 30% 80%, rgba(37,70,184,0.18), transparent 60%)",
            filter: "blur(20px)", zIndex: 0,
          }}/>

          {/* Card stack */}
          <div style={{ position: "relative", zIndex: 1 }}>
            {/* Camera preview card */}
            <div className="sb-card" style={{ padding: 18, borderRadius: "var(--r-xl)", boxShadow: "var(--shadow-md)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div className="sb-chip" style={{ background: "var(--ink-900)", color: "white" }}>
                  <Ic.camera s={12} /> Đang ghi ký hiệu
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--danger)", fontSize: 12, fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--danger)" }} className="sb-pulse-rec"/>
                  REC 0:03
                </div>
              </div>
              {/* Video stand-in */}
              <div style={{
                aspectRatio: "16/10",
                background: "linear-gradient(180deg, #1E3A66 0%, #0B1B3A 100%)",
                borderRadius: "var(--r-md)", position: "relative", overflow: "hidden",
                display: "grid", placeItems: "center",
              }}>
                {/* Hand silhouette */}
                <svg width="160" height="200" viewBox="0 0 100 120" fill="none" style={{ opacity: 0.55 }}>
                  <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                {/* Landmark points overlay */}
                {[[50,28],[42,32],[58,32],[35,42],[45,46],[55,46],[65,42],[40,68],[48,70],[60,70],[68,68],[30,86],[52,100]].map((p, i) => (
                  <div key={i} style={{ position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`, width: 6, height: 6, borderRadius: "50%", background: "var(--warm)", boxShadow: "0 0 8px rgba(242,120,75,0.8)" }}/>
                ))}
                {/* Skeleton lines */}
                <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} preserveAspectRatio="none">
                  <path d="M50 28 L42 32 M50 28 L58 32 M42 32 L35 42 M58 32 L65 42 M50 28 L48 70 M35 42 L40 68 M65 42 L60 70 M40 68 L30 86 M60 70 L52 100" stroke="var(--warm)" strokeWidth="0.4" opacity="0.6"/>
                </svg>
              </div>
            </div>

            {/* Floating: result card */}
            <div className="sb-card" style={{
              position: "absolute", right: -30, top: 60,
              padding: 18, borderRadius: "var(--r-lg)",
              width: 240, boxShadow: "var(--shadow-lg)",
              transform: "rotate(2deg)",
            }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Dịch ra</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 38, fontWeight: 600, color: "var(--ink-900)", marginTop: 6, letterSpacing: "-0.03em" }}>
                xin chào
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--success)", marginTop: 4, fontWeight: 600 }}>
                <Ic.check s={12} /> 94.2% chắc chắn
              </div>
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "var(--warm-tint)", borderRadius: "var(--r-pill)" }}>
                <span style={{ fontSize: 12, color: "var(--warm-deep)", fontWeight: 600 }}>🔊 Phát âm thanh</span>
                <div style={{ display: "flex", alignItems: "center", gap: 2, color: "var(--warm-deep)" }}>
                  {[0,1,2,3,4].map(i => <div key={i} className="sb-wave-bar" style={{ animationDelay: `${i*0.1}s`, height: i%2 ? 14 : 8 }}/>)}
                </div>
              </div>
            </div>

            {/* Floating: stat card */}
            <div className="sb-card" style={{
              position: "absolute", left: -30, bottom: -30,
              padding: "14px 18px", borderRadius: "var(--r-lg)",
              boxShadow: "var(--shadow-md)",
              display: "flex", alignItems: "center", gap: 14,
              transform: "rotate(-1.5deg)",
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: "var(--r-md)",
                background: "var(--primary-tint)", color: "var(--primary)",
                display: "grid", placeItems: "center"
              }}>
                <Ic.book s={20} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--ink-900)", lineHeight: 1 }}>400</div>
                <div style={{ fontSize: 12, color: "var(--ink-500)" }}>ký hiệu VSL</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* — Bottom strip: trust/quotes — */}
      <div style={{
        margin: "0 56px 32px", padding: "20px 28px",
        background: "var(--bg-surface)", borderRadius: "var(--r-xl)",
        border: "1px solid var(--ink-100)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "var(--shadow-xs)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex" }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{
                width: 32, height: 32, borderRadius: "50%",
                background: ["#F2784B","#2546B8","#0EA5C4","#0E9F6E"][i],
                marginLeft: i ? -8 : 0, border: "2px solid white",
                color: "white", display: "grid", placeItems: "center",
                fontSize: 11, fontWeight: 700,
              }}>{["MH","TT","LA","NK"][i]}</div>
            ))}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--warm)" }}>
              {[0,1,2,3,4].map(i => <Ic.starFill key={i} s={14} />)}
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-900)", marginLeft: 6 }}>4.9</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--ink-500)" }}>Hơn 2,400 người dùng đã trải nghiệm</div>
          </div>
        </div>

        <div style={{ height: 32, width: 1, background: "var(--ink-100)" }}/>

        <div style={{ display: "flex", alignItems: "center", gap: 32, fontSize: 12, color: "var(--ink-500)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--ink-050)", display: "grid", placeItems: "center" }}>🎓</div>
            <div>
              <div style={{ fontWeight: 600, color: "var(--ink-900)" }}>Luận văn ĐH</div>
              <div style={{ fontSize: 11 }}>VSL400 dataset</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--ink-050)", display: "grid", placeItems: "center" }}>🧠</div>
            <div>
              <div style={{ fontWeight: 600, color: "var(--ink-900)" }}>Pose-Transformer</div>
              <div style={{ fontSize: 11 }}>MediaPipe + PhoWhisper</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--ink-050)", display: "grid", placeItems: "center" }}>🇻🇳</div>
            <div>
              <div style={{ fontWeight: 600, color: "var(--ink-900)" }}>Tiếng Việt</div>
              <div style={{ fontSize: 11 }}>TTS gMeta cache offline</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

window.LandingPage = LandingPage;
