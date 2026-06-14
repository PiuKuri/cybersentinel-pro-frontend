import React from "react";

export default function DeviceList({ devices, threats }) {
  const getDeviceThreats = (device_id) =>
    threats.filter(t => t.device_id === device_id && !t.is_resolved).length;

  if (devices.length === 0) {
    return (
      <div style={{
        background: "rgba(10,15,25,0.9)", border: "1px solid #0a1a2a",
        borderRadius: "2px", padding: "60px", textAlign: "center",
      }}>
        <div style={{ fontSize: "40px", marginBottom: "16px" }}>📡</div>
        <div style={{ color: "#3a5a7a", fontSize: "14px", letterSpacing: "0.15em" }}>NO DEVICES CONNECTED</div>
        <div style={{ color: "#2a3a4a", fontSize: "12px", marginTop: "8px" }}>
          Run the agent on a device to start monitoring
        </div>
        <div style={{
          marginTop: "20px", background: "#040608", border: "1px solid #0a1a2a",
          borderRadius: "2px", padding: "16px", textAlign: "left", display: "inline-block",
          fontFamily: "monospace", fontSize: "12px", color: "#5a8a5a",
        }}>
          <div style={{ color: "#3a5a7a", marginBottom: "8px" }}># Run on user device:</div>
          <div>pip install requests psutil</div>
          <div>python agent.py --server YOUR_BACKEND_URL</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: "11px", color: "#3a5a7a", letterSpacing: "0.15em", marginBottom: "16px" }}>
        CONNECTED DEVICES ({devices.length})
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "14px" }}>
        {devices.map(device => {
          const activeCount = getDeviceThreats(device.device_id);
          const isOnline = device.is_online;
          return (
            <div key={device.id} style={{
              background: "rgba(10,15,25,0.9)",
              border: `1px solid ${isOnline ? "#0a2a1a" : "#1a0a0a"}`,
              borderTop: `2px solid ${isOnline ? "#39ff14" : "#ff3e3e"}`,
              borderRadius: "2px", padding: "20px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: "700", color: "#e0f0ff", marginBottom: "4px" }}>
                    🖥 {device.device_name || "Unknown Device"}
                  </div>
                  <div style={{ fontSize: "10px", color: "#3a5a7a" }}>ID: {device.device_id?.slice(0, 16)}...</div>
                </div>
                <span style={{
                  background: isOnline ? "rgba(57,255,20,0.1)" : "rgba(255,62,62,0.1)",
                  border: `1px solid ${isOnline ? "#39ff14" : "#ff3e3e"}`,
                  color: isOnline ? "#39ff14" : "#ff4444",
                  fontSize: "10px", padding: "3px 10px", borderRadius: "2px", fontWeight: "700",
                }}>
                  {isOnline ? "● ONLINE" : "○ OFFLINE"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "11px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#3a5a7a" }}>IP Address</span>
                  <span style={{ color: "#7aaabf" }}>{device.ip_address}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#3a5a7a" }}>OS</span>
                  <span style={{ color: "#7aaabf" }}>{device.os_info?.slice(0, 25)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#3a5a7a" }}>Last Seen</span>
                  <span style={{ color: "#7aaabf" }}>{new Date(device.last_seen).toLocaleTimeString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", paddingTop: "8px", borderTop: "1px solid #0a1a2a" }}>
                  <span style={{ color: "#3a5a7a" }}>Active Threats</span>
                  <span style={{ color: activeCount > 0 ? "#ff4444" : "#39ff14", fontWeight: "700" }}>
                    {activeCount > 0 ? `⚠ ${activeCount}` : "✓ Clean"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
