import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import SellerModal from "../components/SellerModal";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const CATEGORIES = [
  { key: "", label: "All" },
  { key: "vegetables", label: "Vegetables" },
  { key: "fruits", label: "Fruits" },
  { key: "grains", label: "Grains & Cereals" },
  { key: "dairy", label: "Dairy & Eggs" },
  { key: "poultry", label: "Poultry" },
  { key: "inputs", label: "Farm Inputs" },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [selectedSellerProduct, setSelectedSellerProduct] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [showMarketForFarmer, setShowMarketForFarmer] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const loadProducts = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await api.get("/products/", { params });
      setProducts(data);
    } catch {
      setFeedback({ type: "danger", text: "Failed to load products from backend." });
    }
  };

  useEffect(() => {
    if (user) loadProducts();
    else setProducts([]);
  }, [category, user]);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: "", text: "" }), 3500);
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await addToCart(productId, 1);
      showToast("success", "Added to cart! Click Cart or Order Now to complete your order.");
    } catch (err) {
      const msg = err.response?.data?.detail || "Could not add item to cart. Please try again.";
      showToast("danger", msg);
    }
  };

  const handleOrderNow = async (productId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await addToCart(productId, 1);
      navigate("/cart");
    } catch (err) {
      const msg = err.response?.data?.detail || "Could not start order.";
      showToast("danger", msg);
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 5)
    );
  };

  if (!user) {
    return (
      <div className="container py-5">
        <div className="agro-hero p-4 p-md-5 mb-4 text-center">
          <span className="badge bg-warning text-dark fw-semibold mb-3 px-3 py-2 rounded-pill">Direct Farm-to-Buyer Marketplace</span>
          <h1 className="display-6 fw-bold mb-3">Fresh Kenyan Produce &amp; Farm Inputs</h1>
          <p className="opacity-75 mb-4 mx-auto" style={{ maxWidth: 600 }}>Log in or create a free Buyer or Farmer account to browse verified produce listings, compare prices with AI, and pay via M-Pesa or Pesapal.</p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/login" className="btn btn-warning fw-semibold px-4 rounded-pill">Login</Link>
            <Link to="/signup" className="btn btn-outline-light fw-semibold px-4 rounded-pill">Create Account</Link>
          </div>
        </div>
      </div>
    );
  }
  if (user?.role === "farmer" && !showMarketForFarmer) {
    return (
      <div className="container py-4">
        <div className="agro-hero p-4 p-md-5 mb-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge bg-warning text-dark fw-semibold mb-2 px-3 py-2 rounded-pill">
                Farmer / Seller Portal
              </span>
              <h1 className="display-6 fw-bold mb-2">
                Welcome back, {user.farm_name || user.username} ? Keep 95% of Every Harvest
              </h1>
              <p className="opacity-75 mb-4">
                Sell directly to Kenyan buyers without middlemen. Manage your listings, receive instant Gmail &amp; bell alerts, inspect buyer profiles on orders, and get paid via M-Pesa &amp; Pesapal.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/farmer" className="btn btn-warning fw-semibold px-4">
                  Open Farmer Dashboard
                </Link>
                <Link to="/profile" className="btn btn-outline-light fw-semibold px-4">
                  Edit Seller Profile
                </Link>
                <button type="button" className="btn btn-outline-warning fw-semibold px-4" onClick={() => setShowMarketForFarmer(true)}>
                  Browse Market Prices
                </button>
              </div>
            </div>
          </div>
        </div>

        <h4 className="fw-bold mb-3" style={{ color: "#032212" }}>Why Farmers Choose FarmConnect</h4>
        <div className="row g-3 mb-4">
          <div className="col-md-6 col-lg-3">
            <div className="agro-form-card p-3 h-100">
              <h6 className="fw-bold text-success">95% Direct Payout</h6>
              <p className="small text-muted mb-0">Only a transparent 5% platform fee?far lower than traditional 15?30% broker cuts.</p>
            </div>
          </div>
          <div className="col-md-6 col-lg-3">
            <div className="agro-form-card p-3 h-100">
              <h6 className="fw-bold text-success">M-Pesa &amp; Pesapal Ready</h6>
              <p className="small text-muted mb-0">Buyers pay securely with Safaricom M-Pesa or Airtel Money/Pesapal with escrow protection.</p>
            </div>
          </div>
          <div className="col-md-6 col-lg-3">
            <div className="agro-form-card p-3 h-100">
              <h6 className="fw-bold text-success">Instant Order Alerts</h6>
              <p className="small text-muted mb-0">Get real-time Gmail emails, navbar bell badges, and browser pop-ups the moment an order arrives.</p>
            </div>
          </div>
          <div className="col-md-6 col-lg-3">
            <div className="agro-form-card p-3 h-100">
              <h6 className="fw-bold text-success">Verified Buyer Profiles</h6>
              <p className="small text-muted mb-0">Check buyer location, phone, and profile details on every order before dispatching your produce.</p>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0" style={{ color: "#032212" }}>
            My Active Listings ({products.filter((p) => p.farmer === user.id).length})
          </h4>
          <Link to="/farmer" className="btn btn-agro-primary btn-sm px-3">
            + Add / Edit Products
          </Link>
        </div>
        <div className="row g-3 mb-4">
          {products.filter((p) => p.farmer === user.id).map((p) => (
            <div className="col-md-6 col-lg-4" key={p.id}>
              <div className="agro-form-card p-3 h-100 d-flex align-items-center gap-3">
                {p.image ? (
                  <img src={p.image} alt={p.name} style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10 }} />
                ) : (
                  <div className="bg-light border d-flex align-items-center justify-content-center text-muted small" style={{ width: 64, height: 64, borderRadius: 10 }}>
                    No Img
                  </div>
                )}
                <div className="flex-grow-1 overflow-hidden">
                  <div className="fw-bold text-truncate">{p.name}</div>
                  <div className="small text-success fw-semibold">KES {Number(p.price).toLocaleString()} / {p.unit}</div>
                  <div className="small text-muted">Stock: {p.stock_quantity} &bull; {p.location || "Kenya"}</div>
                </div>
              </div>
            </div>
          ))}
          {products.filter((p) => p.farmer === user.id).length === 0 && (
            <div className="col-12">
              <div className="alert alert-light border text-muted mb-0">
                You haven&apos;t listed any produce yet. Click <strong>+ Add / Edit Products</strong> to publish your first item.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* 3D Interactive Hero Section */}
      <div className="agro-hero p-4 p-md-5 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge bg-warning text-dark fw-semibold mb-2 px-3 py-2 rounded-pill">
              Direct Farm-to-Buyer Marketplace
            </span>
            <h1 className="display-6 fw-bold mb-2">
              Fresh Produce &amp; Farm Inputs, Powered by M-Pesa &amp; AI
            </h1>
            <p className="opacity-75 mb-4">
              Browse verified farmers, inspect seller profiles, compare listings with AI, and pay
              instantly via M-PESA or Airtel Money.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/ai-assistant" className="btn btn-warning fw-semibold px-4">
                Ask AI Needs Assistant
              </Link>
              {user?.role === "farmer" ? (
                <Link to="/farmer" className="btn btn-outline-light fw-semibold px-4">
                  Manage My Listings &amp; Profile
                </Link>
              ) : (
                <Link to="/cart" className="btn btn-outline-light fw-semibold px-4">
                  Go to Cart &amp; Order
                </Link>
              )}
            </div>
          </div>
          <div className="col-lg-5">
            <div className="row g-3">
              <div className="col-6">
                <div className="floating-3d-tile p-3 text-center">
                  <div className="fs-4 fw-bold text-warning">{products.length}</div>
                  <div className="small opacity-75">Live Listings</div>
                </div>
              </div>
              <div className="col-6">
                <div className="floating-3d-tile p-3 text-center">
                  <div className="fs-4 fw-bold text-warning">E-Payment powered application</div>
                  <div className="small opacity-75">Airtel Money and M-Pesa payments</div>
                </div>
              </div>
              <div className="col-12">
                <div className="floating-3d-tile p-3 text-center">
                  <div className="fw-bold text-warning">Fresh foods from the farmer to you</div>
                  <div className="small opacity-75">Secure checkouts </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} shadow-sm py-2`}>{feedback.text}</div>
      )}

      {/* Search + Category Pills */}
      <div className="row g-2 align-items-center mb-3">
        <div className="col-md-9">
          <div className="input-group shadow-sm">
            <input
              type="text"
              className="form-control"
              placeholder="Search produce, farm inputs, or location (e.g. Machakos)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadProducts()}
            />
            <button className="btn btn-success px-4 fw-semibold" onClick={loadProducts}>
              Search
            </button>
          </div>
        </div>
        <div className="col-md-3 d-grid">
          {compareIds.length >= 2 ? (
            <button
              className="btn btn-primary fw-semibold shadow-sm"
              onClick={() => navigate("/ai-assistant", { state: { compareIds } })}
            >
              Compare {compareIds.length} with AI
            </button>
          ) : (
            <button className="btn btn-outline-secondary" disabled>
              Select 2+ to AI Compare
            </button>
          )}
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`btn btn-sm rounded-pill px-3 ${
              category === cat.key ? "btn-success fw-semibold" : "btn-outline-success"
            }`}
            onClick={() => setCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="row g-4">
        {products.map((product) => (
          <div className="col-md-6 col-lg-4" key={product.id}>
            <ProductCard
              product={product}
              onAddToCart={handleAddToCart}
              onOrderNow={handleOrderNow}
              onViewSeller={setSelectedSellerProduct}
              isSelected={compareIds.includes(product.id)}
              onToggleCompare={toggleCompare}
            />
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-12 text-center text-muted py-5 bg-white rounded-4 shadow-sm">
            No products found. Try clearing your filters or list a product from the Farmer Dashboard.
          </div>
        )}
      </div>

      <SellerModal
        product={selectedSellerProduct}
        onClose={() => setSelectedSellerProduct(null)}
        onOrderNow={handleOrderNow}
      />
    </div>
  );
}
