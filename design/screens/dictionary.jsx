/* global React, Ic, AppHeader */
// Dictionary — VSL learning resource.
// IMPORTANT: videos here are a CURATED DEMO SET (signed by sign-language teachers),
// completely separate from the VSL400 training dataset used by the recognition model.

function DictionaryScreen() {
  const categories = [
    { id: "all", label: "Tất cả", count: 248 },
    { id: "greet", label: "Chào hỏi & xã giao", count: 22 },
    { id: "family", label: "Gia đình & quan hệ", count: 36 },
    { id: "food", label: "Ăn uống & nấu nướng", count: 41 },
    { id: "feel", label: "Cảm xúc & trạng thái", count: 28 },
    { id: "body", label: "Cơ thể & sức khoẻ", count: 33 },
    { id: "school", label: "Học tập & nghề nghiệp", count: 26 },
    { id: "time", label: "Thời gian & số đếm", count: 24 },
    { id: "place", label: "Địa điểm & giao thông", count: 21 },
    { id: "object", label: "Đồ vật & sinh hoạt", count: 17 },
  ];

  // Each entry has a "teacher" — the person who demonstrated the sign.
  // This signals to the user that these are curated reference videos, not training samples.
  const signs = [
    { word: "xin chào", cat: "Chào hỏi", duration: "0:04", teacher: "Cô Nga", level: "Cơ bản", fav: true,  color: "#F2784B" },
    { word: "cảm ơn",   cat: "Chào hỏi", duration: "0:03", teacher: "Cô Nga", level: "Cơ bản", fav: true,  color: "#2546B8" },
    { word: "tạm biệt", cat: "Chào hỏi", duration: "0:04", teacher: "Anh Hùng", level: "Cơ bản", fav: false, color: "#0EA5C4" },
    { word: "xin lỗi",  cat: "Chào hỏi", duration: "0:05", teacher: "Cô Nga", level: "Cơ bản", fav: false, color: "#0E9F6E" },
    { word: "mẹ",       cat: "Gia đình", duration: "0:03", teacher: "Cô Linh", level: "Cơ bản", fav: true,  color: "#F2784B" },
    { word: "cha",      cat: "Gia đình", duration: "0:03", teacher: "Cô Linh", level: "Cơ bản", fav: false, color: "#2546B8" },
    { word: "anh trai", cat: "Gia đình", duration: "0:04", teacher: "Cô Linh", level: "Cơ bản", fav: false, color: "#0EA5C4" },
    { word: "chị gái",  cat: "Gia đình", duration: "0:04", teacher: "Cô Linh", level: "Cơ bản", fav: false, color: "#0E9F6E" },
    { word: "ăn cơm",   cat: "Ăn uống", duration: "0:05", teacher: "Anh Hùng", level: "Trung", fav: false, color: "#F2784B" },
    { word: "uống nước",cat: "Ăn uống", duration: "0:05", teacher: "Anh Hùng", level: "Trung", fav: true, color: "#2546B8" },
    { word: "phở",      cat: "Ăn uống", duration: "0:04", teacher: "Cô Mai",   level: "Trung", fav: false, color: "#0EA5C4" },
    { word: "cà phê",   cat: "Ăn uống", duration: "0:04", teacher: "Cô Mai",   level: "Trung", fav: false, color: "#0E9F6E" },
  ];

  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "flex", flexDirection: "column" }}>
      <AppHeader active="dictionary" />

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", flex: 1, overflow: "hidden" }}>
        {/* — SIDEBAR — */}
        <aside style={{ borderRight: "1px solid var(--ink-100)", padding: "24px 16px", overflowY: "auto", background: "var(--bg-surface)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12, padding: "0 8px" }}>Danh mục học</div>
          {categories.map((c, i) => (
            <div key={c.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "9px 12px", borderRadius: "var(--r-md)",
              background: i === 0 ? "var(--ink-900)" : "transparent",
              color: i === 0 ? "white" : "var(--ink-700)",
              fontSize: 13, fontWeight: i === 0 ? 600 : 500, marginBottom: 2,
              cursor: "pointer",
            }}>
              <span>{c.label}</span>
              <span style={{
                fontSize: 11, fontWeight: 600,
                padding: "2px 8px", borderRadius: "var(--r-pill)",
                background: i === 0 ? "rgba(255,255,255,0.15)" : "var(--bg-sunken)",
                color: i === 0 ? "rgba(255,255,255,0.8)" : "var(--ink-500)",
              }}>{c.count}</span>
            </div>
          ))}

          {/* Important note: this dictionary is NOT the training data */}
          <div style={{ marginTop: 20, padding: 14, background: "var(--primary-tint)", borderRadius: "var(--r-md)", border: "1px solid var(--primary-soft)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <Ic.info s={16}/>
              <div style={{ fontWeight: 600, fontSize: 12, color: "var(--primary-deep)" }}>Khác với mô hình AI</div>
            </div>
            <div style={{ fontSize: 12, color: "var(--ink-700)", lineHeight: 1.5 }}>
              Video trong từ điển là <b>tài liệu học</b> do giáo viên ngôn ngữ ký hiệu quay, không phải dữ liệu huấn luyện mô hình.
            </div>
          </div>

          <div style={{ marginTop: 12, padding: 14, background: "var(--warm-tint)", borderRadius: "var(--r-md)", border: "1px solid var(--warm-soft)" }}>
            <Ic.heart s={18}/>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--warm-deep)", marginTop: 6 }}>Đề xuất từ mới</div>
            <div style={{ fontSize: 12, color: "var(--ink-700)", marginTop: 2, lineHeight: 1.4 }}>Không thấy ký hiệu cần? Gửi đề xuất, tụi mình sẽ quay thêm.</div>
            <button style={{ marginTop: 10, padding: "7px 12px", background: "var(--warm-deep)", color: "white", border: "none", borderRadius: "var(--r-pill)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Đề xuất từ</button>
          </div>
        </aside>

        {/* — MAIN — */}
        <main style={{ padding: "28px 32px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {/* Title row */}
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Từ điển ngôn ngữ ký hiệu</div>
              <h1 style={{ fontSize: 32, marginTop: 4 }}>
                Học VSL <span style={{ color: "var(--ink-400)", fontWeight: 400 }}>· 248 video minh hoạ</span>
              </h1>
              <p style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 6, maxWidth: 580, lineHeight: 1.55 }}>
                Tuyển tập video do các giáo viên ngôn ngữ ký hiệu Việt Nam thực hiện. Mỗi từ kèm góc nhìn rõ, tốc độ chậm và mô tả cách thực hiện.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: "var(--bg-surface)", border: "1px solid var(--ink-100)", borderRadius: "var(--r-pill)", width: 320 }}>
                <Ic.search s={16} />
                <input placeholder="Tìm ký hiệu... (VD: cảm ơn)" style={{ border: "none", outline: "none", flex: 1, background: "transparent", fontSize: 14, color: "var(--ink-900)", fontFamily: "inherit" }}/>
                <span style={{ fontSize: 11, color: "var(--ink-400)", padding: "2px 6px", background: "var(--bg-sunken)", borderRadius: 4 }}>⌘ K</span>
              </div>
            </div>
          </div>

          {/* Quick filters */}
          <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
            <button className="sb-chip" style={{ background: "var(--ink-900)", color: "white", padding: "6px 14px" }}>Tất cả</button>
            <button className="sb-chip warm" style={{ padding: "6px 14px" }}><Ic.starFill s={12}/> Yêu thích</button>
            <button className="sb-chip" style={{ padding: "6px 14px" }}>Mới thêm</button>
            <button className="sb-chip" style={{ padding: "6px 14px" }}>Hay học</button>
            <div style={{ width: 1, height: 20, background: "var(--ink-100)", margin: "0 4px" }}/>
            <span style={{ fontSize: 12, color: "var(--ink-500)" }}>Mức độ:</span>
            <button className="sb-chip" style={{ padding: "6px 14px", background: "var(--success-soft)", color: "var(--success)" }}>● Cơ bản</button>
            <button className="sb-chip" style={{ padding: "6px 14px", background: "var(--warning-soft)", color: "var(--warning)" }}>● Trung cấp</button>
            <button className="sb-chip" style={{ padding: "6px 14px" }}>● Nâng cao</button>
            <div style={{ flex: 1 }}/>
            <button className="sb-btn-ghost" style={{ fontSize: 12 }}>
              <Ic.refresh s={12}/> A-Z
            </button>
          </div>

          {/* Grid */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
              {signs.map((s, i) => (
                <SignCard key={i} sign={s} />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function SignCard({ sign: s }) {
  return (
    <div className="sb-card" style={{ overflow: "hidden", cursor: "pointer", padding: 0 }}>
      {/* Video thumbnail — styled like a real video still, not a logo */}
      <div style={{
        height: 160,
        background: `linear-gradient(180deg, #1E3A66 0%, #0B1B3A 100%)`,
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Soft color spotlight per sign */}
        <div style={{
          position: "absolute", inset: 0,
          background: `radial-gradient(circle at 50% 40%, ${s.color}40 0%, transparent 60%)`,
        }}/>

        {/* Demonstrator silhouette (head + shoulders + hand) */}
        <svg width="100%" height="100%" viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice" fill="none" style={{ position: "absolute", inset: 0 }}>
          {/* Head */}
          <circle cx="100" cy="50" r="22" fill="white" opacity="0.18"/>
          {/* Shoulders */}
          <path d="M50 130 Q100 95 150 130 L150 160 L50 160 Z" fill="white" opacity="0.12"/>
          {/* Hand signing — slightly different pose per word for variety */}
          <g transform={`translate(${80 + (s.word.length * 2) % 30}, ${65 + (s.word.length % 4) * 4})`}>
            <path d="M0 30 V12 a3 3 0 0 1 6 0 V26" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M6 26 V8 a3 3 0 0 1 6 0 V26" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M12 26 V10 a3 3 0 0 1 6 0 V28" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M18 28 V16 a3 3 0 0 1 6 0 V42 a8 8 0 0 1-8 8 h-3 c-3 0-4-1-6-3 l-4-5 a1.6 1.6 0 0 1 2.5-2 L6 32" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
        </svg>

        {/* Duration badge bottom-left */}
        <div style={{
          position: "absolute", bottom: 8, left: 8,
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)",
          color: "white", padding: "3px 8px",
          borderRadius: 4, fontSize: 11, fontWeight: 600, fontVariantNumeric: "tabular-nums",
        }}>
          {s.duration}
        </div>

        {/* Fav star top-right */}
        <button style={{
          position: "absolute", top: 8, right: 8,
          width: 28, height: 28, borderRadius: "50%",
          background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)",
          border: "none", cursor: "pointer",
          display: "grid", placeItems: "center",
          color: s.fav ? "var(--warm)" : "white",
        }}>
          {s.fav ? <Ic.starFill s={14}/> : <Ic.star s={14}/>}
        </button>

        {/* Play overlay button */}
        <div style={{
          position: "absolute", inset: 0, display: "grid", placeItems: "center",
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "rgba(255,255,255,0.95)",
            display: "grid", placeItems: "center", color: s.color,
            boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
          }}>
            <div style={{ marginLeft: 3 }}><Ic.play s={20}/></div>
          </div>
        </div>

        {/* Level pill bottom-right */}
        <div style={{
          position: "absolute", bottom: 8, right: 8,
          padding: "3px 8px",
          background: s.level === "Cơ bản" ? "rgba(14,159,110,0.9)" : "rgba(208,135,0,0.9)",
          color: "white", borderRadius: 4, fontSize: 10, fontWeight: 700,
        }}>
          {s.level === "Cơ bản" ? "Cơ bản" : "Trung cấp"}
        </div>
      </div>

      <div style={{ padding: "12px 14px" }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17, color: "var(--ink-900)" }}>{s.word}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 11, color: "var(--ink-500)" }}>{s.cat}</span>
          <span style={{ fontSize: 11, color: "var(--ink-400)", display: "flex", alignItems: "center", gap: 4 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
            {s.teacher}
          </span>
        </div>
      </div>
    </div>
  );
}

window.DictionaryScreen = DictionaryScreen;
