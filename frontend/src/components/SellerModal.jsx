import React from "react";

export default function SellerModal({ product, onClose, onOrderNow }) {
  if (!product) return null;

  const sellerDisplay = product.farmer_farm_name || product.farmer_name;

  return (
    <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <div className="modal-header agro-navbar text-white border-0">
            <h5 className="modal-title fw-bold">Seller Profile</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <div className="modal-body p-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              {product.farmer_profile_picture ? (
                <img
                  src={product.farmer_profile_picture}
                  alt={sellerDisplay}
                  className="seller-avatar-lg"
                />
              ) : (
                <div
                  className="seller-avatar-fallback"
                  style={{ width: 84, height: 84, fontSize: "2rem" }}
                >
                  {sellerDisplay?.[0]?.toUpperCase() || "S"}
                </div>
              )}
              <div>
                <h4 className="fw-bold mb-0">{sellerDisplay}</h4>
                <div className="text-muted small">@{product.farmer_name}</div>
                <span className="badge bg-success-subtle text-success mt-1">
                  Verified Farmer / Vendor
                </span>
              </div>
            </div>

            <div className="bg-light rounded-3 p-3 mb-3 small">
              <div className="mb-1">
                <strong>Location:</strong> {product.farmer_location || product.location || "Kenya"}
              </div>
              <div className="mb-1">
                <strong>Contact / M-Pesa:</strong> {product.farmer_phone || "Not provided"}
              </div>
              <div>
                <strong>About Seller:</strong>{" "}
                {product.farmer_bio || "Supplying fresh farm produce directly to buyers."}
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center border-top pt-3">
              <div>
                <div className="small text-muted">Selected Listing</div>
                <div className="fw-bold">
                  {product.name} — KES {Number(product.price).toLocaleString()} / {product.unit}
                </div>
              </div>
              <button
                className="btn btn-warning fw-semibold"
                disabled={product.stock_quantity < 1}
                onClick={() => {
                  onClose();
                  if (onOrderNow) onOrderNow(product.id);
                }}
              >
                Order Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
