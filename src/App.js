import React, { useState, useEffect } from "react";
import AdminLogin    from "./components/auth/AdminLogin";
import AdminRegister from "./components/auth/AdminRegister";
import AdminDashboard from "./components/admin/AdminDashboard";

export default function App() {
  const [page,  setPage]  = useState("login");
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("admin_token");
    const savedAdmin = localStorage.getItem("admin_user");
    if (savedToken && savedAdmin) {
      setToken(savedToken);
      setAdmin(JSON.parse(savedAdmin));
      setPage("dashboard");
    }
  }, []);

  const handleLogin = (adminData, adminToken) => {
    setAdmin(adminData);
    setToken(adminToken);
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setAdmin(null);
    setToken(null);
    setPage("login");
  };

  if (page === "register") return <AdminRegister onSwitchToLogin={() => setPage("login")} />;
  if (page === "login")    return <AdminLogin onLogin={handleLogin} onSwitchToRegister={() => setPage("register")} />;
  if (page === "dashboard") return <AdminDashboard admin={admin} token={token} onLogout={handleLogout} />;
  return null;
}
