import AiAnswerBox from "../components/AiAnswerBox";
import FarmerMarketAI from "../components/FarmerMarketAI";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function BuyerAiAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const initialCompareIds = location.state?.compareIds || [];

  const [allProducts, setAllProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState(initialCompareIds);
  const [needsQuery, setNeedsQuery] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [recommendResult, setRecommendResult] = useState(null);
  const [recommendError, setRecommendError] = useState("");
  const [loadingRec, setLoadingRec] = useState(false);

  const [buyerNeeds, setBuyerNeeds] = useState("");
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState("");
  const [loadingCmp, setLoadingCmp] = useState(false);

  useEffect(() => {
    api.get("/products/").then(({ data }) => setAllProducts(data)).catch(() => {});
  }, []);

  const runCompare = async (ids, needs) => {
    setCompareError("");
    if (ids.length < 2) {
      setCompareError("Please select at least 2 products to compare.");
      return;
    }
    setLoadingCmp(true);
    try {
      const { data } = await api.post("/ai/compare/", {
        product_ids: ids,
        buyer_needs: needs,
      });
      setCompareResult(data);
    } catch (err) {
      setCompareError(err.response?.data?.detail || "AI comparison failed. Please try again.");
    } finally {
      setLoadingCmp(false);
    }
  };

  useEffect(() => {
    if (initialCompareIds.length >= 2) {
      runCompare(initialCompareIds, "");
    }
  }, []);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 5)
    );
  };

  const handleRecommend = async (e) => {
    e.preventDefault();
    setRecommendError("");
    setLoadingRec(true);
    try {
      const { data } = await api.post("/ai/recommend/", {
        needs_query: needsQuery,
        max_budget: maxBudget || null,
        preferred_location: preferredLocation,
      });
      setRecommendResult(data);
    } catch (err) {
      setRecommendError(err.response?.data?.detail || "AI recommendation failed. Please try again.");
    } finally {
      setLoadingRec(false);
    }
  };

  const quickOrder = async (productId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    await addToCart(productId, 1);
    navigate("/cart");
  };

  return (
    <div className="container py-4">
      <div
        className="p-4 rounded-4 text-white mb-4 shadow"
        style={{
          background:
            'linear-gradient(120deg, rgba(2,24,12,0.92), rgba(6,78,59,0.82)), url("https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80") center/cover',
        }}
      >
        <h2 className="fw-bold mb-1">AI Product Comparison &amp; Needs Assistant</h2>
        <p className="mb-0 opacity-75">
          Describe your exact requirements or select products below to get tailored recommendations.
        </p>
      </div>

      <div className="row g-4">
        {/* Needs Assistant */}
        <div className="col-lg-6">
          <div className="agro-form-card h-100">
            <div className="agro-form-header">
              <h5 className="fw-bold mb-0">Find Products for Your Specific Needs</h5>
            </div>
            <div className="p-4">
              {recommendError && <div className="alert alert-danger py-2">{recommendError}</div>}
              <form onSubmit={handleRecommend}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Describe what you need</label>
                  <textarea
                    className="form-control agro-input"
                    rows="3"
                    placeholder="e.g. Fresh tomatoes for a restaurant in Machakos, high stock"
                    value={needsQuery}
                    onChange={(e) => setNeedsQuery(e.target.value)}
                    required
                  />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold small">Max Budget (KES)</label>
                    <input
                      type="number"
                      className="form-control agro-input"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold small">Preferred Location</label>
                    <input
                      type="text"
                      className="form-control agro-input"
                      value={preferredLocation}
                      onChange={(e) => setPreferredLocation(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-agro-primary w-100 py-2" disabled={loadingRec}>
                  {loadingRec ? "Analyzing Marketplace..." : "Get AI Recommendations"}
                </button>
              </form>

              {recommendResult && (
                <div className="mt-4">
                  <AiAnswerBox text={recommendResult.recommendation} />
                  <div className="list-group">
                    {recommendResult.matches.map((m) => (
                      <div
                        className="list-group-item d-flex justify-content-between align-items-center"
                        key={m.id}
                      >
                        <div>
                          <span className="badge bg-dark me-2">ID #{m.id}</span>
                          <strong>{m.name}</strong> ({m.location || "Kenya"})
                          <div className="small text-muted">
                            KES {Number(m.price_kes).toLocaleString()} / {m.unit}
                          </div>
                        </div>
                        <button
                          className="btn btn-agro-amber btn-sm"
                          onClick={() => quickOrder(m.id)}
                        >
                          Order Now
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side-by-Side Compare */}
        <div className="col-lg-6">
          <div className="agro-form-card h-100">
            <div className="agro-form-header">
              <h5 className="fw-bold mb-0">Compare Products Side-by-Side</h5>
            </div>
            <div className="p-4">
              {compareError && <div className="alert alert-danger py-2">{compareError}</div>}
              <label className="form-label fw-semibold small">
                Select 2 to 5 Products ({selectedIds.length} selected)
              </label>
              <div
                className="border rounded-3 p-2 mb-3 bg-white"
                style={{ maxHeight: 190, overflowY: "auto" }}
              >
                {allProducts.map((p) => (
                  <label
                    key={p.id}
                    className="d-flex align-items-center gap-2 p-1 rounded"
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                    <span className="badge bg-dark">#{p.id}</span>
                    <span className="small fw-semibold">{p.name}</span>
                    <span className="small text-muted ms-auto">
                      KES {Number(p.price).toLocaleString()}/{p.unit}
                    </span>
                  </label>
                ))}
                {allProducts.length === 0 && (
                  <div className="text-muted small p-2">No products available yet.</div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold small">Your Priority / Specific Needs</label>
                <input
                  type="text"
                  className="form-control agro-input"
                  placeholder="e.g. Lowest cost per kg, bulk order"
                  value={buyerNeeds}
                  onChange={(e) => setBuyerNeeds(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn btn-agro-amber w-100 py-2"
                disabled={loadingCmp}
                onClick={() => runCompare(selectedIds, buyerNeeds)}
              >
                {loadingCmp ? "Comparing..." : "Compare Selected Products"}
              </button>

              {compareResult && (
                <div className="mt-4">
                  <AiAnswerBox text={compareResult.analysis} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AiAssistantPage() {
  const { user } = useAuth();
  if (user?.role === "farmer") return <FarmerMarketAI user={user} />;
  return <BuyerAiAssistant />;
}
