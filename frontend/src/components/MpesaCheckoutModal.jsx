import React, { useState } from "react";
import api from "../api/client";

export default function MpesaCheckoutModal({ order, onClose, onPaid }) {
  const [provider, setProvider] = useState("mpesa");
  const [phone, setPhone] = useState(order?.phone_number || "");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSimulated, setIsSimulated] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [loading, setLoading] = useState(false);

  if (!order) return null;

  const initiatePush = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");
    setErrorMsg("");
    setRedirectUrl("");
    try {
      const endpoint = provider === "airtel" ? "/airtel/stk-push/" : "/mpesa/stk-push/";
      const { data } = await api.post(endpoint, { order_id: order.id, phone_number: phone });
      const resObj = provider === "airtel" ? data.airtel_response : data.daraja_response;
      setIsSimulated(Boolean(resObj?.simulated));
      if (resObj?.redirect_url) {
        setRedirectUrl(resObj.redirect_url);
        setStatusMsg("Pesapal checkout ready! Click 'Open Pesapal (Airtel / M-Pesa)' below, then click 'Verify Payment'.");
      } else {
        setStatusMsg(
          resObj?.CustomerMessage ||
            `${provider === "airtel" ? "Airtel Money" : "M-Pesa"} prompt sent! Enter your PIN on your phone.`
        );
      }
      if (onPaid) onPaid();
    } catch (err) {
      setErrorMsg((err.userMessage || err.response?.data?.detail) || "Failed to initiate mobile money prompt.");
    } finally {
      setLoading(false);
    }
  };

  const confirmSimulatedPayment = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const endpoint =
        provider === "airtel"
          ? `/airtel/simulate-complete/${order.id}/`
          : `/mpesa/simulate-complete/${order.id}/`;
      const { data } = await api.post(endpoint);
      setStatusMsg(`Payment confirmed! Receipt: ${data.receipt}`);
      setIsSimulated(false);
      if (onPaid) onPaid();
    } catch (err) {
      setErrorMsg((err.userMessage || err.response?.data?.detail) || "Could not confirm simulated payment.");
    } finally {
      setLoading(false);
    }
  };

  const verifyPesapalPayment = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const { data } = await api.post(`/airtel/verify/${order.id}/`);
      setStatusMsg(`Pesapal Status: ${data.payment_status} (Receipt: ${data.receipt})`);
      if (onPaid) onPaid();
    } catch (err) {
      setErrorMsg((err.userMessage || err.response?.data?.detail) || "Could not verify Pesapal payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: "rgba(2, 24, 12, 0.65)" }}>
      <div className={`modal-dialog modal-dialog-centered ${redirectUrl ? "modal-lg" : ""}`}>
        <div className="modal-content agro-form-card border-0">
          <div className="agro-form-header d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold mb-0">Mobile Money Checkout — Order #{order.id}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <form onSubmit={initiatePush}>
            <div className="modal-body p-4">
              <div className="btn-group w-100 mb-3" role="group">
                <button
                  type="button"
                  className={`btn ${provider === "mpesa" ? "btn-agro-primary" : "btn-outline-dark"}`}
                  onClick={() => { setProvider("mpesa"); setStatusMsg(""); setErrorMsg(""); setIsSimulated(false); setRedirectUrl(""); }}
                >
                  M-Pesa (Daraja)
                </button>
                <button
                  type="button"
                  className={`btn ${provider === "airtel" ? "btn-danger fw-bold" : "btn-outline-danger fw-bold"}`}
                  onClick={() => { setProvider("airtel"); setStatusMsg(""); setErrorMsg(""); setIsSimulated(false); setRedirectUrl(""); }}
                >
                  Airtel Money (Pesapal)
                </button>
              </div>

              <p className="mb-3">
                Amount Due:{" "}
                <strong className="fs-5" style={{ color: "#064e3b" }}>
                  KES {Number(order.total_amount).toLocaleString()}
                </strong>
              </p>
              <label className="form-label fw-semibold small">
                {provider === "airtel" ? "Airtel Money Number (073XXXXXXX / 2547XXXXXXXX)" : "M-Pesa Phone Number (2547XXXXXXXX)"}
              </label>
              <input
                type="text"
                className="form-control agro-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={provider === "airtel" ? "0733123456" : "254712345678"}
                required
              />
              {statusMsg && <div className="alert alert-success mt-3 mb-0">{statusMsg}</div>}
              {errorMsg && <div className="alert alert-danger mt-3 mb-0">{errorMsg}</div>}
              {redirectUrl && (
                <div className="d-grid gap-2 mt-3">
                  <iframe src={redirectUrl} title="Pesapal Checkout" className="w-100 rounded border bg-white mb-2" style={{ height: "480px" }} />
                  <div className="text-end mb-2"><a href={redirectUrl} target="_blank" rel="noreferrer" className="small text-decoration-underline">Open in new tab</a></div>
                  <button type="button" className="btn btn-agro-amber" disabled={loading} onClick={verifyPesapalPayment}>
                    Verify Pesapal Payment
                  </button>
                </div>
              )}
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
              <button
                type="submit"
                className={`btn ${provider === "airtel" ? "btn-danger fw-bold" : "btn-agro-primary"}`}
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : provider === "airtel"
                  ? "Pay via Pesapal (Airtel)"
                  : "Send M-Pesa Prompt"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
