import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProduceArt from "./ProduceArt";

const WAVE_ITEMS = ["sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe","maize"];
const BG_ITEMS = ["sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe","maize","tomato"];

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="agro-footer mt-auto position-relative overflow-hidden">
      <div className="footer-wave-wrap" aria-hidden="true">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="footer-wave-svg">
          <path d="M0,36 C240,72 480,0 720,36 C960,72 1200,0 1440,36 L1440,70 L0,70 Z" fill="#0a2e1d"/>
        </svg>
        <div className="footer-wave-produce">
          {WAVE_ITEMS.map((item, i) => <ProduceArt key={i} name={item} size={24} />)}
        </div>
      </div>
      <div className="footer-bg-art" aria-hidden="true">
        {BG_ITEMS.map((item, i) => <ProduceArt key={i} name={item} size={44} />)}
      </div>
      <div className="container py-4 position-relative" style={{ zIndex: 1 }}>
        <div className="row g-4 align-items-start">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <ProduceArt name="leaf" size={24} />
              <span className="fw-bold fs-5 text-white brand-serif">FarmConnect</span>
            </div>
            <p className="small text-light opacity-75 mb-2 d-flex align-items-start gap-2">
              <ProduceArt name="basket" size={18} className="mt-1" />
              <span>Direct farm-to-buyer marketplace connecting Kenyan smallholders with households, hotels, and retailers.</span>
            </p>
            <div className="small text-light opacity-75 d-flex align-items-center gap-2">
              <ProduceArt name="pin" size={16} />
              <span>Machakos &amp; Nairobi, Kenya</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <h6 className="text-uppercase small fw-semibold text-warning mb-2 d-flex align-items-center gap-2">
              <ProduceArt name="maize" size={16} /><span>Explore</span>
            </h6>
            <ul className="list-unstyled small mb-0 d-grid gap-2">
              <li><Link to="/" className="footer-link"><ProduceArt name="tomato" size={15} /><span>Marketplace</span></Link></li>
              <li><Link to="/ai-assistant" className="footer-link"><ProduceArt name="avocado" size={15} /><span>AI Compare</span></Link></li>
              {user ? (
                <>
                  <li><Link to="/cart" className="footer-link"><ProduceArt name="cart" size={15} /><span>Cart</span></Link></li>
                  <li><Link to="/orders" className="footer-link"><ProduceArt name="basket" size={15} /><span>Orders</span></Link></li>
                  <li><Link to="/profile" className="footer-link"><ProduceArt name="leaf" size={15} /><span>Profile</span></Link></li>
                </>
              ) : (
                <li><Link to="/login" className="footer-link"><ProduceArt name="shield" size={15} /><span>Sign In</span></Link></li>
              )}
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h6 className="text-uppercase small fw-semibold text-warning mb-2 d-flex align-items-center gap-2">
              <ProduceArt name="shield" size={16} /><span>Payments &amp; Trust</span>
            </h6>
            <div className="small text-light opacity-75 d-grid gap-2">
              <div className="d-flex align-items-center gap-2"><ProduceArt name="phone" size={16} /><span>M-Pesa STK &amp; Airtel Money</span></div>
              <div className="d-flex align-items-center gap-2"><ProduceArt name="shield" size={16} /><span>Escrow-protected payouts (95% to farmers)</span></div>
            </div>
          </div>
        </div>
        <div className="border-top border-secondary border-opacity-25 mt-4 pt-3 text-center small text-light opacity-50">
          &copy; {new Date().getFullYear()} FarmConnect Kenya
        </div>
      </div>
    </footer>
  );
}
