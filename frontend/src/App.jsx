import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import AdminPanel from "./pages/AdminPanel";
import Navbar from "./components/Navbar";

const App = () => {
  const [user, setUser] = useState(null);

  return (
    <>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={user ? <UserDashboard user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/admin"
          element={user && user.role === "admin" ? <AdminPanel /> : <Navigate to="/login" />}
        />
      </Routes>
    </>
  );
};

export default App;
