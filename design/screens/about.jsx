/* global React, Ic, AppHeader */
// About / Model info — luận văn presentation

function AboutScreen() {
  return (
    <div className="sb-root" style={{ width: 1440, height: 900, display: "flex", flexDirection: "column" }}>
      <AppHeader active="about" />

      <div style={{ flex: 1, overflow: "auto", padding: "40px 56px 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 40, marginBottom: 32 }}>
          {/* Left: intro */}
          <div>
            <div className="sb-chip warm" style={{ marginBottom: 16 }}>
              <Ic.sparkle s={12}/> Khoá luận tốt nghiệp 2025
            </div>
            <h1 style={{ fontSize: 56, lineHeight: 1, letterSpacing: "-0.03em" }}>
              Một mô hình<br/>
              <span style={{
                background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                fontStyle: "italic", fontWeight: 500,
              }}>nhỏ gọn</span>, dành cho<br/>
              người Việt mình.
            </h1>
            <p style={{ marginTop: 20, fontSize: 16, color: "var(--ink-500)", lineHeight: 1.6, maxWidth: 480 }}>
              SignBridge VN là một thử nghiệm: liệu một mô hình nhận dạng ngôn ngữ ký hiệu
              có thể chạy ngay trên laptop, không cần GPU đắt tiền, vẫn đủ chính xác
              để dùng thật trong giao tiếp hằng ngày?
            </p>

            {/* Author */}
            <div style={{ marginTop: 32, padding: 20, background: "var(--bg-surface)", borderRadius: "var(--r-lg)", border: "1px solid var(--ink-100)", display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%",
                background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
                color: "white", display: "grid", placeItems: "center",
                fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22,
              }}>TN</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17 }}>Tác giả & Hướng dẫn</div>
                <div style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 2 }}>SV thực hiện · GVHD · Trường ĐH</div>
              </div>
              <button className="sb-btn-outline" style={{ padding: "10px 16px", fontSize: 13 }}>
                <Ic.download s={14}/> Tải PDF luận văn
              </button>
            </div>
          </div>

          {/* Right: hero stats */}
          <div style={{
            background: "linear-gradient(180deg, var(--ink-900) 0%, var(--ink-800) 100%)",
            color: "white", borderRadius: "var(--r-xl)", padding: 36,
            position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "var(--warm)", opacity: 0.15, filter: "blur(20px)" }}/>

            <div style={{ position: "relative" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Hiệu năng mô hình</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 500 }}>Đánh giá trên test set VSL400</div>

              {/* Big number */}
              <div style={{ marginTop: 36, paddingBottom: 28, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 100, fontWeight: 700, lineHeight: 0.9, letterSpacing: "-0.05em" }}>
                    89<span style={{ color: "var(--warm)" }}>.</span>96
                    <span style={{ fontSize: 56, color: "var(--warm)" }}>%</span>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 8 }}>Top-1 accuracy · 400 classes</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 24 }}>
                {[
                  ["97.43%", "Top-5"],
                  ["1.8s", "Độ trễ trung bình"],
                  ["RTX 3050", "Phần cứng test"],
                ].map(([v, l], i) => (
                  <div key={i}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 22, color: "white" }}>{v}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* — Tech stack — */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 22, marginBottom: 16 }}>Cấu trúc kỹ thuật</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { title: "Pose extraction", sub: "MediaPipe Hands + Pose", desc: "Trích xuất 75 điểm landmark / khung hình từ webcam, không cần GPU.", color: "var(--primary)" },
              { title: "Recognition model", sub: "Pose-Transformer", desc: "12-layer transformer trên chuỗi pose features. Inference 4MB, chạy CPU.", color: "var(--warm)" },
              { title: "Speech recognition", sub: "PhoWhisper-small", desc: "Whisper fine-tune cho tiếng Việt. Cache offline ~1GB.", color: "var(--cyan)" },
              { title: "Text-to-speech", sub: "gTTS / VITS-VN", desc: "400 file MP3 cache trước cho từng gloss. Phát offline được.", color: "var(--success)" },
            ].map((c, i) => (
              <div key={i} className="sb-card" style={{ padding: 20, overflow: "hidden", position: "relative" }}>
                <div style={{ width: 32, height: 4, background: c.color, borderRadius: 2, marginBottom: 14 }}/>
                <div style={{ fontSize: 11, color: "var(--ink-400)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{c.title}</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 600, color: "var(--ink-900)", marginTop: 4 }}>{c.sub}</div>
                <p style={{ marginTop: 8, fontSize: 13, color: "var(--ink-500)", lineHeight: 1.5 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* — Dataset + Limitations — */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
          <div className="sb-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--primary-tint)", color: "var(--primary)", display: "grid", placeItems: "center" }}>
                <Ic.book s={18}/>
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17 }}>Dữ liệu VSL400</div>
                <div style={{ fontSize: 12, color: "var(--ink-500)" }}>Nguyen et al., 2024</div>
              </div>
            </div>
            <p style={{ fontSize: 14, color: "var(--ink-700)", lineHeight: 1.6, fontStyle: "italic" }}>
              "VSL400: A Vietnamese Sign Language Recognition Dataset Using Pose-Based Transformer."
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
              <span className="sb-chip">400 từ</span>
              <span className="sb-chip">~12,000 video</span>
              <span className="sb-chip">30 người ký</span>
              <span className="sb-chip">10 chủ đề</span>
            </div>
          </div>

          <div className="sb-card" style={{ padding: 24, background: "var(--warning-soft)", borderColor: "#F2D58F" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.6)", color: "var(--warning)", display: "grid", placeItems: "center" }}>
                <Ic.alert s={18}/>
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17, color: "#7C5703" }}>Giới hạn cần lưu ý</div>
                <div style={{ fontSize: 12, color: "#A37200" }}>Đây là demo nghiên cứu</div>
              </div>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                "Từ vựng giới hạn 400 từ — chưa có 'xin chào', đại từ nhân xưng, từ để hỏi.",
                "Mô hình chỉ nhận 1 ký hiệu mỗi lần ghi — chưa hỗ trợ câu liên tục.",
                "Độ chính xác giảm nếu ánh sáng yếu hoặc nền phức tạp.",
                "TTS dùng cache offline — chỉ phát được những từ đã pre-generate.",
              ].map((t, i) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "#5A3F02", lineHeight: 1.5 }}>
                  <span style={{ marginTop: 7, width: 4, height: 4, borderRadius: "50%", background: "var(--warning)", flexShrink: 0 }}/>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* — Roadmap — */}
        <div className="sb-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <h2 style={{ fontSize: 20 }}>Đường đi tiếp theo</h2>
            <span className="sb-chip primary">Roadmap 2026</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { phase: "Q1", title: "Mở rộng 800 từ", done: false, color: "var(--primary)" },
              { phase: "Q2", title: "Nhận diện câu", done: false, color: "var(--warm)" },
              { phase: "Q3", title: "Avatar 3D ký hiệu", done: false, color: "var(--cyan)" },
              { phase: "Q4", title: "Mobile app", done: false, color: "var(--success)" },
            ].map((p, i) => (
              <div key={i} style={{ padding: 14, background: "var(--bg-sunken)", borderRadius: "var(--r-md)", borderLeft: `3px solid ${p.color}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: p.color, letterSpacing: "0.05em" }}>{p.phase} 2026</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15, color: "var(--ink-900)", marginTop: 4 }}>{p.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

window.AboutScreen = AboutScreen;
