import React, { useState, useEffect, useCallback } from "react";
import API_URL from "../../api";
import DeviceList from "./DeviceList";
import ThreatFeed from "./ThreatFeed";
import StatsBar from "./StatsBar";
import ThreatHistory from "./ThreatHistory";
import AuditLog from "./AuditLog";

const TABS = ["LIVE FEED", "DEVICES", "THREAT HISTORY", "AUDIT LOG"];

export default function AdminDashboard({ admin, token, onLogout }) {
  const [stats,       setStats]       = useState({});
  const [threats,     setThreats]     = useState([]);
  const [devices,     setDevices]     = useState([]);
  const [activeTab,   setActiveTab]   = useState("LIVE FEED");
  const [newAlerts,   setNewAlerts]   = useState(0);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/stats`, { headers });
      if (res.ok) setStats(await res.json());
    } catch {}
  }, [token]);

  const fetchThreats = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/threats?limit=50`, { headers });
      if (res.ok) {
        const data = await res.json();
        setThreats(data);
      }
    } catch {}
  }, [token]);

  const fetchDevices = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/devices`, { headers });
      if (res.ok) setDevices(await res.json());
    } catch {}
  }, [token]);

  useEffect(() => {
    fetchStats(); fetchThreats(); fetchDevices();
    const interval = setInterval(() => {
      fetchStats(); fetchThreats(); fetchDevices();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchStats, fetchThreats, fetchDevices]);

  const resolveThreат = async (id) => {
    await fetch(`${API_URL}/api/threats/${id}/resolve`, { method: "POST", headers });
    fetchThreats(); fetchStats();
  };

  const activThreats = threats.filter(t => !t.is_resolved);

  return (
    <div style={{ minHeight: "100vh", background: "#050810", color: "#c0d0e0", fontFamily: "monospace" }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#080c14} ::-webkit-scrollbar-thumb{background:#1a3a5a}
      `}</style>

      {/* Header */}
      <div style={{
        background: "linear-gradient(180deg,#060c18,#050810)",
        borderBottom: "1px solid #1a0a0a", padding: "14px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ fontSize: "24px" }}>🛡</div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "800", letterSpacing: "0.15em" }}>
              CYBER<span style={{ color: "#ff3e3e" }}>SENTINEL</span>
              <span style={{ fontSize: "10px", color: "#ff3e3e", marginLeft: "10px", border: "1px solid #ff3e3e", padding: "2px 8px", borderRadius: "2px" }}>ADMIN</span>
            </div>
            <div style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.2em" }}>SECURITY OPERATIONS CENTER</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {/* Live indicator */}
          <div style={{ fontSize: "11px", color: "#39ff14" }}>
            <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#39ff14", marginRight: "6px", animation: "pulse 1.5s infinite" }} />
            LIVE MONITORING
          </div>
          {/* Active alerts */}
          {activThreats.length > 0 && (
            <div style={{ background: "rgba(255,30,30,0.15)", border: "1px solid #ff3e3e", color: "#ff4444", padding: "4px 12px", borderRadius: "2px", fontSize: "11px", fontWeight: "700", animation: "pulse 2s infinite" }}>
              ⚠ {activThreats.length} ACTIVE THREATS
            </div>
          )}
          <div style={{ fontSize: "11px", color: "#3a5a7a" }}>
            Welcome, <span style={{ color: "#ff8c00" }}>{admin.username}</span>
          </div>
          <button onClick={onLogout} style={{
            background: "transparent", border: "1px solid #1a3a5a", color: "#3a5a7a",
            padding: "5px 14px", borderRadius: "2px", cursor: "pointer",
            fontSize: "11px", fontFamily: "monospace",
          }}>LOGOUT</button>
        </div>
      </div>

      {/* Stats Bar */}
      <StatsBar stats={stats} />

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #0a1a2a", padding: "0 28px" }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: "transparent",
            borderBottom: activeTab === tab ? "2px solid #ff3e3e" : "2px solid transparent",
            border: "none", color: activeTab === tab ? "#ff4444" : "#3a5a7a",
            padding: "12px 20px", cursor: "pointer", fontFamily: "monospace",
            fontSize: "11px", letterSpacing: "0.12em", fontWeight: activeTab === tab ? "700" : "400",
          }}>
            {tab}
            {tab === "LIVE FEED" && activThreats.length > 0 && (
              <span style={{ marginLeft: "8px", background: "#ff3e3e", color: "#fff", padding: "1px 6px", borderRadius: "10px", fontSize: "10px" }}>
                {activThreats.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: "20px 28px" }}>
        {activeTab === "LIVE FEED"      && <ThreatFeed threats={activThreats} onResolve={resolveThreат} />}
        {activeTab === "DEVICES"        && <DeviceList devices={devices} threats={threats} />}
        {activeTab === "THREAT HISTORY" && <ThreatHistory threats={threats} onResolve={resolveThreат} />}
        {activeTab === "AUDIT LOG"      && <AuditLog token={token} />}
      </div>
    </div>
  );
}
