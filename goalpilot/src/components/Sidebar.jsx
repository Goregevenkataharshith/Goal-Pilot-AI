import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import "./Sidebar.css";

function Sidebar() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/signin", { replace: true });
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: "dashboard" },
    { path: "/assistant", label: "AI Assistant", icon: "chat", badge: "Active" },
    { path: "/career-map", label: "Career Map", icon: "map" },
    { path: "/books", label: "Goal Related Books", icon: "menu_book" },
    { path: "/skills", label: "Skills", icon: "psychology" },
    { path: "/skill-gap", label: "Skill Gap Analysis", icon: "analytics" },
    { path: "/tasks", label: "Today's Focus", icon: "task_alt" },
    { path: "/progress", label: "Progress & XP", icon: "military_tech" },
    { path: "/applications", label: "Applications", icon: "description" },
    { path: "/profile-setup", label: "Goal Setup", icon: "account_circle" },
    { path: "/settings", label: "Settings", icon: "settings" }
  ];

  const userName = user?.fullName || user?.displayName || user?.name || user?.email?.split("@")[0] || "Goal Pilot";
  const userRole = user?.primaryGoal || user?.targetRole || user?.selectedGoal || "Goal Pathfinder";

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile Top Navigation Bar (Visible only on screens <= 768px) */}
      <header className="gp-mobile-topbar">
        <button
          type="button"
          className="gp-mobile-menu-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Open Navigation Menu"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        <NavLink to="/" className="gp-mobile-brand">
          <span className="material-symbols-outlined gp-brand-icon" style={{ fontSize: "20px" }}>auto_awesome</span>
          <span>GoalPilot AI</span>
        </NavLink>

        <NavLink to="/settings" className="gp-mobile-user-pill">
          <span>{userName.split(" ")[0]}</span>
        </NavLink>
      </header>

      {/* Backdrop overlay for mobile drawer */}
      {mobileOpen && (
        <div className="gp-sidebar-backdrop" onClick={closeMobile} />
      )}

      {/* Main Sidebar (Sticky on desktop, slide-out drawer on mobile) */}
      <aside className={`gp-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        {/* Brand Logo Header */}
        <div className="gp-sidebar-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <NavLink to="/" className="gp-brand-link" onClick={closeMobile}>
            <span className="material-symbols-outlined gp-brand-icon">auto_awesome</span>
            <span className="gp-brand-name">GoalPilot <span className="gp-brand-ai">AI</span></span>
          </NavLink>

          <button
            type="button"
            className="gp-sidebar-close-btn"
            onClick={closeMobile}
            aria-label="Close Navigation Menu"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* User Profile Card */}
        <div className="gp-sidebar-user-card" onClick={() => { navigate("/settings"); closeMobile(); }} style={{ cursor: "pointer" }}>
          <div className="gp-user-avatar">
            {user?.avatar ? (
              <img src={user.avatar} alt={userName} />
            ) : (
              <div className="gp-avatar-initials">
                {userName.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
            )}
          </div>
          <div className="gp-user-info">
            <div className="gp-user-name">{userName}</div>
            <div className="gp-user-role">{userRole}</div>
          </div>
        </div>

        {/* Main Navigation Menu */}
        <nav className="gp-sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              className={({ isActive }) => `gp-nav-item ${isActive ? "active" : ""}`}
            >
              <span className="material-symbols-outlined gp-nav-icon">{item.icon}</span>
              <span className="gp-nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer Controls */}
        <div className="gp-sidebar-footer">
          <button
            type="button"
            className="gp-footer-link"
            onClick={() => { setShowHelpModal(true); closeMobile(); }}
          >
            <span className="material-symbols-outlined">help</span>
            <span>Help Center</span>
          </button>

          <button onClick={handleLogout} className="gp-footer-link gp-logout-btn">
            <span className="material-symbols-outlined">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Help Center Modal */}
      {showHelpModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px"
          }}
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="gp-card"
            style={{
              maxWidth: "540px",
              width: "100%",
              maxHeight: "85vh",
              overflowY: "auto",
              padding: "28px"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="material-symbols-outlined" style={{ color: "#EA580C", fontSize: "24px" }}>help</span>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "800", color: "#1E293B", margin: 0 }}>GoalPilot AI Help Center</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748B" }}
              >
                ✕
              </button>
            </div>

            <div style={{ fontSize: "0.9rem", color: "#475569", lineHeight: "1.6" }}>
              <h4 style={{ color: "#0F172A", margin: "14px 0 6px" }}>1. How do I change my goal?</h4>
              <p>Navigate to <strong>Goal Setup</strong> from the sidebar. You can select a different goal or type any custom target.</p>

              <h4 style={{ color: "#0F172A", margin: "14px 0 6px" }}>2. How is my progress calculated?</h4>
              <p>Your progress is derived from completed milestone tasks on your <strong>Career Map</strong> and daily action items on <strong>Today's Focus</strong>.</p>

              <h4 style={{ color: "#0F172A", margin: "14px 0 6px" }}>3. How does the AI Assistant work?</h4>
              <p>The AI Assistant connects to server-side Gemini AI, enriched with your authenticated goal context to give tailored study schedules and motivation.</p>

              <h4 style={{ color: "#0F172A", margin: "14px 0 6px" }}>4. Need further assistance?</h4>
              <p>Reach out directly to the team via the contact form on our home page or email <strong>support@goalpilot.ai</strong>.</p>
            </div>

            <button
              type="button"
              className="btn-gp-primary"
              style={{ width: "100%", marginTop: "24px", justifyContent: "center", borderRadius: "999px" }}
              onClick={() => setShowHelpModal(false)}
            >
              Got it, close
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
