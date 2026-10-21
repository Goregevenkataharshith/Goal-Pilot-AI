import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import "./Settings.css";

function LegalPolicy() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("privacy");

  useEffect(() => {
    if (location.pathname.includes("terms")) {
      setActiveTab("terms");
    } else if (location.pathname.includes("cookies")) {
      setActiveTab("cookies");
    } else {
      setActiveTab("privacy");
    }
  }, [location.pathname]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#F8FAFC" }}>
      {/* Top Navbar */}
      <nav style={{ padding: "16px 28px", background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#141B2B" }}>
          <span className="material-symbols-outlined" style={{ color: "#EA580C", fontSize: 26 }}>auto_awesome</span>
          <span style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: "-0.02em" }}>GoalPilot AI</span>
        </Link>
        <div style={{ display: "flex", gap: 12 }}>
          <Link to="/dashboard" className="btn-gp-secondary" style={{ padding: "8px 16px", textDecoration: "none", fontSize: "0.88rem" }}>
            Open Dashboard
          </Link>
          <Link to="/" className="btn-gp-primary" style={{ padding: "8px 16px", textDecoration: "none", fontSize: "0.88rem" }}>
            Home
          </Link>
        </div>
      </nav>

      <main style={{ flex: 1, maxWidth: 960, margin: "0 auto", padding: "40px 24px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#EA580C", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Trust & Transparency
          </span>
          <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#0F172A", marginTop: 6 }}>
            Legal Documentation & Policies
          </h1>
          <p style={{ color: "#64748B", fontSize: "0.95rem", marginTop: 6 }}>
            Last revised: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 32, flexWrap: "wrap" }}>
          <button 
            type="button"
            onClick={() => setActiveTab("privacy")}
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid",
              borderColor: activeTab === "privacy" ? "#EA580C" : "#E2E8F0",
              background: activeTab === "privacy" ? "#EA580C" : "#FFFFFF",
              color: activeTab === "privacy" ? "#FFFFFF" : "#475569",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer"
            }}
          >
            Privacy Policy
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab("terms")}
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid",
              borderColor: activeTab === "terms" ? "#EA580C" : "#E2E8F0",
              background: activeTab === "terms" ? "#EA580C" : "#FFFFFF",
              color: activeTab === "terms" ? "#FFFFFF" : "#475569",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer"
            }}
          >
            Terms of Service
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab("cookies")}
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid",
              borderColor: activeTab === "cookies" ? "#EA580C" : "#E2E8F0",
              background: activeTab === "cookies" ? "#EA580C" : "#FFFFFF",
              color: activeTab === "cookies" ? "#FFFFFF" : "#475569",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer"
            }}
          >
            Cookie Policy
          </button>
        </div>

        {/* Policy Content Card */}
        <div className="gp-card" style={{ padding: 40, lineHeight: 1.7, color: "#334155" }}>
          {activeTab === "privacy" && (
            <div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0F172A", marginBottom: 16 }}>1. Privacy Policy</h2>
              <p>
                At GoalPilot AI, we prioritize the confidentiality and safety of student educational data. This Privacy Policy details how we collect, store, and utilize student information across our career roadmap guidance platform.
              </p>
              
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0F172A", marginTop: 24, marginBottom: 12 }}>Information We Collect</h3>
              <ul>
                <li><strong>Account Identity:</strong> Your name, email address, and authentication tokens provided through Firebase Authentication or Google Single Sign-On.</li>
                <li><strong>Academic & Career Profile:</strong> College institution, field of study, current degree, target career goals, and declared competencies.</li>
                <li><strong>Progress Telemetry:</strong> Milestone completions, daily task statuses, XP accumulation, and opportunity tracking logs stored securely in Cloud Firestore.</li>
              </ul>

              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0F172A", marginTop: 24, marginBottom: 12 }}>How We Protect Your Data</h3>
              <p>
                GoalPilot AI never sells, rents, or monetizes student records. All communication with our servers and Google Gemini API is encrypted via TLS 1.3. User data stored in Cloud Firestore is strictly isolated by authenticated user IDs.
              </p>
            </div>
          )}

          {activeTab === "terms" && (
            <div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0F172A", marginBottom: 16 }}>2. Terms of Service</h2>
              <p>
                By accessing or using GoalPilot AI, you agree to comply with and be bound by these Terms of Service.
              </p>

              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0F172A", marginTop: 24, marginBottom: 12 }}>Use of Career Guidance & AI Recommendations</h3>
              <p>
                GoalPilot AI provides automated curriculum roadmaps, milestone tracking, and AI career guidance using Google Gemini models. While our guidance is designed using verified educational and entrance syllabi, recommendations do not guarantee entrance admission or job offers. Students should verify official exam notification dates and university requirements.
              </p>

              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0F172A", marginTop: 24, marginBottom: 12 }}>Academic Integrity & Acceptable Use</h3>
              <p>
                Users agree to use GoalPilot AI responsibly and not to attempt unauthorized access to other user profiles, bypass Firestore security rules, or exploit the AI assistant for academic dishonesty.
              </p>
            </div>
          )}

          {activeTab === "cookies" && (
            <div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0F172A", marginBottom: 16 }}>3. Cookie & Local Storage Policy</h2>
              <p>
                GoalPilot AI uses cookies and browser local storage strictly for essential functional operations, session persistence, and progress sync.
              </p>

              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0F172A", marginTop: 24, marginBottom: 12 }}>Essential Storage Mechanisms</h3>
              <ul>
                <li><strong>Firebase Auth Token:</strong> Maintains your authenticated login session securely across tabs and refreshes.</li>
                <li><strong>Platform State Cache:</strong> Retains active milestone states, recent task edits, and reading bookmarks for responsive offline-tolerant rendering.</li>
              </ul>
              <p>
                We do not use invasive third-party ad tracking pixels or behavioral advertising cookies.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LegalPolicy;
