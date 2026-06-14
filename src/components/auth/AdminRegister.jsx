import React, { useState } from "react";
import API_URL from "../../api";

const input = {
  width: "100%", background: "#040608", border: "1px solid #0a1a2a",
  borderRadius: "2px", padding: "12px 14px", color: "#c0d0e0",
  fontFamily: "monospace", fontSize: "13px", outline: "none", marginBottom: "14px",
};

export default function AdminRegister({ onSwitchToLogin }) {
  const [form,    setForm]    = useState({ username: "", email: "", password: "", secret: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res  = await fetch(`${API_URL}/api/admin/register`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, admin_secret: form.secret }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSuccess("Admin account created! You can now login.");
      setTimeout(() => onSwitchToLogin(), 2000);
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
            ADMIN REGISTRATION
          </div>
        </div>

        {error   && <div style={{ background: "rgba(255,30,30,0.1)", border: "1px solid #ff1e1e", color: "#ff4444", padding: "10px 14px", borderRadius: "2px", fontSize: "12px", marginBottom: "16px" }}>{error}</div>}
        {success && <div style={{ background: "rgba(57,255,20,0.08)", border: "1px solid #39ff14", color: "#39ff14", padding: "10px 14px", borderRadius: "2px", fontSize: "12px", marginBottom: "16px" }}>{success}</div>}

        <form onSubmit={handleRegister}>
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>USERNAME</label>
          <input name="username" value={form.username} onChange={handleChange} placeholder="admin username" required style={input} />
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>EMAIL</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="admin@example.com" required style={input} />
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>PASSWORD</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="strong password" required style={input} />
          <label style={{ fontSize: "10px", color: "#3a5a7a", letterSpacing: "0.15em" }}>ADMIN SECRET KEY</label>
          <input name="secret" type="password" value={form.secret} onChange={handleChange} placeholder="secret key from admin" required style={{ ...input, marginBottom: "20px" }} />
          <div style={{ fontSize: "11px", color: "#3a5a7a", marginBottom: "16px", lineHeight: "1.6" }}>
            The admin secret key is set in your backend environment as <span style={{ color: "#ff8c00" }}>ADMIN_SECRET</span>. Default: <span style={{ color: "#ff8c00" }}>admin123</span>
          </div>
          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "13px",
            background: "rgba(255,62,62,0.15)", border: "1px solid #ff3e3e",
            color: "#ff4444", fontFamily: "monospace", fontSize: "13px",
            fontWeight: "700", letterSpacing: "0.15em", cursor: "pointer", borderRadius: "2px",
          }}>
            {loading ? "CREATING..." : "CREATE ADMIN ACCOUNT →"}
          </button>
        </form>
        <div style={{ textAlign: "center", marginTop: "24px", fontSize: "12px", color: "#3a5a7a" }}>
          Already have an account?{" "}
          <span onClick={onSwitchToLogin} style={{ color: "#ff4444", cursor: "pointer", textDecoration: "underline" }}>Login</span>
        </div>
      </div>
    </div>
  );
}
