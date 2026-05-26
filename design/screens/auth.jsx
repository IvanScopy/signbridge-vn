/* global React, Ic, Logo */
// Auth pages — Sign in & Sign up. Split layout: form left, brand visual right.

function AuthScreen({ mode = "signin" }) {
  const isSignup = mode === "signup";
  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "grid", gridTemplateColumns: "1fr 1.05fr", background: "var(--bg-base)" }}>
      {/* ============ LEFT: FORM ============ */}
      <div style={{ padding: "40px 80px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo />
          <div style={{ fontSize: 13, color: "var(--ink-500)" }}>
            {isSignup ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <a style={{ color: "var(--ink-900)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>
              {isSignup ? "Đăng nhập" : "Đăng ký miễn phí"}
            </a>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 440, margin: "0 auto", width: "100%" }}>
          <div className="sb-chip warm" style={{ alignSelf: "flex-start", marginBottom: 16 }}>
            <Ic.sparkle s={12}/>
            <span>{isSignup ? "Bắt đầu miễn phí" : "Chào mừng quay lại"}</span>
          </div>

          <h1 style={{ fontSize: 44, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            {isSignup ? (
              <>Tạo tài khoản<br/>để <span style={{
                background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                fontStyle: "italic", fontWeight: 500,
              }}>kết nối</span> nhanh hơn.</>
            ) : (
              <>Mừng bạn<br/><span style={{
                background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                fontStyle: "italic", fontWeight: 500,
              }}>quay lại</span>, Minh Hoàng.</>
            )}
          </h1>

          <p style={{ marginTop: 14, fontSize: 15, color: "var(--ink-500)", lineHeight: 1.55 }}>
            {isSignup
              ? "Lưu lịch sử dịch, từ vựng yêu thích và đồng bộ giữa các thiết bị. Không bao giờ chia sẻ với bên thứ ba."
              : "Lịch sử dịch và từ vựng yêu thích của bạn vẫn ở đó. Đăng nhập để tiếp tục."}
          </p>

          {/* Social auth */}
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <SocialBtn provider="google" label="Google"/>
            <SocialBtn provider="apple" label="Apple"/>
          </div>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 0", color: "var(--ink-400)", fontSize: 12, fontWeight: 500 }}>
            <div style={{ flex: 1, height: 1, background: "var(--ink-100)" }}/>
            <span>hoặc dùng email</span>
            <div style={{ flex: 1, height: 1, background: "var(--ink-100)" }}/>
          </div>

          {/* Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {isSignup && (
              <Field label="Tên hiển thị" placeholder="VD: Minh Hoàng" value="" icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
              }/>
            )}
            <Field
              label="Email"
              placeholder="ban@example.com"
              value={isSignup ? "" : "minhhoang@email.com"}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 7 10 7 10-7"/></svg>}
              valid={!isSignup}
            />
            <Field
              label="Mật khẩu"
              placeholder={isSignup ? "Tối thiểu 8 ký tự" : "Mật khẩu của bạn"}
              value={isSignup ? "" : "••••••••••"}
              type="password"
              hint={!isSignup && <a style={{ color: "var(--primary)", fontSize: 12, fontWeight: 600, textDecoration: "none", cursor: "pointer" }}>Quên mật khẩu?</a>}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>}
            />

            {isSignup && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: -4 }}>
                <PasswordStrength level={2}/>
              </div>
            )}
          </div>

          {/* Checkbox row */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, fontSize: 13, color: "var(--ink-700)" }}>
            <div style={{
              width: 18, height: 18, borderRadius: 5,
              background: isSignup ? "var(--ink-900)" : "var(--ink-900)",
              display: "grid", placeItems: "center", color: "white", flexShrink: 0,
            }}>
              <Ic.check s={12}/>
            </div>
            <span>
              {isSignup ? (
                <>Tôi đồng ý với <a style={{ color: "var(--ink-900)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 2, cursor: "pointer" }}>Điều khoản</a> và <a style={{ color: "var(--ink-900)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 2, cursor: "pointer" }}>Bảo mật</a></>
              ) : (
                <>Ghi nhớ tôi trong 30 ngày</>
              )}
            </span>
          </div>

          {/* CTA */}
          <button className="sb-btn-warm" style={{ marginTop: 22, padding: "16px 24px", fontSize: 15, width: "100%", boxShadow: "var(--shadow-warm)" }}>
            {isSignup ? <><Ic.hand s={16}/> Tạo tài khoản & Bắt đầu</> : <><Ic.arrowRight s={16}/> Đăng nhập</>}
          </button>

          {/* Footer note */}
          <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "var(--bg-surface)", border: "1px solid var(--ink-100)", borderRadius: "var(--r-md)" }}>
            <Ic.shield s={16}/>
            <span style={{ fontSize: 12, color: "var(--ink-500)" }}>
              Camera và micro chỉ xử lý trên máy bạn. Tài khoản chỉ lưu lịch sử + tuỳ chỉnh.
            </span>
          </div>
        </div>

        {/* Bottom legal */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "var(--ink-400)" }}>
          <span>© 2026 SignBridge VN · Khoá luận tốt nghiệp</span>
          <div style={{ display: "flex", gap: 16 }}>
            <a style={{ color: "inherit", textDecoration: "none", cursor: "pointer" }}>Trợ giúp</a>
            <a style={{ color: "inherit", textDecoration: "none", cursor: "pointer" }}>Bảo mật</a>
            <a style={{ color: "inherit", textDecoration: "none", cursor: "pointer" }}>Liên hệ</a>
          </div>
        </div>
      </div>

      {/* ============ RIGHT: BRAND VISUAL ============ */}
      <div style={{
        background: "linear-gradient(160deg, #0B1B3A 0%, #142A52 60%, #1E3A66 100%)",
        position: "relative", overflow: "hidden",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: 56, color: "white",
      }}>
        {/* Decorative blobs */}
        <div style={{ position: "absolute", top: -100, right: -100, width: 400, height: 400, borderRadius: "50%", background: "var(--warm)", opacity: 0.18, filter: "blur(40px)" }}/>
        <div style={{ position: "absolute", bottom: -120, left: -80, width: 320, height: 320, borderRadius: "50%", background: "var(--primary)", opacity: 0.25, filter: "blur(50px)" }}/>

        {/* Top: testimonial / quote */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            <div style={{ width: 24, height: 1, background: "var(--warm)" }}/>
            Lời từ người dùng
          </div>
          <p style={{
            marginTop: 16, fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 400,
            lineHeight: 1.3, letterSpacing: "-0.02em", maxWidth: 460,
          }}>
            "Lần đầu mình thấy có công cụ Việt thực sự hiểu được ngôn ngữ ký hiệu của tụi mình. Cảm ơn các bạn đã không bỏ quên cộng đồng khiếm thính."
          </p>
          <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
              display: "grid", placeItems: "center", fontWeight: 700, fontSize: 16,
            }}>LT</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Lê Thuỷ</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>Giáo viên trường Khiếm thính Lái Thiêu</div>
            </div>
          </div>
        </div>

        {/* Middle: visual */}
        <div style={{ position: "relative", zIndex: 1, display: "grid", placeItems: "center", flex: 1, padding: "40px 0" }}>
          {/* Hand silhouette */}
          <div style={{ position: "relative" }}>
            <svg width="280" height="350" viewBox="0 0 100 120" fill="none" style={{ opacity: 0.5 }}>
              <path d="M30 80 V40 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M40 70 V32 a5 5 0 0 1 10 0 V70" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M50 70 V36 a5 5 0 0 1 10 0 V72" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M60 72 V46 a5 5 0 0 1 10 0 V90 a14 14 0 0 1-14 14 h-6 c-6 0-9-3-12-7 l-9-12 a4 4 0 0 1 6-5 L40 90" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            {/* Landmarks */}
            {[[50,28],[42,32],[58,32],[35,42],[45,46],[55,46],[65,42],[40,68],[48,70],[60,70],[68,68],[30,86],[52,100]].map((p, i) => (
              <div key={i} style={{
                position: "absolute", left: `${p[0]}%`, top: `${p[1]}%`,
                width: 9, height: 9, borderRadius: "50%",
                background: "var(--warm)", boxShadow: "0 0 14px var(--warm)",
                transform: "translate(-50%,-50%)",
              }}/>
            ))}
          </div>

          {/* Floating result card */}
          <div style={{
            position: "absolute", right: -20, top: 40,
            background: "rgba(255,255,255,0.08)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.12)",
            padding: "12px 18px", borderRadius: "var(--r-lg)",
            transform: "rotate(3deg)",
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Vừa dịch
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, marginTop: 2 }}>
              cảm ơn
            </div>
          </div>

          <div style={{
            position: "absolute", left: -30, bottom: 60,
            background: "rgba(255,255,255,0.08)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.12)",
            padding: "10px 14px", borderRadius: "var(--r-pill)",
            display: "flex", alignItems: "center", gap: 8,
            transform: "rotate(-2deg)",
          }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--success)" }}/>
            <span style={{ fontSize: 12, fontWeight: 600 }}>2,400+ người đang kết nối</span>
          </div>
        </div>

        {/* Bottom: trust stats */}
        <div style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, padding: "24px 0 0", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          {[
            ["89.96%", "Độ chính xác"],
            ["400", "Ký hiệu VSL"],
            ["<2s", "Độ trễ"],
          ].map(([v, l], i) => (
            <div key={i}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1 }}>
                {v}
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SocialBtn({ provider, label }) {
  const icons = {
    google: (
      <svg width="18" height="18" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" fill="#EA4335"/>
      </svg>
    ),
    apple: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
      </svg>
    ),
  };
  return (
    <button style={{
      display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
      padding: "12px 16px", borderRadius: "var(--r-pill)",
      background: "var(--bg-surface)", border: "1px solid var(--ink-100)",
      color: "var(--ink-900)", fontSize: 14, fontWeight: 600, cursor: "pointer",
      transition: "all .15s",
    }}>
      {icons[provider]}
      {label}
    </button>
  );
}

