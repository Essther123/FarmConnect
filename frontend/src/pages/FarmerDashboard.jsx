import React, { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function FarmerDashboard() {
  const { user, updateProfile } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    category: "vegetables",
    description: "",
    price: "",
    unit: "kg",
    stock_quantity: 10,
    location: user?.location || "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Seller Profile state
  const [profileForm, setProfileForm] = useState({
    farm_name: user?.farm_name || "",
    location: user?.location || "",
    phone_number: user?.phone_number || "",
    bio: user?.bio || "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [profilePreview, setProfilePreview] = useState(user?.profile_picture || "");
  const [profileMsg, setProfileMsg] = useState("");

  const loadMyProducts = async () => {
    const { data } = await api.get("/products/", { params: { mine: "true" } });
    setProducts(data);
  };

  useEffect(() => {
    loadMyProducts();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    const fd = new FormData();
    Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
    if (profilePic) {
      fd.append("profile_picture", profilePic);
    }
    const updated = await updateProfile(fd);
    setProfilePreview(updated.profile_picture || "");
    setProfilePic(null);
    setProfileMsg("Seller profile updated!");
    loadMyProducts();
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await api.post("/products/", formData);
      setStatusMsg("Product listed successfully!");
      setForm({
        name: "",
        category: "vegetables",
        description: "",
        price: "",
        unit: "kg",
        stock_quantity: 10,
        location: user?.location || "",
      });
      setImageFile(null);
      loadMyProducts();
    } catch (err) {
      setErrorMsg(err.response?.data ? JSON.stringify(err.response.data) : "Failed to publish product.");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}/`);
    loadMyProducts();
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Farmer / Seller Dashboard</h2>
      <div className="row g-4">
        {/* Left column: Seller Profile + New Product */}
        <div className="col-lg-5 d-flex flex-column gap-4">
          <div className="agro-form-card">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">My Seller Profile &amp; Photo</h5>
              {profileMsg && <div className="alert alert-success py-2">{profileMsg}</div>}
              <form onSubmit={handleProfileSave}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  {profilePreview ? (
                    <img src={profilePreview} alt="Profile" className="seller-avatar-lg" />
                  ) : (
                    <div
                      className="seller-avatar-fallback"
                      style={{ width: 84, height: 84, fontSize: "1.8rem" }}
                    >
                      {user?.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-grow-1">
                    <label className="form-label small fw-semibold mb-1">Upload Profile Picture</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control form-control-sm"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setProfilePic(file);
                          setProfilePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <label className="form-label small">Farm / Business Name</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Green Valley Farm"
                    value={profileForm.farm_name}
                    onChange={(e) => setProfileForm({ ...profileForm, farm_name: e.target.value })}
                  />
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label small">Location</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small">Phone (M-Pesa)</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.phone_number}
                      onChange={(e) => setProfileForm({ ...profileForm, phone_number: e.target.value })}
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label small">Seller Bio</label>
                  <textarea
                    className="form-control form-control-sm"
                    rows="2"
                    placeholder="Tell buyers about your farm, quality, or delivery options..."
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-outline-success btn-sm w-100 fw-semibold">
                  Save Seller Profile
                </button>
              </form>
            </div>
          </div>

          <div className="agro-form-card">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">List a New Product</h5>
              {statusMsg && <div className="alert alert-success py-2">{statusMsg}</div>}
              {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}
              <form onSubmit={handleProductSubmit}>
                <div className="mb-2">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="vegetables">Vegetables</option>
                    <option value="fruits">Fruits</option>
                    <option value="grains">Grains &amp; Cereals</option>
                    <option value="dairy">Dairy &amp; Eggs</option>
                    <option value="poultry">Poultry &amp; Livestock</option>
                    <option value="inputs">Farm Inputs &amp; Seeds</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label">Price (KES)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Unit</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label">Stock Quantity</label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.stock_quantity}
                      onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Upload Product Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => setImageFile(e.target.files[0])}
                  />
                </div>
                <button type="submit" className="btn btn-success w-100 fw-semibold">
                  Publish Product
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right column: Listed Products */}
        <div className="col-lg-7">
          <h5 className="fw-bold mb-3">My Listed Products ({products.length})</h5>
          <div className="list-group shadow-sm rounded-4 overflow-hidden">
            {products.map((p) => (
              <div className="list-group-item d-flex justify-content-between align-items-center p-3" key={p.id}>
                <div className="d-flex align-items-center gap-3">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10 }}
                    />
                  ) : (
                    <div
                      className="bg-light border d-flex align-items-center justify-content-center text-muted small"
                      style={{ width: 64, height: 64, borderRadius: 10 }}
                    >
                      No Img
                    </div>
                  )}
                  <div>
                    <div className="fw-bold"><span className="badge bg-dark me-2">ID #{p.id}</span>{p.name}</div>
                    <div className="small text-muted">
                      KES {Number(p.price).toLocaleString()} / {p.unit} • Stock: {p.stock_quantity}
                    </div>
                    <div className="small text-success">{p.location || "Kenya"}</div>
                  </div>
                </div>
                <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(p.id)}>
                  Delete
                </button>
              </div>
            ))}
            {products.length === 0 && (
              <div className="list-group-item text-muted p-4 text-center">
                You have no listings yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
