/* global React, Ic, AppHeader */
// Settings — accessibility & device prefs

function SettingsScreen() {
  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "flex", flexDirection: "column" }}>
      <AppHeader active="settings" />

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", flex: 1, overflow: "hidden" }}>
        <aside style={{ borderRight: "1px solid var(--ink-100)", padding: "32px 16px", background: "var(--bg-surface)" }}>
          <div style={{ padding: "0 12px 12px", fontSize: 11, fontWeight: 700, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Cài đặt</div>
          {[
            { id: "device", label: "Thiết bị", icon: Ic.camera, active: true },
            { id: "model", label: "Mô hình & Hiệu năng", icon: Ic.zap },
            { id: "access", label: "Hỗ trợ tiếp cận", icon: Ic.heart },
            { id: "privacy", label: "Quyền riêng tư", icon: Ic.shield },
            { id: "language", label: "Ngôn ngữ", icon: Ic.globe },
            { id: "about", label: "Thông tin", icon: Ic.info },
          ].map(s => {
            const Icon = s.icon;
            return (
              <div key={s.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: "var(--r-md)",
                background: s.active ? "var(--ink-050)" : "transparent",
                color: s.active ? "var(--ink-900)" : "var(--ink-700)",
                fontSize: 14, fontWeight: s.active ? 600 : 500,
                marginBottom: 2, cursor: "pointer",
              }}>
                <Icon s={16}/>
                <span>{s.label}</span>
              </div>
            );
          })}
        </aside>

        <main style={{ padding: "32px 48px", overflow: "auto" }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Cài đặt</div>
            <h1 style={{ fontSize: 32, marginTop: 4 }}>Thiết bị & nhận dạng</h1>
          </div>

          {/* Camera section */}
          <Section title="Camera" subtitle="Thiết lập webcam dùng để nhận dạng ký hiệu">
            <Row label="Camera đang dùng" hint="Chọn webcam phù hợp">
              <Select value="FaceTime HD Camera (1080p)"/>
            </Row>
            <Row label="Chất lượng" hint="Cao hơn = chính xác hơn nhưng tốn pin">
              <SegmentedControl options={["480p", "720p", "1080p"]} active={1}/>
            </Row>
            <Row label="Lật ngang khung hình" hint="Bật để giống gương soi">
              <Toggle on/>
            </Row>
            <Row label="Tự động lấy nét" hint="">
              <Toggle on/>
            </Row>
            <Row label="Hiển thị landmarks" hint="Cho thấy 21 điểm tay khi đang ghi">
              <Toggle/>
            </Row>
          </Section>

          {/* Recognition section */}
          <Section title="Nhận dạng" subtitle="Tinh chỉnh cách mô hình hoạt động">
            <Row label="Ngưỡng tin cậy" hint={<>Chỉ hiển thị dự đoán có độ tin cậy trên ngưỡng — <b>khuyến nghị 70%</b></>}>
              <Slider value={70}/>
            </Row>
            <Row label="Thời lượng ghi tối đa" hint="Sau khoảng này sẽ tự dừng">
              <SegmentedControl options={["3s", "5s", "10s"]} active={1}/>
            </Row>
            <Row label="Hiển thị Top-3 dự đoán" hint="Tắt nếu muốn giao diện gọn">
              <Toggle on/>
            </Row>
            <Row label="Phát âm thanh tự động" hint="Phát TTS ngay khi có kết quả">
              <Toggle on/>
            </Row>
          </Section>

          {/* Microphone section */}
          <Section title="Micro & giọng nói" subtitle="Thiết lập thu âm và TTS">
            <Row label="Micro đang dùng">
              <Select value="MacBook Pro Microphone"/>
            </Row>
            <Row label="Khử tiếng ồn" hint="Lọc tiếng quạt, gió, ồn nền">
              <Toggle on/>
            </Row>
            <Row label="Giọng đọc TTS">
              <SegmentedControl options={["Nữ Bắc", "Nam Bắc", "Nữ Nam"]} active={0}/>
            </Row>
            <Row label="Tốc độ đọc">
              <Slider value={50}/>
            </Row>
          </Section>

          {/* Status footer */}
          <div className="sb-card" style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--success-soft)", color: "var(--success)", display: "grid", placeItems: "center" }}>
                <Ic.check s={18}/>
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15 }}>Hệ thống đang chạy ổn định</div>
                <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 2 }}>Mô hình v1.0 · Cache TTS 400/400 file · GPU active · Phiên bản 0.4.2</div>
              </div>
            </div>
            <button className="sb-btn-outline" style={{ padding: "8px 14px", fontSize: 13 }}>
              <Ic.refresh s={14}/> Kiểm tra cập nhật
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "var(--ink-900)" }}>{title}</div>
        <div style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 3 }}>{subtitle}</div>
      </div>
      <div className="sb-card" style={{ padding: "4px 0" }}>{children}</div>
    </div>
  );
}

function Row({ label, hint, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 16,
      padding: "16px 20px", borderBottom: "1px solid var(--ink-050)",
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: "var(--ink-900)" }}>{label}</div>
        {hint && <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 3 }}>{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Toggle({ on }) {
  return (
    <div style={{
      width: 44, height: 26, borderRadius: 13, padding: 3,
      background: on ? "var(--ink-900)" : "var(--ink-200)",
      transition: "background .2s",
    }}>
      <div style={{
        width: 20, height: 20, borderRadius: "50%", background: "white",
        transform: on ? "translateX(18px)" : "translateX(0)",
        transition: "transform .2s", boxShadow: "var(--shadow-xs)",
      }}/>
    </div>
  );
}

function SegmentedControl({ options, active }) {
  return (
    <div style={{ display: "flex", background: "var(--bg-sunken)", padding: 3, borderRadius: 8 }}>
      {options.map((o, i) => (
        <div key={i} style={{
          padding: "6px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500,
          background: i === active ? "white" : "transparent",
          color: i === active ? "var(--ink-900)" : "var(--ink-500)",
          boxShadow: i === active ? "var(--shadow-xs)" : "none",
          cursor: "pointer",
        }}>{o}</div>
      ))}
    </div>
  );
}

function Slider({ value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, width: 220 }}>
      <div style={{ flex: 1, height: 6, background: "var(--ink-100)", borderRadius: 3, position: "relative" }}>
        <div style={{ width: `${value}%`, height: "100%", background: "var(--ink-900)", borderRadius: 3 }}/>
        <div style={{ position: "absolute", left: `${value}%`, top: "50%", transform: "translate(-50%,-50%)", width: 18, height: 18, borderRadius: "50%", background: "white", border: "2px solid var(--ink-900)", boxShadow: "var(--shadow-xs)" }}/>
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-900)", minWidth: 32, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{value}%</span>
    </div>
  );
}

function Select({ value }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 14px", borderRadius: 8,
      background: "var(--bg-surface)", border: "1px solid var(--ink-200)",
      fontSize: 13, color: "var(--ink-900)", fontWeight: 500, cursor: "pointer",
      minWidth: 240,
    }}>
      <span style={{ flex: 1 }}>{value}</span>
      <svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </div>
  );
}

window.SettingsScreen = SettingsScreen;
