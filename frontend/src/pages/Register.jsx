import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../utils/api";
import "../css/Register.css";

const Register = () => {
  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Simple validations
    const strong = /^(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!strong.test(form.password)) {
      alert("Password must be at least 8 characters and include a special symbol.");
      return;
    }
    if (form.password !== form.confirm) {
      alert("Passwords do not match.");
      return;
    }
    try {
      await register(form);
      alert("Registered successfully!");
      navigate("/login");
    } catch {
      alert("Username already exists");
    }
  };

  return (
    <div className="register-container container">
      <div className="register-card surface card">
        <div className="card-header">
          <h2>Register</h2>
          <span className="badge">Free</span>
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
        <input
          type="password"
          placeholder="Confirm Password"
          value={form.confirm}
          onChange={(e) => setForm({ ...form, confirm: e.target.value })}
        />
        <button>Register</button>
        <div className="muted" style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span>Already have an account?</span>
          <a href="/login" style={{ color: "var(--color-primary)" }}>Login</a>
        </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
