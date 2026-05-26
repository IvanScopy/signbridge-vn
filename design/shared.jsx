/* global React */
// Shared brand atoms — Logo, Icons, Header, Footer

const { useState } = React;

// ============== ICONS ==============
// Stroke-style icons (line, friendly weight)
const Ic = {
  hand: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M10 11V4a1.5 1.5 0 0 1 3 0v7"/><path d="M13 11V5a1.5 1.5 0 0 1 3 0v8"/><path d="M16 9.5a1.5 1.5 0 0 1 3 0v6.5a5 5 0 0 1-5 5h-2c-2 0-3.2-1-4.2-2.2L4.5 14a1.5 1.5 0 0 1 2.2-2L8.5 14"/></svg>),
  mic: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>),
  camera: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/></svg>),
  play: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>),
  speaker: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a4 4 0 0 1 0 7"/><path d="M19 6a8 8 0 0 1 0 12"/></svg>),
  arrowRight: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>),
  arrowLeft: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>),
  swap: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h14l-3-3M21 17H7l3 3"/></svg>),
  book: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h7M8 11h5"/></svg>),
  clock: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>),
  settings: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h0a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v0a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>),
  check: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>),
  x: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>),
  search: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>),
  star: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4L1.5 9.6 9 9z"/></svg>),
  starFill: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4L1.5 9.6 9 9z"/></svg>),
  info: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>),
  download: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>),
  refresh: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>),
  dots: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>),
  trash: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/></svg>),
  alert: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10.3 3.9 2.1 18a2 2 0 0 0 1.7 3h16.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>),
  globe: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/></svg>),
  heart: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 6.6a5.5 5.5 0 0 0-9.3-2.5L12 4.6l-.5-.5a5.5 5.5 0 0 0-7.8 7.8l7.8 7.8a1 1 0 0 0 1.4 0l7.8-7.8a5.5 5.5 0 0 0 .1-5.3z"/></svg>),
  sparkle: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>),
  shield: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>),
  zap: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>),
  wifi: (p) => (<svg width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M2 9a15 15 0 0 1 20 0"/></svg>),
};

// ============== LOGO ==============
function Logo({ size = 32, mark = "ink", text = true }) {
  const fill = mark === "ink" ? "var(--ink-900)" : "white";
  const accent = "var(--warm)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        {/* Two hands / bridge mark */}
        <rect x="2" y="2" width="36" height="36" rx="11" fill={fill}/>
        <path d="M12 22 V14 a2 2 0 0 1 4 0 V20" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none"/>
        <path d="M16 20 V12 a2 2 0 0 1 4 0 V20" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
        <path d="M20 20 V13 a2 2 0 0 1 4 0 V21" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
        <path d="M24 21 V16 a2 2 0 0 1 4 0 V24 a4 4 0 0 1-4 4 h-3 c-2 0-3-1-4-2 l-3-4 a1.6 1.6 0 0 1 2.3-2.2 L14 23" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
      {text && (
        <span style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: size * 0.56,
          letterSpacing: "-0.025em",
          color: mark === "ink" ? "var(--ink-900)" : "white",
        }}>
          SignBridge<span style={{ color: "var(--warm)" }}>.</span>vn
        </span>
      )}
    </div>
  );
}

// ============== HEADER (app chrome) ==============
function AppHeader({ active = "translate", dark = false }) {
  const navItems = [
    { id: "translate", label: "Dịch", icon: Ic.swap },
    { id: "dictionary", label: "Từ điển", icon: Ic.book },
    { id: "history", label: "Lịch sử", icon: Ic.clock },
    { id: "about", label: "Giới thiệu", icon: Ic.info },
  ];
  const bg = dark ? "transparent" : "var(--bg-surface)";
  const border = dark ? "rgba(255,255,255,0.08)" : "var(--ink-100)";
  const text = dark ? "rgba(255,255,255,0.75)" : "var(--ink-500)";
  const activeText = dark ? "white" : "var(--ink-900)";
  const activeBg = dark ? "rgba(255,255,255,0.08)" : "var(--ink-050)";

  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 32px", background: bg,
      borderBottom: `1px solid ${border}`,
    }}>
      <Logo mark={dark ? "white" : "ink"} />
      <nav style={{ display: "flex", gap: 4, background: dark ? "rgba(255,255,255,0.05)" : "var(--bg-sunken)", padding: 4, borderRadius: "var(--r-pill)" }}>
        {navItems.map(item => {
          const isActive = active === item.id;
          const Icon = item.icon;
          return (
            <div key={item.id} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 16px", borderRadius: "var(--r-pill)",
              background: isActive ? (dark ? "white" : "var(--ink-900)") : "transparent",
              color: isActive ? (dark ? "var(--ink-900)" : "white") : text,
              fontSize: 14, fontWeight: 500, cursor: "pointer",
              transition: "all .15s",
            }}>
              <Icon s={16} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button style={{
          background: "transparent", border: "none", cursor: "pointer",
          padding: 10, borderRadius: "var(--r-pill)",
          color: text, display: "grid", placeItems: "center"
        }}><Ic.settings s={18} /></button>
        <div style={{
          width: 38, height: 38, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--warm) 0%, var(--warm-deep) 100%)",
          color: "white", display: "grid", placeItems: "center",
          fontWeight: 700, fontSize: 14,
        }}>TN</div>
      </div>
    </header>
  );
}

// ============== Browser frame (for landing) ==============
function BrowserChrome({ children, url = "signbridge.vn", height = 900 }) {
  return (
    <div style={{
      borderRadius: "var(--r-lg)",
      overflow: "hidden",
      boxShadow: "var(--shadow-lg)",
      background: "var(--bg-base)",
      border: "1px solid var(--ink-100)",
      height,
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "10px 14px",
        background: "var(--bg-sunken)",
        borderBottom: "1px solid var(--ink-100)",
      }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map(c => (
            <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />
          ))}
        </div>
        <div style={{
          flex: 1, textAlign: "center",
          background: "var(--bg-surface)",
          border: "1px solid var(--ink-100)",
          borderRadius: "var(--r-pill)",
          padding: "5px 12px",
          fontSize: 12, color: "var(--ink-500)",
          maxWidth: 320, margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <Ic.shield s={12} /> {url}
        </div>
        <div style={{ width: 60 }}></div>
      </div>
      <div style={{ height: "calc(100% - 40px)", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}

// Expose globally for other JSX files
Object.assign(window, { Ic, Logo, AppHeader, BrowserChrome });
