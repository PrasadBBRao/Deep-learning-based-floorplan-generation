import React, { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getToken } from "../utils/api";
import "../css/Login.css";

const Login = ({ setUser }) => {
  const [form, setForm] = useState({ username: "", password: "" });
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = useMemo(() => new URLSearchParams(location.search).get("admin") === "true", [location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await getToken(form.username, form.password);
      localStorage.setItem("token", data.access_token);
      const user = data.user;
      setUser({ id: user.id, username: user.username, role: user.username === "admin" ? "admin" : "user" });
      navigate(user.username === "admin" ? "/admin" : "/dashboard");
    } catch {
      alert("Login failed");
    }
  };

  return (
    <div className="login-container container">
      <div className="login-card surface card">
        <div className="card-header">
          <h2>{isAdmin ? "Admin Login" : "Login"}</h2>
          <span className="badge">Secure</span>
        </div>
        <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
          <button>Login</button>
          {!isAdmin && (
            <div className="muted" style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span>New user?</span>
              <a href="/register" style={{ color: "var(--color-primary)" }}>Sign up</a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
