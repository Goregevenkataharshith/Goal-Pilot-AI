import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "../context/UserContext";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loadingAuth, profileLoading, profileStatus, user } = useUser();
  const location = useLocation();

  if (loadingAuth || profileLoading) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#0A0D14",
        color: "#FFFFFF",
        fontFamily: "'Inter', sans-serif"
      }}>
        <div style={{
          width: "48px",
          height: "48px",
          border: "4px solid rgba(234, 88, 12, 0.2)",
          borderTop: "4px solid #EA580C",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          marginBottom: "16px"
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <p style={{ color: "#94A3B8", fontSize: "0.95rem" }}>Loading your GoalPilot profile...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const targetUrl = `/signin?redirect=${encodeURIComponent(location.pathname + location.search)}`;
    return <Navigate to={targetUrl} state={{ from: location }} replace />;
  }

  // 3. User is authenticated and profile is loaded. Check for primaryGoal in Firestore profile.
  const goal = (
    user?.goals?.primary ||
    user?.primaryGoal ||
    user?.selectedGoal ||
    user?.goal ||
    user?.targetRole ||
    ""
  ).trim();

  const hasPrimaryGoal = Boolean(
    goal &&
    goal.toLowerCase() !== "career pathfinder" &&
    goal.toLowerCase() !== "career goal"
  );

  // If user has NO primary goal:
  // If they are on /profile-setup or /onboarding, let them stay to select a goal.
  // Otherwise, route them to goal selection (/profile-setup).
  if (!hasPrimaryGoal) {
    if (location.pathname === "/profile-setup" || location.pathname === "/onboarding") {
      return children;
    }
    console.log("[ROUTER] User has no primaryGoal in Firestore → Redirecting to /profile-setup");
    return <Navigate to="/profile-setup" replace />;
  }

  // User has established primary goal: allow access to protected screen
  return children;
}

export default ProtectedRoute;
