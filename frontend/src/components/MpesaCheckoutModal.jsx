import React, { useState } from "react";
import api from "../api/client";

export default function MpesaCheckoutModal({ order, onClose, onPaid }) {
  const [phone, setPhone] = useState(order?.phone_number || "");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSimulated, setIsSimulated] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!order) return null;

  const initiateStkPush = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const { data } = await api.post("/mpesa/stk-push/", {
        order_id: order.id,
        phone_number: phone,
      });
      setIsSimulated(Boolean(data.daraja_response?.simulated));
      setStatusMsg(
        data.daraja_response?.CustomerMessage ||
          "STK Push sent! Check your phone and enter your M-Pesa PIN."
      );
      if (onPaid) onPaid();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Failed to initiate M-Pesa STK Push.");
    } finally {
      setLoading(false);
    }
  };

  const confirmSimulatedPayment = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const { data } = await api.post(`/mpesa/simulate-complete/${order.id}/`);
      setStatusMsg(`Payment confirmed! M-Pesa Receipt: ${data.receipt}`);
      setIsSimulated(false);
      if (onPaid) onPaid();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Could not confirm simulated payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: "rgba(2, 24, 12, 0.65)" }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content agro-form-card border-0">
          <div className="agro-form-header d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold mb-0">M-Pesa STK Push — Order #{order.id}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <form onSubmit={initiateStkPush}>
            <div className="modal-body p-4">
              <p className="mb-3">
                Amount Due:{" "}
                <strong className="fs-5" style={{ color: "#064e3b" }}>
                  KES {Number(order.total_amount).toLocaleString()}
                </strong>
              </p>
              <label className="form-label fw-semibold">M-Pesa Phone Number (2547XXXXXXXX)</label>
              <input
                type="text"
                className="form-control agro-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="254712345678"
                required
              />
              {statusMsg && <div className="alert alert-success mt-3 mb-0">{statusMsg}</div>}
              {errorMsg && <div className="alert alert-danger mt-3 mb-0">{errorMsg}</div>}
            </div>
            <div className="modal-footer border-0 px-4 pb-4">
              <button type="button" className="btn btn-outline-dark" onClick={onClose}>
                Close
              </button>
              {isSimulated && (
                <button
                  type="button"
                  className="btn btn-agro-amber"
                  disabled={loading}
                  onClick={confirmSimulatedPayment}
                >
                  Complete Simulated Payment
                </button>
              )}
              <button type="submit" className="btn btn-agro-primary" disabled={loading}>
                {loading ? "Sending STK Push..." : "Send M-Pesa Prompt"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
