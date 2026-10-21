import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useUser();

  const handleDashboardClick = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/signin?redirect=/dashboard");
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="gp-landing-navbar">
      <div className="gp-nav-container">
        {/* Brand Logo */}
        <Link to="/" className="gp-landing-logo">
          <span className="material-symbols-outlined gp-logo-spark">auto_awesome</span>
          <span className="gp-logo-text">GoalPilot <span className="gp-logo-ai">AI</span></span>
        </Link>

        {/* Action Controls */}
        <div className="gp-nav-right">
          {isAuthenticated ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "rgba(234, 88, 12, 0.08)",
                border: "1px solid rgba(234, 88, 12, 0.2)",
                fontSize: "0.88rem",
                fontWeight: "600",
                color: "#1E293B"
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: "18px", color: "#EA580C" }}>account_circle</span>
                <span>{user?.name || user?.email?.split("@")[0] || "Pilot"}</span>
              </div>

              <button 
                type="button"
                className="btn-gp-secondary" 
                style={{ borderRadius: "999px", padding: "8px 20px" }}
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </button>

              <button 
                type="button"
                className="btn-gp-primary gp-get-started-btn" 
                style={{ backgroundColor: "#334155", borderColor: "#334155" }}
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <button 
                type="button"
                className="btn-gp-secondary" 
                style={{ borderRadius: "999px", padding: "8px 18px" }}
                onClick={() => navigate("/signin")}
              >
                Sign In
              </button>
              <button 
                type="button"
                className="btn-gp-secondary" 
                style={{ borderRadius: "999px", padding: "8px 18px", borderColor: "#EA580C", color: "#EA580C" }}
                onClick={() => navigate("/signup")}
              >
                Sign Up
              </button>
              <button 
                type="button"
                className="btn-gp-primary gp-get-started-btn" 
                onClick={handleDashboardClick}
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;