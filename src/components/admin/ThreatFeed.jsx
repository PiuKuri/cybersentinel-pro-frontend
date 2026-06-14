import React from "react";

const SEV_COLORS = {
  Critical: { bg: "rgba(255,30,30,0.15)",  border: "#ff1e1e", text: "#ff4444" },
  High:     { bg: "rgba(255,140,0,0.15)",  border: "#ff8c00", text: "#ffa500" },
  Medium:   { bg: "rgba(0,229,255,0.12)",  border: "#00e5ff", text: "#00d4ee" },
  Low:      { bg: "rgba(57,255,20,0.1)",   border: "#39ff14", text: "#39ff14" },
};

const ICONS = {
  "Malware Process Detected": "🦠",
  "DDoS Attack Detected":     "💥",
  "Data Exfiltration Attempt":"📤",
  "Blacklisted IP Connection":"🚫",
  "Suspicious Port Open":     "🔓",
  "Possible Cryptomining":    "⛏",
  "SSH Brute Force Attempt":  "🔨",
  "RDP Attack Attempt":       "🖥",
};

function ThreatCard({ threat, onResolve }) {
  const c = SEV_COLORS[threat.severity] || SEV_COLORS.Low;
  const icon = ICONS[threat.threat_type] || "⚠";
  const time = new Date(threat.detected_at).toLocaleTimeString();

  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`,
      borderLeft: `4px solid ${c.border}`, borderRadius: "2px",
      padding: "16px 20px", marginBottom: "10px",
      animation: "slideIn 0.3s ease", fontFamily: "monospace",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <span style={{ fontSize: "18px" }}>{icon}</span>
            <span style={{ color: c.text, fontWeight: "700", fontSize: "13px", letterSpacing: "0.08em" }}>
              {threat.threat_type.toUpperCase()}
            </span>
            <span style={{
              background: c.bg, border: `1px solid ${c.border}`, color: c.text,
              fontSize: "10px", padding: "2px 8px", borderRadius: "2px", fontWeight: "700",
            }}>{threat.severity.toUpperCase()}</span>
          </div>
          <div style={{ color: "#8ab0c0", fontSize: "12px", marginBottom: "6px", lineHeight: "1.5" }}>
            {threat.description}
          </div>
          <div style={{ color: "#ff8c00", fontSize: "11px", marginBottom: "8px" }}>
            ⚡ Action: {threat.action}
          </div>
          <div style={{ display: "flex", gap: "20px", fontSize: "10px", color: "#3a5a7a" }}>
            <span>📡 Device: <span style={{ color: "#5a8a9a" }}>{threat.device_id?.slice(0, 8)}...</span></span>
            {threat.source_ip && <span>🔵 From: <span style={{ color: "#5a8a9a" }}>{threat.source_ip}</span></span>}
            {threat.dest_ip   && <span>🔴 To: <span style={{ color: "#5a8a9a" }}>{threat.dest_ip}</span></span>}
            <span>🕐 {time}</span>
          </div>
        </div>
        <button onClick={() => onResolve(threat.id)} style={{
          background: "rgba(57,255,20,0.1)", border: "1px solid #39ff14",
          color: "#39ff14", padding: "6px 14px", borderRadius: "2px",
          cursor: "pointer", fontSize: "10px", fontFamily: "monospace",
          letterSpacing: "0.1em", marginLeft: "16px", whiteSpace: "nowrap",
        }}>✓ RESOLVE</button>
      </div>
    </div>
  );
}

export default function ThreatFeed({ threats, onResolve }) {
  if (threats.length === 0) {
    return (
      <div style={{
        background: "rgba(10,15,25,0.9)", border: "1px solid #0a1a2a",
        borderRadius: "2px", padding: "60px", textAlign: "center",
      }}>
        <div style={{ fontSize: "40px", marginBottom: "16px" }}>✅</div>
        <div style={{ color: "#39ff14", fontSize: "14px", letterSpacing: "0.15em" }}>ALL CLEAR — NO ACTIVE THREATS</div>
        <div style={{ color: "#2a4a2a", fontSize: "12px", marginTop: "8px" }}>System is monitoring all connected devices</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div style={{ fontSize: "11px", color: "#3a5a7a", letterSpacing: "0.15em" }}>
          LIVE THREAT FEED
          <span style={{ marginLeft: "8px", color: "#ff3e3e", animation: "blink 1s infinite" }}>● LIVE</span>
        </div>
        <div style={{ fontSize: "11px", color: "#ff4444" }}>{threats.length} ACTIVE THREAT{threats.length !== 1 ? "S" : ""}</div>
      </div>
      {threats.map(t => <ThreatCard key={t.id} threat={t} onResolve={onResolve} />)}
    </div>
  );
}
