import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import MpesaCheckoutModal from "../components/MpesaCheckoutModal";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { user } = useAuth();
  const { cart, updateItem, removeItem, fetchCart } = useCart();
  const [deliveryAddress, setDeliveryAddress] = useState(user?.location || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || "");
  const [activeOrder, setActiveOrder] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/orders/", {
        delivery_address: deliveryAddress,
        phone_number: phoneNumber,
      });
      await fetchCart();
      setActiveOrder(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Checkout failed.");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Your Shopping Cart</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {cart.items.length === 0 ? (
        <div className="alert alert-secondary">Your cart is empty.</div>
      ) : (
        <div className="row g-4">
          <div className="col-md-8">
            <div className="list-group">
              {cart.items.map((item) => (
                <div className="list-group-item d-flex justify-content-between align-items-center" key={item.id}>
                  <div>
                    <div className="fw-bold">{item.product_detail?.name}</div>
                    <div className="small text-muted">
                      KES {Number(item.product_detail?.price).toLocaleString()} / {item.product_detail?.unit}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      className="form-control form-control-sm"
                      style={{ width: 70 }}
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, Number(e.target.value))}
                    />
                    <span className="fw-bold" style={{ minWidth: 95 }}>
                      KES {Number(item.subtotal).toLocaleString()}
                    </span>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="fw-bold">Checkout with M-Pesa / Airtel Money</h5>
                <p className="fs-5 text-success fw-bold">
                  Total: KES {Number(cart.total_amount).toLocaleString()}
                </p>
                <form onSubmit={handleCheckout}>
                  <div className="mb-2">
                    <label className="form-label">Delivery Address</label>
                    <input
                      type="text"
                      className="form-control"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">M-Pesa Phone (2547XXXXXXXX)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-success w-100">
                    Place Order & Pay (M-Pesa / Airtel)
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <MpesaCheckoutModal
        order={activeOrder}
        onClose={() => {
          setActiveOrder(null);
          navigate("/orders");
        }}
      />
    </div>
  );
}
