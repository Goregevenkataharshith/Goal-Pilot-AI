import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaRocket, FaEnvelope, FaArrowLeft, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import { useUser } from "../context/UserContext";
import "./Auth.css";

function ForgotPassword() {
  const { resetPassword } = useUser();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setErrorMsg(err.message || "Could not send reset link. Check your email address.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass-card animate-fade-in">
        
        <div className="auth-header">
          <Link to="/" className="auth-brand-logo">
            <div className="logo-icon-bg">
              <FaRocket className="logo-rocket" />
            </div>
            <span className="logo-title">GoalPilot <span className="logo-ai">AI</span></span>
          </Link>
          <h2 className="auth-title">Reset Password</h2>
          <p className="auth-subtitle">Enter your registered email to receive reset instructions</p>
        </div>

        {errorMsg && (
          <div className="auth-error-alert" style={{
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid #ef4444",
            color: "#fca5a5",
            padding: "10px 14px",
            borderRadius: "8px",
            marginBottom: "16px",
            fontSize: "0.9rem",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <FaExclamationCircle style={{ color: "#ef4444", flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {sent ? (
          <div className="auth-success-box animate-fade-in">
            <FaCheckCircle className="success-ic" />
            <h3>Reset Instructions Sent!</h3>
            <p>We've sent a password reset link to <strong>{email}</strong>.</p>
            <Link to="/signin" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block', textDecoration: 'none' }}>
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label><FaEnvelope /> Email Address</label>
              <input 
                type="email" 
                placeholder="you@example.com" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-primary submit-btn" disabled={loading}>
              {loading ? "Sending Link..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <Link to="/signin" className="back-link">
            <FaArrowLeft /> Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
