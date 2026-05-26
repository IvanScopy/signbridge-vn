/* global React, Ic, Logo */
// Onboarding — 3-step flow for first-time users

function OnboardingScreen({ step = 1 }) {
  return (
    <div className="sb-root" style={{
      width: 1440, height: 900, display: "flex", flexDirection: "column",
      background: "linear-gradient(180deg, var(--bg-base) 0%, var(--warm-tint) 100%)",
    }}>
      {/* Header minimal */}
      <div style={{ padding: "24px 56px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo />
        <button className="sb-btn-ghost" style={{ fontSize: 13 }}>Bỏ qua giới thiệu</button>
      </div>

      {/* Progress */}
      <div style={{ padding: "0 56px", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8, maxWidth: 480 }}>
          {[1,2,3].map(s => (
            <div key={s} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: s <= step ? "var(--warm)" : "var(--ink-100)",
              transition: "background .3s",
            }}/>
          ))}
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 8, fontWeight: 500 }}>
          Bước {step} / 3
        </div>
      </div>

      <div style={{ flex: 1, padding: "0 56px", display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 56, alignItems: "center" }}>
        {step === 1 && <Step1/>}
        {step === 2 && <Step2/>}
        {step === 3 && <Step3/>}
      </div>

      {/* Footer nav */}
      <div style={{ padding: "24px 56px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button className="sb-btn-ghost" style={{ fontSize: 14, visibility: step === 1 ? "hidden" : "visible" }}>
          <Ic.arrowLeft s={16} /> Quay lại
        </button>
        <div style={{ display: "flex", gap: 6 }}>
          {[1,2,3].map(s => (
            <div key={s} style={{ width: 8, height: 8, borderRadius: "50%", background: s === step ? "var(--ink-900)" : "var(--ink-200)" }}/>
          ))}
        </div>
        <button className="sb-btn-warm" style={{ padding: "12px 22px", fontSize: 14 }}>
          {step === 3 ? "Bắt đầu sử dụng" : "Tiếp tục"} <Ic.arrowRight s={16}/>
        </button>
      </div>
    </div>
  );
}

