import React, { useEffect, useState } from "react";
import api from "../api/client";
import MpesaCheckoutModal from "../components/MpesaCheckoutModal";
import { useAuth } from "../context/AuthContext";

const STATUS_BADGES = {
  pending_payment: "bg-warning text-dark",
  paid: "bg-info text-dark",
  processing: "bg-primary",
  shipped: "bg-secondary",
  delivered: "bg-success",
  cancelled: "bg-danger",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [payOrder, setPayOrder] = useState(null);
  const { user } = useAuth();

  const loadOrders = async () => {
    if (!user) return;
    const { data } = await api.get("/orders/");
    setOrders(data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status/`, { status });
    loadOrders();
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Order Tracking</h2>
      <div className="d-flex flex-column gap-3">
        {orders.map((order) => (
          <div className="card shadow-sm" key={order.id}>
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-bold">Order #{order.id}</span>
              <span className={`badge ${STATUS_BADGES[order.status] || "bg-secondary"} text-uppercase`}>
                {order.status.replace("_", " ")}
              </span>
            </div>
            <div className="card-body">
              <p className="mb-1 small text-muted">
                Delivery: {order.delivery_address} • Phone: {order.phone_number}
                {order.mpesa_receipt_number && ` • M-Pesa Receipt: ${order.mpesa_receipt_number}`}
              </p>
              <ul className="mb-2">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.product_name} × {item.quantity} — KES {Number(item.subtotal).toLocaleString()}
                  </li>
                ))}
              </ul>
              <div className="d-flex justify-content-between align-items-center">
                <strong>Total: KES {Number(order.total_amount).toLocaleString()}</strong>
                <div className="d-flex gap-2">
                  {user?.role === "buyer" && order.status === "pending_payment" && (
                    <button className="btn btn-success btn-sm" onClick={() => setPayOrder(order)}>
                      Pay (M-Pesa / Airtel)
                    </button>
                  )}
                  {user?.role === "farmer" && (
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    >
                      <option value="pending_payment">Pending Payment</option>
                      <option value="paid">Paid</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && <div className="alert alert-secondary">No orders found.</div>}
      </div>

      <MpesaCheckoutModal
        order={payOrder}
        onClose={() => setPayOrder(null)}
        onPaid={loadOrders}
      />
    </div>
  );
}
