import React, { useState } from "react";
import API_URL from "../../api";

const input = {
  width: "100%", background: "#040608", border: "1px solid #0a1a2a",
  borderRadius: "2px", padding: "12px 14px", color: "#c0d0e0",
  fontFamily: "monospace", fontSize: "13px", outline: "none", marginBottom: "14px",
};

export default function AdminLogin({ onLogin, onSwitchToRegister }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleLogin = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res  = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_user",  JSON.stringify(data.admin));
      onLogin(data.admin, data.token);
    } catch { setError("Cannot connect to backend."); }
    finally  { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#050810",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "monospace",
    }}>
      <div style={{
        width: "100%", maxWidth: "420px",
        background: "rgba(10,15,25,0.95)",
        border: "1px solid #0a1a2a", borderTop: "2px solid #ff3e3e",
        borderRadius: "2px", padding: "40px",
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "30px", marginBottom: "8px" }}>🛡</div>
          <div style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "0.15em", color: "#e0f0ff" }}>
            CYBER<span style={{ color: "#ff3e3e" }}>SENTINEL</span>
          </div>
          <div style={{ fontSize: "10px", color: "#ff3e3e", letterSpacing: "0.2em", marginTop: "4px" }}>
            ⚡ ADMIN CONTROL CENTER
          </div>
        </div>

        {error && <div style={{ background: "rgba(255,30,30,0.1)", border: "1px solid #ff1e1e", color: "#ff4444", padding: "10px 14px", borderRadius: "2px", fontSize: "12px", marginBottom: "16px" }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>ADMIN EMAIL</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" required style={input} />
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>PASSWORD</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ ...input, marginBottom: "20px" }} />
          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "13px",
            background: loading ? "rgba(255,62,62,0.05)" : "rgba(255,62,62,0.15)",
            border: "1px solid #ff3e3e", color: loading ? "#3a5a7a" : "#ff4444",
            fontFamily: "monospace", fontSize: "13px", fontWeight: "700",
            letterSpacing: "0.15em", cursor: loading ? "not-allowed" : "pointer", borderRadius: "2px",
          }}>
            {loading ? "AUTHENTICATING..." : "⚡ ACCESS ADMIN PANEL →"}
          </button>
        </form>
        <div style={{ textAlign: "center", marginTop: "24px", fontSize: "12px", color: "#3a5a7a" }}>
          New admin?{" "}
          <span onClick={onSwitchToRegister} style={{ color: "#ff4444", cursor: "pointer", textDecoration: "underline" }}>Register here</span>
        </div>
      </div>
    </div>
  );
}
