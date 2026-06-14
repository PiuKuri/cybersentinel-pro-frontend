import React, { useState, useEffect } from "react";
import API_URL from "../../api";

export default function AuditLog({ token }) {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/audit`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setLogs).catch(() => {});
  }, [token]);

  return (
    <div>
      <div style={{ fontSize: "11px", color: "#3a5a7a", letterSpacing: "0.15em", marginBottom: "16px" }}>
        AUDIT LOG — Admin Actions
      </div>
      <div style={{ background: "rgba(10,15,25,0.9)", border: "1px solid #0a1a2a", borderRadius: "2px" }}>
        {logs.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#3a5a7a", fontSize: "12px" }}>No audit logs yet</div>
        ) : (
          logs.map(log => (
            <div key={log.id} style={{ padding: "12px 16px", borderBottom: "1px solid #080c14", fontFamily: "monospace" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ color: "#00e5ff", fontSize: "12px", fontWeight: "700" }}>{log.action}</span>
                  <span style={{ color: "#5a7a8a", fontSize: "11px", marginLeft: "12px" }}>by {log.performed_by}</span>
                </div>
                <span style={{ color: "#2a4a6a", fontSize: "10px" }}>{new Date(log.timestamp).toLocaleString()}</span>
              </div>
              {log.details && <div style={{ color: "#3a5a7a", fontSize: "11px", marginTop: "4px" }}>{log.details}</div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
