import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getFriendlyError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import ProduceArt from "../components/ProduceArt";

export default function SignupPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "buyer", phone: "", location: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/signup/", form);
      if (typeof login === "function") {
        await login(form.username, form.password);
        navigate(form.role === "farmer" ? "/farmer" : "/");
      } else { navigate("/login"); }
    } catch (err) { setError(getFriendlyError(err)); }
    finally { setLoading(false); }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="row g-0 signup-shell mx-auto" style={{ maxWidth: 960 }}>
        <div className="col-lg-5 signup-hero p-4 p-md-5 d-flex flex-column justify-content-between">
          <div>
            <div className="d-flex align-items-center gap-2 mb-4">
              <ProduceArt name="leaf" size={28} />
              <span className="fs-4 fw-bold font-display">FarmConnect</span>
            </div>
            <h1 className="display-6 fw-bold font-display mb-3">Harvest to Table, Without Middlemen.</h1>
            <p className="text-light opacity-75 mb-4">Join Kenyan farmers and buyers trading fresh produce with instant M-Pesa &amp; Airtel Money escrow.</p>
            <div className="d-grid gap-3 small">
              <div className="d-flex align-items-center gap-2"><ProduceArt name="shield" size={20} /><span>95% payout goes directly to farmers</span></div>
              <div className="d-flex align-items-center gap-2"><ProduceArt name="phone" size={20} /><span>Instant M-Pesa STK &amp; Airtel Money</span></div>
              <div className="d-flex align-items-center gap-2"><ProduceArt name="avocado" size={20} /><span>AI-powered market price comparisons</span></div>
            </div>
          </div>
          <div className="d-flex gap-3 mt-4 pt-3 border-top border-light border-opacity-10 opacity-75">
            <ProduceArt name="sukuma" size={26} /><ProduceArt name="ndizi" size={26} /><ProduceArt name="embe" size={26} /><ProduceArt name="maize" size={26} /><ProduceArt name="tomato" size={26} /><ProduceArt name="beans" size={26} />
          </div>
        </div>
        <div className="col-lg-7 p-4 p-md-5 signup-form-panel">
          <h2 className="fw-bold font-display mb-1">Create your account</h2>
          <p className="signup-sub small mb-4">Choose how you want to use FarmConnect today.</p>
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div className="row g-2">
              {[["buyer","basket","Buyer","Order fresh produce"],["farmer","maize","Farmer","Sell your harvest"]].map(([r, ic, title, sub]) => (
                <div className="col-6" key={r}>
                  <div className={`role-card d-flex align-items-center gap-2 ${form.role === r ? "active" : ""}`} onClick={() => setForm({ ...form, role: r })}>
                    <ProduceArt name={ic} size={26} />
                    <div><div className="fw-semibold small">{title}</div><div className="signup-sub" style={{ fontSize: "0.75rem" }}>{sub}</div></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="row g-2">
              <div className="col-sm-6"><input className="form-control" placeholder="Username" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
              <div className="col-sm-6"><input type="email" className="form-control" placeholder="Email address" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="row g-2">
              <div className="col-sm-6"><input className="form-control" placeholder="Phone (07xx / 01xx)" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="col-sm-6"><input className="form-control" placeholder="Location (e.g. Machakos)" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            </div>
            <input type="password" className="form-control" placeholder="Create a strong password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button className="btn signup-btn py-2 mt-1" disabled={loading}>{loading ? "Creating account..." : "Start with FarmConnect"}</button>
          </form>
          <p className="small signup-sub text-center mt-3 mb-0">Already have an account? <Link to="/login" className="fw-semibold text-warning text-decoration-none">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
