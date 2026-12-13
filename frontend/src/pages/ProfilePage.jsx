import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

function detectCarrier(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  const local = d.startsWith("254") ? "0" + d.slice(3) : d.startsWith("7") || d.startsWith("1") ? "0" + d : d;
  if (/^0(73|78|10|75[0-6])/.test(local)) return "Airtel Kenya";
  if (/^0(70|71|72|74|79|11|75[7-9]|76[89])/.test(local)) return "Safaricom";
  return "";
}

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone_number: user?.phone_number || "",
    location: user?.location || "",
    farm_name: user?.farm_name || "",
    bio: user?.bio || "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(user?.profile_picture || "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone_number: user.phone_number || "",
        location: user.location || "",
        farm_name: user.farm_name || "",
        bio: user.bio || "",
      });
      setPreview(user.profile_picture || "");
    }
  }, [user]);

  const carrier = detectCarrier(form.phone_number);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (profilePic) fd.append("profile_picture", profilePic);
      const updated = await updateProfile(fd);
      setPreview(updated.profile_picture || "");
      setProfilePic(null);
      setMsg("Profile updated successfully!");
    } catch {
      setErr("Failed to update profile. Please log out and log in again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Permanently delete your FarmConnect account? This cannot be undone.")) return;
    await api.delete("/auth/profile/");
    logout();
    navigate("/signup");
  };

  return (
    <div className="container py-5" style={{ maxWidth: 680 }}>
      <div className="agro-form-card">
        <div className="agro-form-header d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">My Profile ({user?.role})</h4>
          <span className="badge bg-dark">@{user?.username}</span>
        </div>
        <div className="p-4">
          {msg && <div className="alert alert-success py-2">{msg}</div>}
          {err && <div className="alert alert-danger py-2">{err}</div>}
          <form onSubmit={handleSubmit}>
            <div className="d-flex align-items-center gap-3 mb-4">
              {preview ? (
                <img src={preview} alt="Profile" className="seller-avatar-lg" />
              ) : (
                <div className="seller-avatar-fallback" style={{ width: 84, height: 84, fontSize: "2rem" }}>
                  {user?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <div className="flex-grow-1">
                <label className="form-label fw-semibold small mb-1">Upload Profile Picture</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control agro-input"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setProfilePic(file);
                      setPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold small">First Name</label>
                <input type="text" className="form-control agro-input" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold small">Last Name</label>
                <input type="text" className="form-control agro-input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold small">
                  Phone {carrier && <span className={`badge ms-1 ${carrier === "Safaricom" ? "bg-success" : "bg-danger"}`}>{carrier}</span>}
                </label>
                <input type="text" className="form-control agro-input" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold small">Location</label>
                <input type="text" className="form-control agro-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              {user?.role === "farmer" && (
                <div className="col-12">
                  <label className="form-label fw-semibold small">Farm / Business Name</label>
                  <input type="text" className="form-control agro-input" value={form.farm_name} onChange={(e) => setForm({ ...form, farm_name: e.target.value })} />
                </div>
              )}
              <div className="col-12">
                <label className="form-label fw-semibold small">Bio</label>
                <textarea className="form-control agro-input" rows="3" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-agro-primary flex-grow-1 py-2" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </button>
              <button type="button" className="btn btn-outline-danger py-2 px-3" onClick={handleDeleteAccount}>
                Delete Account
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
