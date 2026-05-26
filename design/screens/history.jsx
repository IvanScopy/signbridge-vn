/* global React, Ic, AppHeader */
// History — recent translations log

function HistoryScreen() {
  const items = [
    { time: "Vừa xong", date: "Hôm nay", flow: "A", from: "(ký hiệu)", to: "xin chào", conf: 0.94, dur: 1.8 },
    { time: "2 phút", date: "Hôm nay", flow: "B", from: "Tôi muốn uống nước", to: "tôi · muốn · uống · nước", conf: null, dur: 2.4 },
    { time: "5 phút", date: "Hôm nay", flow: "A", from: "(ký hiệu)", to: "cảm ơn", conf: 0.91, dur: 1.7 },
    { time: "10 phút", date: "Hôm nay", flow: "B", from: "Bạn có khoẻ không", to: "bạn · khoẻ · không", conf: null, dur: 2.1 },
    { time: "25 phút", date: "Hôm nay", flow: "A", from: "(ký hiệu)", to: "tạm biệt", conf: 0.88, dur: 1.9 },
    { time: "1 giờ", date: "Hôm nay", flow: "A", from: "(ký hiệu)", to: "yêu", conf: 0.96, dur: 1.5 },
    { time: "2 giờ", date: "Hôm nay", flow: "B", from: "Hôm nay trời đẹp", to: "hôm nay · trời · đẹp", conf: null, dur: 2.8 },
    { time: "Hôm qua, 21:30", date: "Hôm qua", flow: "A", from: "(ký hiệu)", to: "ăn cơm", conf: 0.82, dur: 1.6, low: true },
    { time: "Hôm qua, 18:12", date: "Hôm qua", flow: "B", from: "Mẹ đã về chưa", to: "mẹ · về · chưa", conf: null, dur: 2.3 },
    { time: "Hôm qua, 14:45", date: "Hôm qua", flow: "A", from: "(ký hiệu)", to: "vui", conf: 0.89, dur: 1.7 },
  ];

  let lastDate = "";

  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "flex", flexDirection: "column" }}>
      <AppHeader active="history" />

      <div style={{ padding: "32px 56px", display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Hoạt động</div>
            <h1 style={{ fontSize: 36, marginTop: 4 }}>Lịch sử dịch</h1>
            <p style={{ marginTop: 8, fontSize: 14, color: "var(--ink-500)" }}>Tất cả bản dịch được lưu trên máy của bạn. Không có gì gửi lên cloud.</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="sb-btn-outline" style={{ padding: "10px 16px", fontSize: 13 }}><Ic.download s={14}/> Xuất CSV</button>
            <button className="sb-btn-outline" style={{ padding: "10px 16px", fontSize: 13, color: "var(--danger)", borderColor: "var(--danger-soft)" }}><Ic.trash s={14}/> Xoá tất cả</button>
          </div>
        </div>

        {/* Stats strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Tổng bản dịch", val: "247", sub: "tuần này", icon: Ic.swap, color: "var(--ink-900)" },
            { label: "Ký hiệu → Lời", val: "132", sub: "53%", icon: Ic.hand, color: "var(--primary)" },
            { label: "Lời → Ký hiệu", val: "115", sub: "47%", icon: Ic.mic, color: "var(--warm)" },
            { label: "Độ chính xác TB", val: "91.4%", sub: "+2.1% so với tuần trước", icon: Ic.sparkle, color: "var(--success)" },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="sb-card" style={{ padding: 18 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "var(--ink-500)" }}>{s.label}</span>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: s.color + "15", color: s.color, display: "grid", placeItems: "center" }}>
                    <Icon s={14}/>
                  </div>
                </div>
                <div style={{ marginTop: 8, fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, color: "var(--ink-900)", letterSpacing: "-0.025em" }}>{s.val}</div>
                <div style={{ fontSize: 11, color: "var(--ink-500)", marginTop: 2 }}>{s.sub}</div>
              </div>
            );
          })}
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
          {items.map((it, i) => {
            const showDate = it.date !== lastDate;
            lastDate = it.date;
            return (
              <React.Fragment key={i}>
                {showDate && (
                  <div style={{ padding: "12px 0 4px", fontSize: 11, fontWeight: 700, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {it.date}
                  </div>
                )}
                <div className="sb-card" style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 16 }}>
                  {/* Flow badge */}
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: it.flow === "A" ? "var(--ink-900)" : "var(--warm)",
                    color: "white", display: "grid", placeItems: "center",
                  }}>
                    {it.flow === "A" ? <Ic.hand s={20}/> : <Ic.mic s={20}/>}
                  </div>

                  {/* From → To */}
                  <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 16, alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--ink-400)", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.06em" }}>{it.flow === "A" ? "Ký hiệu" : "Lời nói"}</div>
                      <div style={{ fontSize: 15, color: "var(--ink-700)", marginTop: 2 }}>{it.from}</div>
                    </div>
                    <Ic.arrowRight s={20} />
                    <div>
                      <div style={{ fontSize: 11, color: "var(--ink-400)", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.06em" }}>{it.flow === "A" ? "Lời nói" : "Ký hiệu"}</div>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "var(--ink-900)", marginTop: 2 }}>{it.to}</div>
                    </div>
                  </div>

                  {/* Meta */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {it.conf != null && (
                      <span className={`sb-chip ${it.low ? "" : "success"}`} style={it.low ? { background: "var(--warning-soft)", color: "var(--warning)" } : {}}>
                        {(it.conf*100).toFixed(0)}%
                      </span>
                    )}
                    <span style={{ fontSize: 12, color: "var(--ink-500)", fontVariantNumeric: "tabular-nums" }}>{it.dur}s</span>
                    <span style={{ fontSize: 12, color: "var(--ink-500)", minWidth: 90 }}>{it.time}</span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 4 }}>
                    <button style={{ width: 32, height: 32, borderRadius: 8, background: "transparent", border: "1px solid var(--ink-100)", display: "grid", placeItems: "center", color: "var(--ink-500)", cursor: "pointer" }}>
                      <Ic.refresh s={14}/>
                    </button>
                    <button style={{ width: 32, height: 32, borderRadius: 8, background: "transparent", border: "1px solid var(--ink-100)", display: "grid", placeItems: "center", color: "var(--ink-500)", cursor: "pointer" }}>
                      <Ic.dots s={14}/>
                    </button>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

window.HistoryScreen = HistoryScreen;
