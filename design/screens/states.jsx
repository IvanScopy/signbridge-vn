/* global React, Ic */
// Empty / Loading / Error states — compact gallery

function StatesGallery() {
  return (
    <div className="sb-root" style={{ width: 1440, height: 700, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>States</div>
        <h1 style={{ fontSize: 28, marginTop: 4 }}>Empty / Loading / Error</h1>
        <p style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 4 }}>Tất cả tình huống edge để Claude Code có sẵn template khi build.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, flex: 1 }}>
        {/* Empty */}
        <StateCard title="Empty · chưa có dữ liệu" tag="Empty">
          <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%",
                background: "var(--warm-tint)",
                color: "var(--warm-deep)",
                display: "grid", placeItems: "center", margin: "0 auto",
              }}>
                <Ic.sparkle s={32}/>
              </div>
              <div style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>
                Chưa có bản dịch nào
              </div>
              <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-500)", lineHeight: 1.5, maxWidth: 260 }}>
                Bắt đầu ký một từ và mình sẽ giúp bạn dịch ra ngay.
              </p>
              <button className="sb-btn-warm" style={{ marginTop: 18, padding: "10px 18px", fontSize: 13 }}>
                <Ic.hand s={14}/> Thử dịch ngay
              </button>
            </div>
          </div>
        </StateCard>

        {/* Loading */}
        <StateCard title="Loading · đang xử lý" tag="Loading">
          <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ position: "relative", width: 72, height: 72, margin: "0 auto" }}>
                <div style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  border: "4px solid var(--ink-100)",
                }}/>
                <svg width="72" height="72" viewBox="0 0 72 72" style={{ position: "absolute", inset: 0, animation: "sb-spin 1s linear infinite" }}>
                  <circle cx="36" cy="36" r="32" stroke="var(--warm)" strokeWidth="4" fill="none" strokeDasharray="60 200" strokeLinecap="round"/>
                </svg>
                <style>{`@keyframes sb-spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }`}</style>
              </div>
              <div style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>
                Đang nhận dạng ký hiệu...
              </div>
              <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-500)", maxWidth: 260 }}>
                Mô hình đang phân tích 75 điểm landmark trên tay của bạn.
              </p>
              <div style={{ marginTop: 18, display: "flex", justifyContent: "center", gap: 6 }}>
                <span className="sb-chip">Bước 1/3 · Trích pose</span>
              </div>
            </div>
          </div>
        </StateCard>

        {/* Error */}
        <StateCard title="Error · không nhận được" tag="Error" tagColor="danger">
          <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%",
                background: "var(--danger-soft)",
                color: "var(--danger)",
                display: "grid", placeItems: "center", margin: "0 auto",
              }}>
                <Ic.alert s={32}/>
              </div>
              <div style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>
                Không nhận được tay
              </div>
              <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-500)", lineHeight: 1.5, maxWidth: 260 }}>
                Hãy đảm bảo tay nằm trong khung hình và ánh sáng đủ rõ. Thử lại nhé!
              </p>
              <div style={{ marginTop: 18, display: "flex", gap: 8, justifyContent: "center" }}>
                <button className="sb-btn-primary" style={{ padding: "10px 16px", fontSize: 13 }}>
                  <Ic.refresh s={14}/> Thử lại
                </button>
                <button className="sb-btn-ghost" style={{ fontSize: 13 }}>
                  <Ic.info s={14}/> Mẹo
                </button>
              </div>
            </div>
          </div>
        </StateCard>

        {/* Low confidence */}
        <StateCard title="Warning · độ tin cậy thấp" tag="Low conf" tagColor="warning">
          <div style={{ flex: 1, padding: 20 }}>
            <div style={{ padding: "12px 14px", background: "var(--warning-soft)", border: "1px solid #F2D58F", borderRadius: "var(--r-md)", display: "flex", gap: 10 }}>
              <Ic.alert s={18}/>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#7C5703" }}>Độ tin cậy thấp (52%)</div>
                <div style={{ fontSize: 12, color: "#A37200", marginTop: 2 }}>Mình không chắc lắm về ký hiệu này. Bạn có thể chọn từ các gợi ý dưới đây?</div>
              </div>
            </div>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 6 }}>
              {[["ăn cơm", 52], ["uống cà phê", 38], ["nấu ăn", 10]].map((r, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 12px", borderRadius: 8,
                  background: i === 0 ? "white" : "var(--bg-sunken)",
                  border: i === 0 ? "1.5px solid var(--warm)" : "1px solid transparent",
                  cursor: "pointer",
                }}>
                  <span style={{ width: 22, height: 22, borderRadius: 5, background: i === 0 ? "var(--warm)" : "var(--ink-100)", color: i === 0 ? "white" : "var(--ink-500)", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700 }}>{i+1}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{r[0]}</span>
                  <span style={{ fontSize: 11, color: "var(--ink-500)", fontWeight: 600 }}>{r[1]}%</span>
                </div>
              ))}
            </div>
            <button className="sb-btn-ghost" style={{ marginTop: 12, fontSize: 12, width: "100%", justifyContent: "center" }}>
              <Ic.refresh s={12}/> Không phải từ nào, thử lại
            </button>
          </div>
        </StateCard>

        {/* No camera permission */}
        <StateCard title="Permission · chưa cấp camera" tag="Blocked" tagColor="warning">
          <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%",
                background: "var(--ink-050)",
                color: "var(--ink-500)",
                display: "grid", placeItems: "center", margin: "0 auto",
              }}>
                <Ic.camera s={32}/>
              </div>
              <div style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600 }}>
                Camera đang bị chặn
              </div>
              <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-500)", maxWidth: 260, lineHeight: 1.5 }}>
                Cấp quyền camera trong trình duyệt để bắt đầu nhận dạng ký hiệu.
              </p>
              <button className="sb-btn-primary" style={{ marginTop: 18, padding: "10px 18px", fontSize: 13 }}>
                <Ic.shield s={14}/> Cấp quyền camera
              </button>
              <div style={{ marginTop: 10, fontSize: 11, color: "var(--ink-400)" }}>
                Hoặc kiểm tra Settings → Privacy
              </div>
            </div>
          </div>
        </StateCard>

        {/* Offline */}
        <StateCard title="Offline · không có mạng" tag="Offline">
          <div style={{ flex: 1, padding: 20 }}>
            <div style={{ padding: 14, background: "var(--ink-900)", borderRadius: "var(--r-md)", color: "white", display: "flex", gap: 12 }}>
              <Ic.wifi s={20}/>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14 }}>Bạn đang offline</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>Mô hình AI và TTS đã được cache — vẫn dùng bình thường được.</div>
              </div>
            </div>

            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
              {[
                { label: "Nhận dạng ký hiệu", ok: true },
                { label: "Văn bản → Lời nói (TTS)", ok: true, note: "Từ cache" },
                { label: "Speech → Sign video", ok: false, note: "Cần kết nối R2" },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--bg-sunken)", borderRadius: 8 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: s.ok ? "var(--success-soft)" : "var(--danger-soft)", color: s.ok ? "var(--success)" : "var(--danger)", display: "grid", placeItems: "center" }}>
                    {s.ok ? <Ic.check s={12}/> : <Ic.x s={12}/>}
                  </div>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{s.label}</span>
                  {s.note && <span style={{ fontSize: 11, color: "var(--ink-500)" }}>{s.note}</span>}
                </div>
              ))}
            </div>
          </div>
        </StateCard>
      </div>
    </div>
  );
}

function StateCard({ title, tag, tagColor = "", children }) {
  return (
    <div className="sb-card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--ink-100)", background: "var(--bg-sunken)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-700)" }}>{title}</span>
        <span className={`sb-chip ${tagColor}`} style={{ padding: "2px 8px", fontSize: 10 }}>{tag}</span>
      </div>
      {children}
    </div>
  );
}

window.StatesGallery = StatesGallery;
