import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useUser } from "../context/UserContext";
import "./Auth.css";

export function getPostLoginDestination(userProfile, redirectParam) {
  const goal = (
    userProfile?.goals?.primary ||
    userProfile?.primaryGoal ||
    userProfile?.selectedGoal ||
    userProfile?.goal ||
    userProfile?.targetRole ||
    ""
  ).trim();

  const hasPrimaryGoal = Boolean(
    goal && 
    goal.toLowerCase() !== "career pathfinder" && 
    goal.toLowerCase() !== "career goal"
  );

  if (hasPrimaryGoal) {
    console.log(`[ROUTER] Existing user → Dashboard (Primary Goal: "${goal}")`);
    if (
      !redirectParam || 
      redirectParam === "/onboarding" || 
      redirectParam === "/profile-setup" ||
      redirectParam.startsWith("/signin") ||
      redirectParam.startsWith("/login") ||
      redirectParam === "/"
    ) {
      return "/dashboard";
    }
    return redirectParam;
  }

  console.log("[ROUTER] User with no primaryGoal → Goal Selection");
  if (!userProfile || userProfile.onboardingCompleted === false) {
    return "/onboarding";
  }
  return "/profile-setup";
}

function Login({ initialTab }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    isAuthenticated, 
    loadingAuth, 
    profileLoading, 
    user, 
    loginWithEmail, 
    signupWithEmail, 
    loginWithGoogle 
  } = useUser();

  // Parse redirect parameter
  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get("redirect") || location.state?.from?.pathname || "/dashboard";

  // If already authenticated and Firestore profile is loaded, navigate appropriately
  useEffect(() => {
    if (loadingAuth || profileLoading) return;

    if (isAuthenticated && user) {
      const destination = getPostLoginDestination(user, redirectTarget);
      console.log(`[ROUTER] Authenticated session restored -> ${destination}`);
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, loadingAuth, profileLoading, user, navigate, redirectTarget]);

  // Determine starting tab based on route (/signup or /signin/login) or prop
  const startingTab = initialTab || (location.pathname === "/signup" ? "signup" : "login");
  const [activeTab, setActiveTab] = useState(startingTab);

  // Sync tab if URL route changes between /login, /signin and /signup
  useEffect(() => {
    if (location.pathname === "/signup") {
      setActiveTab("signup");
    } else if (location.pathname === "/login" || location.pathname === "/signin") {
      setActiveTab("login");
    }
  }, [location.pathname]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    // Client-side validations
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    if (activeTab === "signup") {
      if (!name.trim()) {
        setErrorMsg("Full Name cannot be empty.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match. Please verify your password.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (activeTab === "login") {
        const loadedUser = await loginWithEmail(cleanEmail, password);
        const destination = getPostLoginDestination(loadedUser, redirectTarget);
        console.log(`[ROUTER] Existing user login -> Navigating to ${destination}`);
        navigate(destination, { replace: true });
      } else {
        await signupWithEmail(cleanEmail, password, name.trim());
        console.log("[ROUTER] New user registered -> Navigating to /onboarding");
        navigate("/onboarding", { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || "Authentication failed. Please check your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    try {
      const loadedUser = await loginWithGoogle();
      const destination = getPostLoginDestination(loadedUser, redirectTarget);
      console.log(`[ROUTER] Google login -> Navigating to ${destination}`);
      navigate(destination, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || "Google Authentication failed.");
    }
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setErrorMsg("");
    if (tab === "signup") {
      window.history.replaceState(null, "", `/signup${location.search}`);
    } else {
      window.history.replaceState(null, "", `/signin${location.search}`);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card-container">
        
        {/* Left Column Form */}
        <div className="auth-left-col">
          
          <div className="auth-brand-row">
            <Link to="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
              <span className="material-symbols-outlined auth-spark">auto_awesome</span>
              <span className="auth-brand-name">GoalPilot <span className="auth-ai-txt">AI</span></span>
            </Link>
          </div>

          <h2 className="auth-welcome-headline">
            {activeTab === "login" 
              ? "Sign In to GoalPilot AI" 
              : "Create Your Free Account"}
          </h2>
          <p style={{ color: "#64748B", fontSize: "0.95rem", marginTop: "-12px", marginBottom: "20px" }}>
            {activeTab === "login"
              ? "Welcome back! Enter your email and password to access your dashboard."
              : "Start structuring your goals and building your AI-guided masterplan today."}
          </p>

          {/* Log In / Sign Up Tabs */}
          <div className="auth-tabs-row">
            <button 
              type="button"
              className={`auth-tab-btn ${activeTab === "login" ? "active" : ""}`}
              onClick={() => handleTabSwitch("login")}
            >
              Sign In
            </button>
            <button 
              type="button"
              className={`auth-tab-btn ${activeTab === "signup" ? "active" : ""}`}
              onClick={() => handleTabSwitch("signup")}
            >
              Sign Up
            </button>
          </div>

          {errorMsg && (
            <div className="auth-error-alert" style={{
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid #EF4444",
              color: "#DC2626",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "16px",
              fontSize: "0.9rem",
              lineHeight: "1.4"
            }}>
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            {activeTab === "signup" && (
              <div className="auth-form-group">
                <label className="auth-label">Full Name</label>
                <input
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Alex Chen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            )}

            <div className="auth-form-group">
              <label className="auth-label">Email Address</label>
              <input
                type="email"
                className="auth-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="auth-form-group">
              <div className="auth-label-row">
                <label className="auth-label">Password</label>
                {activeTab === "login" && (
                  <Link to="/forgot-password" className="auth-forgot-link">Forgot password?</Link>
                )}
              </div>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  style={{ paddingRight: "40px" }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#64748B",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center"
                  }}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            {activeTab === "signup" && (
              <div className="auth-form-group">
                <label className="auth-label">Confirm Password</label>
                <div style={{ position: "relative", width: "100%" }}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="auth-input"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isSubmitting}
                    style={{ paddingRight: "40px" }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#64748B",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center"
                    }}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn-gp-primary auth-submit-btn" disabled={isSubmitting}>
              {isSubmitting 
                ? "Processing..." 
                : activeTab === "login" ? "Sign In" : "Sign Up & Create Account"}
            </button>
          </form>

          {/* Tab Switcher Hint */}
          <div style={{ textAlign: "center", marginTop: "16px", fontSize: "0.9rem", color: "#64748B" }}>
            {activeTab === "login" ? (
              <span>
                Don't have an account?{" "}
                <button 
                  type="button" 
                  onClick={() => handleTabSwitch("signup")}
                  style={{ background: "none", border: "none", color: "#EA580C", fontWeight: "600", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Sign Up here
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button 
                  type="button" 
                  onClick={() => handleTabSwitch("login")}
                  style={{ background: "none", border: "none", color: "#EA580C", fontWeight: "600", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Sign In here
                </button>
              </span>
            )}
          </div>

          {/* Social Divider */}
          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          {/* Social Buttons */}
          <div className="auth-social-row">
            <button type="button" className="auth-social-btn" onClick={handleGoogleLogin} disabled={isSubmitting}>
              <svg className="social-icon" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.28v3.15C3.26 21.3 7.31 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.28C.46 8.2 0 10.04 0 12s.46 3.8 1.28 5.42l4-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.28 6.58l4 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              Google
            </button>
          </div>

          <div className="auth-terms-footer">
            By continuing, you agree to our <Link to="/">Terms of Service</Link> and <Link to="/">Privacy Policy</Link>.
          </div>

        </div>

        {/* Right Column Dark / Image Hero */}
        <div className="auth-right-col">
          <div className="auth-right-content">
            <blockquote className="auth-hero-quote">
              "Success is not a linear path, but a structured progression of consistent, focused efforts."
            </blockquote>

            <div className="auth-stats-row">
              <div className="auth-stat-box">
                <div className="stat-val">300+</div>
                <div className="stat-lbl">CAREER PATHWAYS</div>
              </div>
              <div className="auth-stat-box">
                <div className="stat-val">4 Phase</div>
                <div className="stat-lbl">STRUCTURED ROADMAPS</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;