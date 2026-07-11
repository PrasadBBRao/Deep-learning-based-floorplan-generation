import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/Navbar.css";

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();

  const logout = () => {
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <h1>Floorplan Generator</h1>
        <div className="navbar-actions">
        {!user ? (
          <>
            <Link to="/login">Login as User</Link>
            <Link to="/login?admin=true">Login as Admin</Link>
          </>
        ) : (
          <>
            {user.role === "admin" ? (
              <Link to="/admin">Admin Panel</Link>
            ) : (
              <Link to="/dashboard">Dashboard</Link>
            )}
            <button onClick={logout}>Logout</button>
          </>
        )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
