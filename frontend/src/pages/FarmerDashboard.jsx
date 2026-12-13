import React, { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function FarmerDashboard() {
  const { user, updateProfile } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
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
  const [editingId, setEditingId] = useState(null);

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

  const loadOrders = async () => {
    try {
      const { data } = await api.get("/orders/");
      setOrders(data);
    } catch {}
  };

  const handleOrderStatus = async (orderId, newStatus) => {
    await api.patch(`/orders/${orderId}/status/`, { status: newStatus });
    loadOrders();
  };

  useEffect(() => {
    loadMyProducts();
    loadOrders();
    const timer = setInterval(loadOrders, 15000);
    return () => clearInterval(timer);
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

      if (editingId) {
        await api.patch(`/products/${editingId}/`, formData);
        setStatusMsg("Product updated successfully!");
        setEditingId(null);
      } else {
        await api.post("/products/", formData);
        setStatusMsg("Product listed successfully!");
      }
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
      setErrorMsg(err.userMessage || "Could not save product. Please try again.");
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
              <h5 className="fw-bold mb-3">{editingId ? `Edit Product #${editingId}` : "List a New Product"}</h5>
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
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-success flex-grow-1 fw-semibold">
                    {editingId ? "Update Product" : "Publish Product"}
                  </button>
                  {editingId && (
                    <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditingId(null); setForm({ name: "", category: "vegetables", description: "", price: "", unit: "kg", stock_quantity: 10, location: user?.location || "" }); }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right column: Listed Products */}
        <div className="col-lg-7">
          {orders.filter((o) => ["paid", "pending_payment"].includes(o.status)).length > 0 && (
            <div className="alert alert-warning border-warning shadow-sm rounded-4 mb-3">
              <strong>
                {orders.filter((o) => ["paid", "pending_payment"].includes(o.status)).length} incoming order(s) need attention!
              </strong>
            </div>
          )}
          <h5 className="fw-bold mb-3">Incoming Orders ({orders.length})</h5>
          <div className="list-group shadow-sm rounded-4 overflow-hidden mb-4">
            {orders.map((o) => (
              <div className="list-group-item p-3" key={o.id}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <strong>Order #{o.id}</strong>
                  <span className={`badge ${o.status === "paid" ? "bg-success" : o.status === "delivered" ? "bg-secondary" : "bg-warning text-dark"}`}>
                    {o.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <div className="small mb-1">
                  <strong>Buyer:</strong>{" "}
                  <span className="buyer-hover-wrap"><button type="button" className="btn btn-link btn-sm p-0 fw-semibold text-decoration-underline" onClick={() => setSelectedBuyer(o.buyer_detail || { username: o.buyer_name, phone_number: o.phone_number, location: o.delivery_address })}>
                    @{o.buyer_name} (Profile)
                  </button><div className="buyer-hover-card">
  <div className="d-flex align-items-center gap-2 mb-1">
    {o.buyer_detail?.profile_picture && <img src={o.buyer_detail.profile_picture} alt="" style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }} />}
    <div><div className="fw-bold text-warning">@{o.buyer_detail?.username || o.buyer_username || "Buyer"}</div><div className="opacity-75">Verified Buyer</div></div>
  </div>
  <div>Tel: {o.buyer_detail?.phone || o.buyer_phone || "N/A"}</div>
  <div>Location: {o.buyer_detail?.location || o.delivery_address || "Kenya"}</div>
  <div className="mt-1 text-info" style={{ fontSize: "0.72rem" }}>Click to open full profile</div>
</div></span>
                </div>
                <div className="small text-muted mb-1">
                  Tel: {o.phone_number} &bull; To: {o.delivery_address} &bull; Total: KES {Number(o.total_amount).toLocaleString()} &bull; Payout: <strong>KES {Number(o.farmer_payout ?? o.total_amount * 0.95).toLocaleString()}</strong> &bull; Fee (5%): KES {Number(o.platform_fee ?? o.total_amount * 0.05).toLocaleString()}
                </div>
                <div className="small mb-2">
                  {(o.items || []).map((i) => `${i.product_name} x ${i.quantity}`).join(", ")}
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  {["processing", "shipped", "delivered"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={o.status === st}
                      className="btn btn-outline-success btn-sm py-0 px-2"
                      onClick={() => handleOrderStatus(o.id, st)}
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="list-group-item text-muted p-3 text-center">No incoming orders yet.</div>
            )}
          </div>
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
                <div className="d-flex gap-2">
                  <button className="btn btn-outline-primary btn-sm" onClick={() => { setEditingId(p.id); setForm({ name: p.name, category: p.category, description: p.description || "", price: p.price, unit: p.unit, stock_quantity: p.stock_quantity, location: p.location || "" }); window.scrollTo({ top: 300, behavior: "smooth" }); }}>
                    Edit
                  </button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(p.id)}>
                    Delete
                  </button>
                </div>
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
      {selectedBuyer && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header agro-navbar text-white border-0">
                <h5 className="modal-title fw-bold">Buyer Profile</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedBuyer(null)} />
              </div>
              <div className="modal-body p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  {selectedBuyer.profile_picture ? (
                    <img src={selectedBuyer.profile_picture} alt={selectedBuyer.username} className="seller-avatar-lg" />
                  ) : (
                    <div className="seller-avatar-fallback" style={{ width: 76, height: 76, fontSize: "1.8rem" }}>
                      {selectedBuyer.username?.[0]?.toUpperCase() || "B"}
                    </div>
                  )}
                  <div>
                    <h5 className="fw-bold mb-0">
                      {[selectedBuyer.first_name, selectedBuyer.last_name].filter(Boolean).join(" ") || selectedBuyer.username}
                    </h5>
                    <div className="text-muted small">@{selectedBuyer.username}</div>
                  </div>
                </div>
                <div className="bg-light rounded-3 p-3 small">
                  <div className="mb-1"><strong>Phone:</strong> {selectedBuyer.phone_number || "Not provided"}</div>
                  <div className="mb-1"><strong>Location:</strong> {selectedBuyer.location || "Not provided"}</div>
                  <div className="mb-1"><strong>Email:</strong> {selectedBuyer.email || "Not provided"}</div>
                  <div><strong>Bio:</strong> {selectedBuyer.bio || "FarmConnect buyer."}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
