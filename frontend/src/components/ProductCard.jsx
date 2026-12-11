import React, { useState } from "react";

export default function ProductCard({
  product,
  onAddToCart,
  onOrderNow,
  onViewSeller,
  isSelected,
  onToggleCompare,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [adding, setAdding] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: (-y * 10).toFixed(2), ry: (x * 10).toFixed(2) });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleAddClick = async () => {
    if (!onAddToCart) return;
    setAdding(true);
    try {
      await onAddToCart(product.id);
    } finally {
      setAdding(false);
    }
  };

  const sellerDisplay = product.farmer_farm_name || product.farmer_name;

  return (
    <div
      className="card-3d-wrapper h-100"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div
        className="card-3d h-100 d-flex flex-column"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="product-img-wrap">
          {product.image ? (
            <img src={product.image} alt={product.name} className="product-img" />
          ) : (
            <div className="h-100 d-flex align-items-center justify-content-center text-muted fw-bold">
              No Product Image
            </div>
          )}
          <span className="badge bg-dark position-absolute top-0 start-0 m-2 border border-warning text-warning">
            ID #{product.id}
          </span>
          <span className="badge bg-dark bg-opacity-75 position-absolute top-0 end-0 m-2 text-capitalize">
            {product.category}
          </span>
          <span
            className="badge position-absolute bottom-0 start-0 m-2"
            style={{ backgroundColor: "#032212", color: "#f8f4eb" }}
          >
            {product.stock_quantity > 0 ? `${product.stock_quantity} ${product.unit} available` : "Out of stock"}
          </span>
        </div>

        <div className="card-body p-3 d-flex flex-column card-3d-depth">
          <h5 className="fw-bold mb-2 text-dark">{product.name}</h5>

          {/* Seller Info Strip */}
          <div
            className="d-flex align-items-center gap-2 mb-2 p-2 rounded-3 border"
            style={{ cursor: "pointer", backgroundColor: "#efe9dc" }}
            onClick={() => onViewSeller && onViewSeller(product)}
            title="Click to view full seller profile"
          >
            {product.farmer_profile_picture ? (
              <img
                src={product.farmer_profile_picture}
                alt={sellerDisplay}
                className="seller-avatar"
              />
            ) : (
              <span className="seller-avatar-fallback">
                {sellerDisplay?.[0]?.toUpperCase() || "S"}
              </span>
            )}
            <div className="flex-grow-1 overflow-hidden">
              <div className="fw-bold small text-truncate text-dark">{sellerDisplay}</div>
              <div className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                {product.location || product.farmer_location || "Kenya"} • View Seller Profile
              </div>
            </div>
          </div>

          <p className="card-text small text-secondary flex-grow-1 mb-3">
            {product.description || "Fresh farm produce listed directly by the verified seller."}
          </p>

          <div className="d-flex justify-content-between align-items-baseline mb-3">
            <span className="fs-5 fw-bold" style={{ color: "#064e3b" }}>
              KES {Number(product.price).toLocaleString()}
              <span className="fs-6 fw-normal text-muted"> / {product.unit}</span>
            </span>
          </div>

          <div className="d-grid gap-2">
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-agro-primary btn-sm flex-grow-1"
                disabled={product.stock_quantity < 1 || adding}
                onClick={handleAddClick}
              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
              <button
                type="button"
                className="btn btn-agro-amber btn-sm flex-grow-1"
                disabled={product.stock_quantity < 1}
                onClick={() => onOrderNow && onOrderNow(product.id)}
              >
                Order Now
              </button>
            </div>
            {onToggleCompare && (
              <button
                type="button"
                className={`btn btn-sm fw-semibold ${isSelected ? "btn-dark" : "btn-outline-dark"}`}
                onClick={() => onToggleCompare(product.id)}
              >
                {isSelected ? "✓ Selected for AI Compare" : "Compare with AI"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
