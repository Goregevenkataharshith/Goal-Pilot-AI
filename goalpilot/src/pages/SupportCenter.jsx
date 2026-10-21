import React, { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import { FaQuestionCircle, FaEnvelope, FaPaperPlane, FaCheckCircle, FaGraduationCap } from "react-icons/fa";
import "./Settings.css";

function SupportCenter() {
  const [formData, setFormData] = useState({ name: "", email: "", topic: "Roadmap Question", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", topic: "Roadmap Question", message: "" });
    }, 4000);
  };

  const faqs = [
    {
      q: "How does GoalPilot AI build personalized career roadmaps?",
      a: "GoalPilot AI analyzes your selected career target, your academic year, and declared skills. It constructs a structured 4-phase sequential roadmap covering Foundations, Deep Skills, Exam/Project Clearance, and Final Selection Horizons."
    },
    {
      q: "How do I update or change my primary career goal?",
      a: "You can update your career aspiration anytime by visiting Profile & Settings or running through the Career Assessment page. All roadmap phases and milestone markers will automatically update."
    },
    {
      q: "What do XP points and Pilot Levels represent?",
      a: "Completing daily study tasks awards +50 XP, and clearing milestone phases awards +100 XP. As your XP grows, your Pilot Level increases, reflecting verified consistency toward your career goal."
    },
    {
      q: "Is GoalPilot AI free for college students?",
      a: "Yes! The core platform, including AI roadmap generation, milestone tracking, task board, and Gemini AI career advisory, is 100% free for students."
    }
  ];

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
            Student Support Center
          </span>
          <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#0F172A", marginTop: 6 }}>
            How can we help your career journey?
          </h1>
          <p style={{ color: "#64748B", fontSize: "0.95rem", marginTop: 6 }}>
            Find answers to common student questions or send our support engineers a message.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28 }}>
          
          {/* FAQ Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: 8 }}>
              <FaQuestionCircle style={{ color: "#EA580C" }} />
              Frequently Asked Questions
            </h2>

            {faqs.map((f, i) => (
              <div key={i} className="gp-card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: "0.98rem", fontWeight: 700, color: "#0F172A", marginBottom: 8 }}>
                  {f.q}
                </h3>
                <p style={{ fontSize: "0.88rem", color: "#64748B", lineHeight: 1.6, margin: 0 }}>
                  {f.a}
                </p>
              </div>
            ))}
          </div>

          {/* Contact Support Form Column */}
          <div className="gp-card" style={{ padding: 28, height: "fit-content" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0F172A", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
              <FaEnvelope style={{ color: "#0284C7" }} />
              Direct Support Request
            </h2>
            <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: 20 }}>
              Need technical help, roadmap adjustments, or partnership info? Our team responds within 24 hours.
            </p>

            {submitted ? (
              <div style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", padding: 20, borderRadius: 12, textAlign: "center" }}>
                <FaCheckCircle style={{ color: "#10B981", fontSize: 32, marginBottom: 8 }} />
                <h3 style={{ color: "#065F46", fontSize: "1rem", fontWeight: 700 }}>Inquiry Received!</h3>
                <p style={{ color: "#047857", fontSize: "0.85rem", marginTop: 4 }}>
                  Our student support team has received your ticket and will email you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1E293B", display: "block", marginBottom: 4 }}>
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    className="field-input"
                    placeholder="e.g. Jordan Smith"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1E293B", display: "block", marginBottom: 4 }}>
                    Your College / Personal Email
                  </label>
                  <input
                    type="email"
                    required
                    className="field-input"
                    placeholder="jordan@college.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1E293B", display: "block", marginBottom: 4 }}>
                    Inquiry Category
                  </label>
                  <select
                    className="field-input"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  >
                    <option>Roadmap & Career Goals</option>
                    <option>Task Sync & XP Points</option>
                    <option>Authentication or Password</option>
                    <option>Campus / Institutional Partnership</option>
                    <option>General Feedback</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1E293B", display: "block", marginBottom: 4 }}>
                    Message Details
                  </label>
                  <textarea
                    rows="3"
                    required
                    className="field-textarea"
                    placeholder="Describe how we can help..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  ></textarea>
                </div>

                <button type="submit" className="btn-gp-primary" style={{ padding: "12px 20px", display: "flex", justifyContent: "center", alignItems: "center", gap: 8, fontWeight: 700 }}>
                  <FaPaperPlane /> Submit Ticket
                </button>
              </form>
            )}

            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #E2E8F0", fontSize: "0.8rem", color: "#64748B", textAlign: "center" }}>
              Direct email: <strong style={{ color: "#0F172A" }}>support@goalpilot.ai</strong>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default SupportCenter;
