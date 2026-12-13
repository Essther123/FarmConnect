import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("agro_theme") || "dark");
  const [lastSeen, setLastSeen] = useState(() => sessionStorage.getItem("agro_notif_seen") || "");
  const [perm, setPerm] = useState(() => ("Notification" in window ? Notification.permission : "denied"));
  const seenRef = useRef({});

  const itemCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("agro_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      seenRef.current = {};
      return;
    }
    const loadNotifs = async () => {
      try {
        const { data } = await api.get("/orders/");
        const list = Array.isArray(data) ? data.slice(0, 8) : [];
        const hasBase = Object.keys(seenRef.current).length > 0;
        const next = {};
        list.forEach((n) => {
          next[n.id] = n.status;
          if (hasBase && seenRef.current[n.id] !== n.status && "Notification" in window && Notification.permission === "granted") {
            new Notification(
              user.role === "farmer" ? `New / Updated Order #${n.id}` : `Order #${n.id} Update`,
              { body: `${(n.status || "").replace("_", " ").toUpperCase()} - KES ${Number(n.total_amount).toLocaleString()}`, icon: "/logo.svg" }
            );
          }
        });
        seenRef.current = next;
        setNotifications(list);
      } catch {}
    };
    loadNotifs();
    const timer = setInterval(loadNotifs, 15000);
    return () => clearInterval(timer);
  }, [user]);

  const unreadCount = notifications.filter((n) => !lastSeen || (n.updated_at || n.created_at) > lastSeen).length;

  const markAllRead = () => {
    const now = new Date().toISOString();
    sessionStorage.setItem("agro_notif_seen", now);
    setLastSeen(now);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark agro-navbar sticky-top shadow py-2">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2 text-white" to="/">
          <img src="/logo.svg" alt="FarmConnect Logo" width="34" height="34" />
          <span style={{ letterSpacing: "0.03em" }}>FarmConnect</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto gap-1 ms-lg-3">
            <li className="nav-item">
              <Link className="nav-link" to="/">Market</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/ai-assistant">AI</Link>
            </li>
            {user?.role === "farmer" && (
              <li className="nav-item">
                <Link className="nav-link" to="/farmer">Dashboard</Link>
              </li>
            )}
            {user && (
              <li className="nav-item">
                <Link className="nav-link" to="/orders">Orders</Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-warning btn-sm rounded-pill px-2"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              title="Toggle Dark / Light Theme"
            >
              {theme === "dark" ? "\u2600" : "\u263E"}
            </button>
            {user && (
              <div className="position-relative">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm rounded-circle position-relative d-flex align-items-center justify-content-center"
                  style={{ width: 34, height: 34 }}
                  onClick={() => setBellOpen((prev) => !prev)}
                  title="Notifications"
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: "0.65rem" }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
                {bellOpen && (
                  <div className="card shadow-lg border-0 position-absolute end-0 mt-2" style={{ width: 320, zIndex: 1050 }}>
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center py-2 gap-2">
                      <span className="small fw-bold">Notifications</span>
                      <div className="d-flex align-items-center gap-2">
                        {perm === "granted" ? (
                          <span className="badge bg-success">Popups On</span>
                        ) : perm === "default" ? (
                          <button
                            type="button"
                            className="btn btn-outline-warning btn-sm py-0 px-2"
                            onClick={async () => setPerm(await Notification.requestPermission())}
                          >
                            Enable Popups
                          </button>
                        ) : (
                          <span className="badge bg-secondary" title="Allow notifications in Chrome site settings">Blocked</span>
                        )}
                        <button type="button" className="btn btn-link btn-sm text-warning p-0 text-decoration-none" onClick={markAllRead}>
                          Mark all read
                        </button>
                      </div>
                    </div>
                    <div className="list-group list-group-flush" style={{ maxHeight: 280, overflowY: "auto" }}>
                      {notifications.length === 0 ? (
                        <div className="list-group-item small text-muted text-center py-3">
                          No order notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            className="list-group-item list-group-item-action text-start py-2"
                            onClick={() => {
                              setBellOpen(false);
                              markAllRead();
                              navigate(user.role === "farmer" ? "/farmer" : "/orders");
                            }}
                          >
                            <div className="d-flex justify-content-between small fw-bold">
                              <span>{user.role === "farmer" ? `New Order #${n.id}` : `Order #${n.id}`}</span>
                              <span className="text-success">{n.status?.replace("_", " ").toUpperCase()}</span>
                            </div>
                            <div className="small text-muted">
                              KES {Number(n.total_amount).toLocaleString()} &bull; {(n.items || []).map((i) => i.product_name).join(", ")}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            {user && (
              <Link className="btn btn-agro-amber btn-sm px-3 rounded-pill" to="/cart">
                ({itemCount})
              </Link>
            )}
            {user ? (
              <div className="d-flex align-items-center gap-2 ms-2">
                <Link to="/profile" className="d-flex align-items-center gap-2 text-white fw-semibold small text-decoration-none" title="Edit Profile & Photo">
                  {user.profile_picture ? (
                    <img src={user.profile_picture} alt={user.username} className="seller-avatar" style={{ width: 34, height: 34, borderColor: "#d97706", cursor: "pointer" }} />
                  ) : (
                    <span className="seller-avatar-fallback" style={{ width: 34, height: 34, background: "#d97706", color: "#032212", cursor: "pointer" }}>
                      {user.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                  <span>{user.username} <span className="badge bg-dark border border-warning text-warning ms-1">{user.role}</span></span>
                </Link>
                <button
                  className="btn btn-outline-light btn-sm rounded-pill px-3"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm rounded-pill px-3" to="/login">Login</Link>
                <Link className="btn btn-agro-amber btn-sm rounded-pill px-3" to="/signup">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