function Step1() {
  return (
    <>
      <div>
        <h1 style={{ fontSize: 64, lineHeight: 1, letterSpacing: "-0.035em" }}>
          Xin chào!<br/>
          <span style={{
            background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            fontStyle: "italic", fontWeight: 500,
          }}>Rất vui</span> được gặp bạn.
        </h1>
        <p style={{ marginTop: 20, fontSize: 17, color: "var(--ink-500)", lineHeight: 1.6, maxWidth: 460 }}>
          Trước khi bắt đầu, bạn hãy cho mình biết bạn là ai để mình giúp đỡ tốt hơn nhé.
        </p>

        <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { icon: Ic.hand, title: "Tôi khiếm thính", sub: "Tôi muốn nói chuyện với người nghe được", active: true, color: "var(--ink-900)" },
            { icon: Ic.speaker, title: "Tôi nghe được", sub: "Tôi muốn nói chuyện với người khiếm thính", active: false, color: "var(--primary)" },
            { icon: Ic.book, title: "Tôi đang học VSL", sub: "Tôi muốn học và luyện tập ngôn ngữ ký hiệu", active: false, color: "var(--warm)" },
            { icon: Ic.heart, title: "Tôi là người thân / hỗ trợ", sub: "Tôi cần công cụ giúp người thân giao tiếp", active: false, color: "var(--cyan)" },
          ].map((r, i) => {
            const Icon = r.icon;
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "16px 18px", borderRadius: "var(--r-lg)",
                background: r.active ? "var(--ink-900)" : "var(--bg-surface)",
                color: r.active ? "white" : "var(--ink-900)",
                border: r.active ? "1px solid var(--ink-900)" : "1px solid var(--ink-100)",
                boxShadow: r.active ? "var(--shadow-md)" : "var(--shadow-xs)",
                cursor: "pointer",
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: r.active ? "var(--warm)" : (r.color + "15"),
                  color: r.active ? "white" : r.color,
                  display: "grid", placeItems: "center",
                }}>
                  <Icon s={20}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: r.active ? "rgba(255,255,255,0.7)" : "var(--ink-500)", marginTop: 2 }}>{r.sub}</div>
                </div>
                {r.active && (
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--warm)", display: "grid", placeItems: "center", color: "white" }}>
                    <Ic.check s={16}/>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right illustration */}
      <div style={{ position: "relative", display: "grid", placeItems: "center", height: "100%" }}>
        <div style={{
          width: 480, height: 480,
          background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
          borderRadius: "var(--r-2xl)",
          display: "grid", placeItems: "center", color: "white",
          boxShadow: "0 30px 80px -20px rgba(242,120,75,0.5)",
          position: "relative", overflow: "hidden",
        }}>
          {/* Two hands waving */}
          <svg width="280" height="280" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.1)"/>
            <path d="M30 60 V40 a3 3 0 0 1 6 0 V56 M36 56 V36 a3 3 0 0 1 6 0 V56 M42 56 V38 a3 3 0 0 1 6 0 V58 M48 58 V44 a3 3 0 0 1 6 0 V72 a8 8 0 0 1-8 8 h-4 a8 8 0 0 1-7-4 l-6-10 a2.5 2.5 0 0 1 4-3 L34 64" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="rgba(255,255,255,0.1)"/>
          </svg>

          {/* Floating chip */}
          <div className="sb-card" style={{ position: "absolute", top: 40, right: 40, padding: "10px 14px", boxShadow: "var(--shadow-md)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ink-900)", fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--success)" }}/>
              2,400 người đang dùng
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Step2() {
  const perms = [
    { icon: Ic.camera, title: "Camera", sub: "Để nhận dạng ký hiệu của bạn", status: "granted", color: "var(--success)" },
    { icon: Ic.mic, title: "Micro", sub: "Để nghe lời nói khi cần thiết", status: "granted", color: "var(--success)" },
    { icon: Ic.speaker, title: "Loa / Tai nghe", sub: "Để phát âm thanh bản dịch", status: "auto", color: "var(--ink-500)" },
  ];
  return (
    <>
      <div>
        <div className="sb-chip" style={{ background: "var(--primary-tint)", color: "var(--primary)", marginBottom: 16 }}>
          <Ic.shield s={12}/> Quyền riêng tư là ưu tiên
        </div>
        <h1 style={{ fontSize: 56, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
          Cấp quyền<br/>thiết bị một lần.
        </h1>
        <p style={{ marginTop: 20, fontSize: 16, color: "var(--ink-500)", lineHeight: 1.6, maxWidth: 480 }}>
          Mình cần camera và micro để hoạt động. Tất cả video và âm thanh đều xử lý ngay trên máy bạn — không gửi đi đâu, không lưu lại.
        </p>

        <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 10 }}>
          {perms.map((p, i) => {
            const Icon = p.icon;
            return (
              <div key={i} className="sb-card" style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--ink-050)", color: "var(--ink-900)", display: "grid", placeItems: "center" }}>
                  <Icon s={20}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16 }}>{p.title}</div>
                  <div style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 2 }}>{p.sub}</div>
                </div>
                {p.status === "granted" ? (
                  <span className="sb-chip success"><Ic.check s={12}/>Đã cấp</span>
                ) : (
                  <span className="sb-chip">Tự động</span>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 24, padding: 16, background: "var(--bg-surface)", borderRadius: "var(--r-md)", border: "1px dashed var(--ink-200)", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <Ic.info s={18}/>
          <div style={{ fontSize: 13, color: "var(--ink-500)", lineHeight: 1.5 }}>
            Bạn có thể thu hồi quyền bất cứ lúc nào trong <b style={{ color: "var(--ink-900)" }}>Cài đặt → Quyền riêng tư</b>.
          </div>
        </div>
      </div>

      {/* Right: device illustration */}
      <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
        <div style={{ position: "relative", width: 420, height: 280 }}>
          {/* Laptop */}
          <div style={{
            background: "linear-gradient(180deg, var(--ink-800) 0%, var(--ink-900) 100%)",
            borderRadius: "var(--r-md)", padding: 12,
            boxShadow: "0 30px 60px -10px rgba(11,27,58,0.35)",
          }}>
            <div style={{
              background: "var(--bg-sunken)", borderRadius: 6, height: 200,
              position: "relative", overflow: "hidden",
            }}>
              {/* Camera dot */}
              <div style={{ position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)", width: 5, height: 5, borderRadius: "50%", background: "var(--warm)", boxShadow: "0 0 8px var(--warm)" }}/>

              {/* Screen content mini */}
              <div style={{ padding: 16, paddingTop: 20 }}>
                <div style={{ height: 8, width: 80, background: "var(--ink-100)", borderRadius: 4 }}/>
                <div style={{ marginTop: 10, height: 110, background: "var(--ink-900)", borderRadius: 6, position: "relative", display: "grid", placeItems: "center" }}>
                  <Ic.camera s={32}/>
                </div>
                <div style={{ marginTop: 8, display: "flex", gap: 4 }}>
                  <div style={{ height: 14, flex: 1, background: "var(--warm)", borderRadius: 7 }}/>
                  <div style={{ height: 14, width: 30, background: "var(--ink-100)", borderRadius: 7 }}/>
                </div>
              </div>
            </div>
          </div>
          {/* Base */}
          <div style={{ height: 8, margin: "0 -16px", background: "var(--ink-700)", borderRadius: "0 0 14px 14px" }}/>

          {/* Floating permission badges */}
          <div className="sb-card" style={{
            position: "absolute", top: -10, left: -40, padding: "8px 12px",
            display: "flex", alignItems: "center", gap: 8, boxShadow: "var(--shadow-md)",
          }}>
            <div style={{ width: 26, height: 26, borderRadius: 8, background: "var(--success-soft)", color: "var(--success)", display: "grid", placeItems: "center" }}>
              <Ic.camera s={14}/>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Camera ✓</span>
          </div>
          <div className="sb-card" style={{
            position: "absolute", top: 100, right: -50, padding: "8px 12px",
            display: "flex", alignItems: "center", gap: 8, boxShadow: "var(--shadow-md)",
          }}>
            <div style={{ width: 26, height: 26, borderRadius: 8, background: "var(--success-soft)", color: "var(--success)", display: "grid", placeItems: "center" }}>
              <Ic.mic s={14}/>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Micro ✓</span>
          </div>
        </div>
      </div>
    </>
  );
}

function Step3() {
  const tips = [
    { num: "01", title: "Ánh sáng tốt", desc: "Đảm bảo phòng sáng. Ánh sáng nên chiếu từ phía trước, không phải sau lưng." },
    { num: "02", title: "Khoảng cách 60-80cm", desc: "Ngồi cách webcam một sải tay để cả bàn tay và phần trên cơ thể vào khung hình." },
    { num: "03", title: "Nền đơn giản", desc: "Tường trống hoặc nền đồng màu giúp mô hình nhận dạng chính xác hơn." },
    { num: "04", title: "Ký một từ mỗi lần", desc: "Demo hiện tại nhận từng từ. Hãy bấm 'Kết thúc' sau mỗi ký hiệu để xem kết quả." },
  ];
  return (
    <>
      <div>
        <div className="sb-chip warm" style={{ marginBottom: 16 }}>
          <Ic.sparkle s={12}/> Mẹo dùng tốt hơn
        </div>
        <h1 style={{ fontSize: 56, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
          Vài lưu ý<br/>để dịch chính xác hơn.
        </h1>
        <p style={{ marginTop: 16, fontSize: 16, color: "var(--ink-500)", lineHeight: 1.6, maxWidth: 460 }}>
          Mô hình hoạt động tốt nhất trong điều kiện sau:
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {tips.map((t, i) => (
          <div key={i} className="sb-card" style={{ padding: 22 }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, color: "var(--warm)", letterSpacing: "-0.03em", lineHeight: 1 }}>{t.num}</div>
            <div style={{ marginTop: 12, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "var(--ink-900)" }}>{t.title}</div>
            <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-500)", lineHeight: 1.5 }}>{t.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}

window.OnboardingScreen = OnboardingScreen;
