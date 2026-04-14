import React, { useState } from "react";

const LIME = "#a8e620";
const LIME_GLOW = "#b4f025";
const ORANGE = "#f5a623";
const RED = "#e84040";
const DARK_CELL = "#2a2d2a";
const CARD_BG = "#141614";
const SCREEN_BG = "#0d0f0d";

// Daily Activity Grid Data (7 cols = Sun-Sat, 10 rows = 10 weeks)
const G = "green", O = "orange", R = "red", D = "dark";
const activityGrid = [
  [D, G, G, G, G, O, G],
  [D, G, G, O, G, G, G],
  [D, G, O, R, G, G, G],
  [D, G, G, G, G, R, O],
  [D, G, G, G, O, G, G],
  [D, O, G, G, G, O, G],
  [D, G, G, O, G, G, G],
  [D, G, R, G, G, R, G],
  [D, G, G, G, O, G, G],
  [D, G, G, G, G, G, G],
];

const cellColor = (t) => {
  if (t === "green") return LIME;
  if (t === "orange") return ORANGE;
  if (t === "red") return RED;
  return DARK_CELL;
};

// Heatmap dot data: 20 cols x 4 rows, varying intensity
const heatmapRows = 4;
const heatmapCols = 22;
const heatmapData = Array.from({ length: heatmapRows }, (_, r) =>
  Array.from({ length: heatmapCols }, (_, c) => {
    const intensity = Math.random();
    if (c > 14 && r > 1) return intensity > 0.3 ? "bright" : "mid";
    if (c < 6) return intensity > 0.7 ? "dim" : "darkest";
    if (c > 10 && c < 16) return intensity > 0.5 ? "bright" : "mid";
    return intensity > 0.6 ? "mid" : "dim";
  })
);

const dotColor = (lvl) => {
  if (lvl === "bright") return LIME;
  if (lvl === "mid") return "#4a8a10";
  if (lvl === "dim") return "#2a4a10";
  return "#1a2a10";
};

// Nutrition trend data
const nutritionPoints = [
  { x: 0, y: 900 },
  { x: 1, y: 1050 },
  { x: 2, y: 1000 },
  { x: 3, y: 1100 },
  { x: 4, y: 1800 },
  { x: 5, y: 950 },
  { x: 6, y: 1550 },
  { x: 7, y: 1400 },
];

const NavIcon = ({ icon, label, active }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, cursor: "pointer" }}>
    <span style={{ fontSize: 20, color: active ? LIME : "#666" }}>{icon}</span>
    <span style={{ fontSize: 9, color: active ? LIME : "#555", fontFamily: "'Barlow', sans-serif", fontWeight: active ? 600 : 400 }}>{label}</span>
  </div>
);

