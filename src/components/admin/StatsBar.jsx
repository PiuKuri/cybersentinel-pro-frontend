import React from "react";

function StatCard({ label, value, accent, icon }) {
  return (
    <div style={{
      background: "rgba(10,15,25,0.9)", border: `1px solid ${accent}22`,
      borderTop: `2px solid ${accent}`, borderRadius: "2px",
      padding: "16px 20px", flex: 1, minWidth: 0,
    }}>
      <div style={{ fontSize: "10px", color: "#5a6a7a", letterSpacing: "0.15em", marginBottom: "6px" }}>{label}</div>
      <div style={{ fontSize: "32px", fontWeight: "800", color: accent, fontFamily: "monospace", lineHeight: 1 }}>{value ?? "—"}</div>
      <div style={{ position: "absolute", top: "12px", right: "16px", fontSize: "18px", opacity: 0.2 }}>{icon}</div>
    </div>
  );
}

export default function StatsBar({ stats }) {
  return (
    <div style={{ display: "flex", gap: "12px", padding: "16px 28px", background: "rgba(5,8,16,0.5)" }}>
      <StatCard label="ACTIVE THREATS"  value={stats.active_threats}  accent="#ff1e1e" icon="🚨" />
      <StatCard label="CRITICAL"        value={stats.critical}        accent="#ff1e1e" icon="💀" />
      <StatCard label="HIGH"            value={stats.high}            accent="#ff8c00" icon="⚠" />
      <StatCard label="MEDIUM"          value={stats.medium}          accent="#00e5ff" icon="🔍" />
      <StatCard label="LOW"             value={stats.low}             accent="#39ff14" icon="ℹ" />
      <StatCard label="ONLINE DEVICES"  value={stats.online_devices}  accent="#39ff14" icon="🖥" />
      <StatCard label="TOTAL DEVICES"   value={stats.total_devices}   accent="#5a6a7a" icon="📡" />
      <StatCard label="TOTAL THREATS"   value={stats.total_threats}   accent="#3a5a7a" icon="📊" />
    </div>
  );
}
