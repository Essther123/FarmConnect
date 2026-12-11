import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(username, password);
      navigate(user.role === "farmer" ? "/farmer" : "/");
    } catch {
      setError("Invalid username or password. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="agro-form-card row g-0">
            <div
              className="col-md-5 d-none d-md-flex flex-column justify-content-between p-4 text-white"
              style={{
                background:
                  'linear-gradient(160deg, rgba(2,24,12,0.88), rgba(6,78,59,0.78)), url("https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80") center/cover',
              }}
            >
              <div className="d-flex align-items-center gap-2">
                <img src="/logo.svg" alt="AgroConnect" width="32" height="32" />
                <span className="fw-bold fs-5">AgroConnect</span>
              </div>
              <div>
                <h4 className="fw-bold">Welcome Back</h4>
                <p className="small opacity-75 mb-0">
                  Sign in to list farm produce, manage orders, pay via M-Pesa, or compare prices with AI.
                </p>
              </div>
            </div>

            <div className="col-md-7 p-4 p-md-5">
              <h3 className="fw-bold mb-1" style={{ color: "#032212" }}>Account Login</h3>
              <p className="text-muted small mb-4">Enter your AgroConnect username and password</p>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Username</label>
                  <input
                    type="text"
                    className="form-control agro-input"
                    placeholder="e.g. esther_farm"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold small">Password</label>
                  <input
                    type="password"
                    className="form-control agro-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-agro-primary w-100 py-2" disabled={loading}>
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </form>
              <p className="text-muted small mt-4 mb-0 text-center">
                New to AgroConnect?{" "}
                <Link to="/signup" className="fw-bold" style={{ color: "#b45309" }}>
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