function Field({ label, placeholder, value, icon, type, hint, valid }) {
  const filled = !!value;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-700)" }}>{label}</label>
        {hint}
      </div>
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "12px 14px",
        background: "var(--bg-surface)",
        border: `1.5px solid ${valid ? "var(--ink-900)" : "var(--ink-100)"}`,
        borderRadius: "var(--r-md)",
        boxShadow: valid ? "0 0 0 4px var(--ink-050)" : "none",
        transition: "all .15s",
      }}>
        <span style={{ color: "var(--ink-400)", display: "grid", placeItems: "center" }}>{icon}</span>
        <input
          type={type === "password" ? "password" : "text"}
          placeholder={placeholder}
          defaultValue={value}
          style={{
            flex: 1, border: "none", outline: "none", background: "transparent",
            fontSize: 14, fontFamily: "inherit", color: "var(--ink-900)",
            fontWeight: filled ? 500 : 400,
            letterSpacing: type === "password" && filled ? "0.15em" : "0",
          }}
        />
        {valid && (
          <span style={{ color: "var(--success)", display: "grid", placeItems: "center" }}>
            <Ic.check s={16}/>
          </span>
        )}
      </div>
    </div>
  );
}

function PasswordStrength({ level = 2 }) {
  // 0 weak, 1 ok, 2 good, 3 strong
  const labels = ["Yếu", "Trung bình", "Tốt", "Mạnh"];
  const colors = ["var(--danger)", "var(--warning)", "var(--success)", "var(--success)"];
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", gap: 4 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i <= level ? colors[level] : "var(--ink-100)",
          }}/>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--ink-500)" }}>
        <span>Độ mạnh mật khẩu: <b style={{ color: colors[level] }}>{labels[level]}</b></span>
        <span>8+ ký tự, chữ + số</span>
      </div>
    </div>
  );
}

window.AuthScreen = AuthScreen;
