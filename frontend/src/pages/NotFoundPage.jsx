import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NotFoundPage() {
  const { user } = useAuth();
  return (
    <div className="container py-5 text-center" style={{ maxWidth: 560 }}>
      <div className="agro-form-card p-5">
        <div className="display-1 fw-bold" style={{ color: "#d97706" }}>404</div>
        <h3 className="fw-bold mb-2" style={{ color: "#032212" }}>Page Not Found</h3>
        <p className="text-muted mb-4">
          The page or listing you are looking for does not exist or may have been removed.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn btn-agro-primary px-4 rounded-pill">
            Back to Marketplace
          </Link>
          {user && (
            <Link to="/orders" className="btn btn-outline-dark px-4 rounded-pill">
              Track Orders
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