export default function ViraApp() {
  const [nutritionTab, setNutritionTab] = useState("7D");

  // SVG line chart
  const W = 300, H = 90;
  const minY = 500, maxY = 2000;
  const pts = nutritionPoints.map((p) => ({
    sx: (p.x / (nutritionPoints.length - 1)) * W,
    sy: H - ((p.y - minY) / (maxY - minY)) * H,
  }));
  const polyline = pts.map((p) => `${p.sx},${p.sy}`).join(" ");
  const area = `0,${H} ` + pts.map((p) => `${p.sx},${p.sy}`).join(" ") + ` ${W},${H}`;

  return (
    <div style={{
      background: "#050805",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 0 0",
      fontFamily: "'Barlow Condensed', 'Barlow', sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Circuit board bg texture */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse at 80% 40%, #0d2a0a 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, #0a1f08 0%, transparent 50%)",
        pointerEvents: "none",
      }} />

      {/* Header */}
      <div style={{ zIndex: 1, textAlign: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 2 }}>
          {/* VIRA logo mark */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <polygon points="14,2 26,8 26,20 14,26 2,20 2,8" stroke={LIME} strokeWidth="1.5" fill="none"/>
            <path d="M8 10 L14 20 L20 10" stroke={LIME} strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
          </svg>
          <span style={{ color: LIME, fontSize: 28, fontWeight: 800, letterSpacing: 4, fontFamily: "'Barlow Condensed', sans-serif" }}>VIRA</span>
        </div>
        <div style={{ color: "#fff", fontSize: 22, fontWeight: 700, letterSpacing: 0.5, fontFamily: "'Barlow', sans-serif" }}>
          Analytics &amp; Activity
        </div>
      </div>

      {/* Phone Shell */}
      <div style={{
        zIndex: 1,
        width: 340,
        background: "#16191a",
        borderRadius: 44,
        border: "2px solid #2a2e2a",
        boxShadow: "0 0 60px #000, inset 0 0 0 1px #333",
        overflow: "hidden",
        paddingBottom: 0,
      }}>
        {/* Notch */}
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 8, marginBottom: 4 }}>
          <div style={{ width: 80, height: 6, background: "#222", borderRadius: 3 }} />
        </div>

        {/* Screen content */}
        <div style={{
          background: SCREEN_BG,
          margin: "0 4px",
          borderRadius: 32,
          padding: "14px 12px 0",
          overflow: "hidden",
        }}>

          {/* YOUR JOURNEY */}
          <div style={{
            border: `1.5px solid ${LIME}`,
            borderRadius: 14,
            padding: "12px 14px",
            marginBottom: 10,
            boxShadow: `0 0 16px ${LIME}44, inset 0 0 10px #0a1a0044`,
            background: "#111411",
          }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: 1.2, marginBottom: 8, fontFamily: "'Barlow Condensed', sans-serif" }}>YOUR JOURNEY</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              {[
                { label: "Days Since Start", icon: "📅", value: 52 },
                { label: "Days Logged", icon: "📋", value: 48 },
                { label: "Current Streak", icon: "🔥", value: 12 },
              ].map(({ label, icon, value }) => (
                <div key={label} style={{ textAlign: "left", flex: 1 }}>
                  <div style={{ color: "#aaa", fontSize: 9.5, marginBottom: 4, fontFamily: "'Barlow', sans-serif" }}>{label}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 16 }}>{icon}</span>
                    <span style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif", lineHeight: 1 }}>{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DAILY ACTIVITY */}
          <div style={{ background: CARD_BG, borderRadius: 14, padding: "12px 12px 10px", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: 1, fontFamily: "'Barlow Condensed', sans-serif" }}>DAILY ACTIVITY</span>
                <span style={{
                  background: LIME, color: "#000", fontSize: 8, fontWeight: 800,
                  borderRadius: 4, padding: "1px 5px", letterSpacing: 0.8,
                }}>NEW</span>
              </div>
              <div style={{
                background: "#222", borderRadius: 20, padding: "3px 10px",
                color: "#ccc", fontSize: 10, display: "flex", alignItems: "center", gap: 4,
                fontFamily: "'Barlow', sans-serif",
              }}>
                Last 10 Weeks <span style={{ fontSize: 9, color: "#aaa" }}>▾</span>
              </div>
            </div>

            {/* Day headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 5, gap: 3 }}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} style={{ color: "#666", fontSize: 9, textAlign: "center", fontFamily: "'Barlow', sans-serif" }}>{d}</div>
              ))}
            </div>

            {/* Activity grid */}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {activityGrid.map((row, ri) => (
                <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
                  {row.map((cell, ci) => (
                    <div key={ci} style={{
                      height: 18,
                      borderRadius: 4,
                      background: cellColor(cell),
                      boxShadow: cell === "green" ? `0 0 4px ${LIME}88` : cell === "orange" ? `0 0 4px ${ORANGE}66` : cell === "red" ? `0 0 4px ${RED}66` : "none",
                    }} />
                  ))}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
              {[
                { color: LIME, label: "Completed workouts" },
                { color: ORANGE, label: "Partial effort" },
                { color: RED, label: "Missed sessions" },
                { color: DARK_CELL, label: "Rest days" },
              ].map(({ color, label }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
                  <span style={{ color: "#888", fontSize: 8.5, fontFamily: "'Barlow', sans-serif" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVITY HEATMAP */}
          <div style={{ background: CARD_BG, borderRadius: 14, padding: "12px 12px 10px", marginBottom: 10 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: 1, marginBottom: 10, fontFamily: "'Barlow Condensed', sans-serif" }}>ACTIVITY HEATMAP</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {heatmapData.map((row, ri) => (
                <div key={ri} style={{ display: "flex", gap: 3, justifyContent: "flex-start" }}>
                  {row.map((lvl, ci) => (
                    <div key={ci} style={{
                      width: lvl === "bright" ? 11 : lvl === "mid" ? 10 : 9,
                      height: lvl === "bright" ? 11 : lvl === "mid" ? 10 : 9,
                      borderRadius: "50%",
                      background: dotColor(lvl),
                      boxShadow: lvl === "bright" ? `0 0 5px ${LIME}99` : "none",
                      flexShrink: 0,
                    }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <span style={{ color: "#666", fontSize: 9.5, fontFamily: "'Barlow', sans-serif" }}>Time</span>
              <div style={{ display: "flex", gap: 3 }}>
                {["darkest", "dim", "mid", "bright"].map((lvl, i) => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor(lvl) }} />
                ))}
              </div>
            </div>
          </div>

          {/* NUTRITION TREND */}
          <div style={{ background: CARD_BG, borderRadius: 14, padding: "12px 12px 14px", marginBottom: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: 1, fontFamily: "'Barlow Condensed', sans-serif" }}>NUTRITION TREND</span>
              <div style={{ display: "flex", gap: 2 }}>
                {["7D", "30D", "90D"].map((t) => (
                  <button key={t} onClick={() => setNutritionTab(t)} style={{
                    background: nutritionTab === t ? "#333" : "transparent",
                    color: "#ddd",
                    border: "none",
                    borderRadius: 8,
                    padding: "3px 8px",
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "'Barlow', sans-serif",
                  }}>{t}</button>
                ))}
              </div>
            </div>

            {/* Y-axis labels + chart */}
            <div style={{ display: "flex", gap: 4 }}>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 90, paddingBottom: 0 }}>
                {[2000, 1500, 1000, 500].map((v) => (
                  <span key={v} style={{ color: "#555", fontSize: 8.5, fontFamily: "'Barlow', sans-serif" }}>{v}</span>
                ))}
              </div>
              <svg width={W} height={H} style={{ overflow: "visible" }}>
                {/* Dashed reference line at 1500 */}
                <line
                  x1={0} y1={H - ((1500 - minY) / (maxY - minY)) * H}
                  x2={W} y2={H - ((1500 - minY) / (maxY - minY)) * H}
                  stroke="#444" strokeWidth="1" strokeDasharray="4,4"
                />
                {/* Area fill */}
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={LIME} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={LIME} stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <polygon points={area} fill="url(#areaGrad)" />
                {/* Line */}
                <polyline points={polyline} fill="none" stroke={LIME} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                {/* Dots */}
                {pts.map((p, i) => (
                  <circle key={i} cx={p.sx} cy={p.sy} r="3.5" fill={SCREEN_BG} stroke={LIME} strokeWidth="2" />
                ))}
              </svg>
            </div>
          </div>

          {/* Bottom Nav */}
          <div style={{
            background: "#111411",
            borderTop: "1px solid #222",
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            padding: "10px 4px 6px",
            marginTop: 10,
            marginLeft: -12,
            marginRight: -12,
          }}>
            {[
              { icon: "⌂", label: "Home" },
              { icon: "☰", label: "Plan" },
              { icon: "🏋", label: "Train" },
              { icon: "🏆", label: "Race" },
              { icon: "◎", label: "Coach" },
              { icon: "☽", label: "Sleep" },
              { icon: "📊", label: "Analytics", active: true },
              { icon: "👤", label: "Profile" },
            ].map(({ icon, label, active }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5, cursor: "pointer" }}>
                <span style={{ fontSize: 17, color: active ? LIME : "#555" }}>{icon}</span>
                <span style={{ fontSize: 8, color: active ? LIME : "#555", fontWeight: active ? 700 : 400, fontFamily: "'Barlow', sans-serif" }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Home indicator */}
          <div style={{ display: "flex", justifyContent: "center", padding: "6px 0 8px", background: "#111411", marginLeft: -12, marginRight: -12 }}>
            <div style={{ width: 100, height: 4, background: "#444", borderRadius: 2 }} />
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;600;700;800&family=Barlow+Condensed:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #050805; }
      `}</style>
    </div>
  );
}
