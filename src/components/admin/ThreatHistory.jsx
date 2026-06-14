import React, { useState } from "react";

const SEV_COLORS = {
  Critical: { border: "#ff1e1e", text: "#ff4444" },
  High:     { border: "#ff8c00", text: "#ffa500" },
  Medium:   { border: "#00e5ff", text: "#00d4ee" },
  Low:      { border: "#39ff14", text: "#39ff14" },
};

export default function ThreatHistory({ threats, onResolve }) {
  const [filter,   setFilter]   = useState("All");
  const [search,   setSearch]   = useState("");
  const [showOnly, setShowOnly] = useState("all"); // all | active | resolved

  const levels = ["All", "Critical", "High", "Medium", "Low"];

  const filtered = threats.filter(t => {
    if (filter !== "All" && t.severity !== filter) return false;
    if (showOnly === "active"   && t.is_resolved)  return false;
    if (showOnly === "resolved" && !t.is_resolved) return false;
    if (search && !t.threat_type.toLowerCase().includes(search.toLowerCase()) &&
        !t.description?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      {/* Filters */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search threats..."
          style={{
            background: "#040608", border: "1px solid #0a1a2a", borderRadius: "2px",
            padding: "8px 14px", color: "#c0d0e0", fontFamily: "monospace",
            fontSize: "12px", outline: "none", flex: 1, minWidth: "200px",
          }}
        />
        <div style={{ display: "flex", gap: "6px" }}>
          {levels.map(l => (
            <button key={l} onClick={() => setFilter(l)} style={{
              background: filter === l ? "rgba(255,62,62,0.15)" : "transparent",
              border: `1px solid ${filter === l ? "#ff3e3e" : "#0a1a2a"}`,
              color: filter === l ? "#ff4444" : "#3a5a7a",
              padding: "6px 12px", borderRadius: "2px", cursor: "pointer",
              fontSize: "10px", fontFamily: "monospace",
            }}>{l}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {["all", "active", "resolved"].map(s => (
            <button key={s} onClick={() => setShowOnly(s)} style={{
              background: showOnly === s ? "rgba(0,229,255,0.1)" : "transparent",
              border: `1px solid ${showOnly === s ? "#00e5ff" : "#0a1a2a"}`,
              color: showOnly === s ? "#00e5ff" : "#3a5a7a",
              padding: "6px 12px", borderRadius: "2px", cursor: "pointer",
              fontSize: "10px", fontFamily: "monospace", textTransform: "uppercase",
            }}>{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "rgba(10,15,25,0.9)", border: "1px solid #0a1a2a", borderRadius: "2px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #0a1a2a" }}>
              {["THREAT TYPE", "SEVERITY", "DEVICE", "SOURCE IP", "TIME", "STATUS", ""].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: "9px", color: "#2a4a6a", letterSpacing: "0.15em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 50).map(t => {
              const c = SEV_COLORS[t.severity] || SEV_COLORS.Low;
              return (
                <tr key={t.id} style={{ borderBottom: "1px solid #080c14" }}>
                  <td style={{ padding: "10px 14px", fontSize: "12px", color: "#8ab0c0" }}>{t.threat_type}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ color: c.text, fontSize: "10px", border: `1px solid ${c.border}`, padding: "2px 8px", borderRadius: "2px" }}>
                      {t.severity}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px", fontSize: "11px", color: "#5a7a8a" }}>{t.device_id?.slice(0, 8)}...</td>
                  <td style={{ padding: "10px 14px", fontSize: "11px", color: "#5a7a8a" }}>{t.source_ip || "—"}</td>
                  <td style={{ padding: "10px 14px", fontSize: "11px", color: "#3a5a7a" }}>{new Date(t.detected_at).toLocaleString()}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ color: t.is_resolved ? "#39ff14" : "#ff4444", fontSize: "10px" }}>
                      {t.is_resolved ? "✓ Resolved" : "● Active"}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    {!t.is_resolved && (
                      <button onClick={() => onResolve(t.id)} style={{
                        background: "transparent", border: "1px solid #39ff14",
                        color: "#39ff14", padding: "3px 10px", borderRadius: "2px",
                        cursor: "pointer", fontSize: "10px", fontFamily: "monospace",
                      }}>Resolve</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: "40px", textAlign: "center", color: "#3a5a7a", fontSize: "12px" }}>
            No threats match your filters
          </div>
        )}
      </div>
    </div>
  );
}
