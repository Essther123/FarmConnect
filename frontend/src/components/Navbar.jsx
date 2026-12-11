import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const itemCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark agro-navbar sticky-top shadow py-2">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2 text-white" to="/">
          <img src="/logo.svg" alt="AgroConnect Logo" width="34" height="34" />
          <span style={{ letterSpacing: "0.03em" }}>AgroConnect</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto gap-1 ms-lg-3">
            <li className="nav-item">
              <Link className="nav-link" to="/">Marketplace</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/ai-assistant">AI Compare &amp; Needs</Link>
            </li>
            {user?.role === "farmer" && (
              <li className="nav-item">
                <Link className="nav-link" to="/farmer">Farmer Dashboard</Link>
              </li>
            )}
            {user && (
              <li className="nav-item">
                <Link className="nav-link" to="/orders">Track Orders</Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {user && (
              <Link className="btn btn-agro-amber btn-sm px-3 rounded-pill" to="/cart">
                Cart ({itemCount})
              </Link>
            )}
            {user ? (
              <div className="d-flex align-items-center gap-2 ms-2">
                {user.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.username}
                    className="seller-avatar"
                    style={{ width: 34, height: 34, borderColor: "#d97706" }}
                  />
                ) : (
                  <span
                    className="seller-avatar-fallback"
                    style={{ width: 34, height: 34, background: "#d97706", color: "#032212" }}
                  >
                    {user.username?.[0]?.toUpperCase()}
                  </span>
                )}
                <span className="text-white fw-semibold small">
                  {user.username} <span className="badge bg-dark border border-warning text-warning ms-1">{user.role}</span>
                </span>
                <button
                  className="btn btn-outline-light btn-sm rounded-pill px-3"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm rounded-pill px-3" to="/login">
                  Login
                </Link>
                <Link className="btn btn-agro-amber btn-sm rounded-pill px-3" to="/signup">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
