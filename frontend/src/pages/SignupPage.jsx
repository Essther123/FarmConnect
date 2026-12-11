import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "buyer",
    phone_number: "",
    location: "",
    farm_name: "",
    bio: "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (profilePic) fd.append("profile_picture", profilePic);
      const user = await signup(fd);
      navigate(user.role === "farmer" ? "/farmer" : "/");
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="agro-form-card row g-0">
            <div
              className="col-md-5 d-none d-md-flex flex-column justify-content-between p-4 text-white"
              style={{
                background:
                  'linear-gradient(160deg, rgba(2,24,12,0.88), rgba(180,83,9,0.72)), url("https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80") center/cover',
              }}
            >
              <div className="d-flex align-items-center gap-2">
                <img src="/logo.svg" alt="AgroConnect" width="32" height="32" />
                <span className="fw-bold fs-5">AgroConnect</span>
              </div>
              <div>
                <h4 className="fw-bold">Join the Marketplace</h4>
                <p className="small opacity-75 mb-0">
                  Register as a Farmer/Vendor to sell produce with photos, or as a Buyer to shop with M-Pesa and AI.
                </p>
              </div>
            </div>

            <div className="col-md-7 p-4 p-md-5">
              <h3 className="fw-bold mb-1" style={{ color: "#032212" }}>Create Your Account</h3>
              <p className="text-muted small mb-4">Choose your role and complete your profile</p>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Account Type</label>
                    <select
                      className="form-select agro-input"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                      <option value="buyer">Buyer</option>
                      <option value="farmer">Farmer / Seller / Vendor</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Username</label>
                    <input
                      type="text"
                      className="form-control agro-input"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Email</label>
                    <input
                      type="email"
                      className="form-control agro-input"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Phone (M-Pesa: 2547XXXXXXXX)</label>
                    <input
                      type="text"
                      className="form-control agro-input"
                      value={form.phone_number}
                      onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Location (County / Town)</label>
                    <input
                      type="text"
                      className="form-control agro-input"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Password</label>
                    <input
                      type="password"
                      className="form-control agro-input"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                  {form.role === "farmer" && (
                    <>
                      <div className="col-12">
                        <label className="form-label fw-semibold small">Farm / Business Name</label>
                        <input
                          type="text"
                          className="form-control agro-input"
                          placeholder="e.g. Machakos Fresh Farms"
                          value={form.farm_name}
                          onChange={(e) => setForm({ ...form, farm_name: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold small">Profile Picture</label>
                        <input
                          type="file"
                          accept="image/*"
                          className="form-control agro-input"
                          onChange={(e) => setProfilePic(e.target.files[0])}
                        />
                      </div>
                    </>
                  )}
                </div>
                <button type="submit" className="btn btn-agro-primary w-100 py-2 mt-4" disabled={loading}>
                  {loading ? "Creating Account..." : "Sign Up"}
                </button>
              </form>
              <p className="text-muted small mt-3 mb-0 text-center">
                Already have an account?{" "}
                <Link to="/login" className="fw-bold" style={{ color: "#b45309" }}>
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
