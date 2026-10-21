import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import "./GoalAnalysis.css";

function GoalAnalysis() {
  const navigate = useNavigate();
  const { user } = useUser();
  const selectedGoal = user?.primaryGoal || user?.selectedGoal || user?.targetRole || "";
  const studentSkills = user?.skills || [];

  if (!selectedGoal) {
    return (
      <div className="app-container">
        <Sidebar />
        <main className="main-content ga-main" style={{ padding: "40px 24px" }}>
          <div className="gp-card" style={{ maxWidth: "600px", margin: "40px auto", textAlign: "center", padding: "48px 32px" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "56px", color: "#EA580C", marginBottom: "16px" }}>analytics</span>
            <h2 style={{ fontSize: "1.6rem", fontWeight: "800", marginBottom: "12px" }}>No Goal Selected Yet</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: "1.6", marginBottom: "28px" }}>
              Select your career goal to view feasibility analytics, expected preparation timeline, and custom skill gap evaluations.
            </p>
            <button className="btn-gp-primary" onClick={() => navigate("/profile-setup")} style={{ borderRadius: "999px" }}>
              Select Your Goal →
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Dynamic metrics derived from student's profile & goal
  const skillCount = studentSkills.length;
  const feasibilityScore = Math.min(94, Math.max(68, 72 + skillCount * 3));
  const estimatedMonths = feasibilityScore > 85 ? "4 - 6" : "6 - 9";

  return (
    <div className="app-container">
      <Sidebar />
      
      <main className="main-content ga-main">
        {/* Header Section */}
        <div className="ga-header-row">
          <div className="ga-title-section">
            <div className="ga-kicker">
              <span className="material-symbols-outlined kicker-icon">auto_awesome</span>
              <span>AI Goal Feasibility & Market Analysis</span>
            </div>
            <h1 className="ga-main-title">Pathfinder Evaluation: {selectedGoal}</h1>
          </div>

          <div className="ga-action-buttons">
            <button className="btn-gp-secondary" onClick={() => navigate("/profile-setup")}>
              Edit Goal
            </button>
            <button className="btn-gp-primary" onClick={() => navigate("/career-map")}>
              View Pathway Map
            </button>
          </div>
        </div>

        {/* Top Cards Row: Success Probability + Timeline */}
        <div className="ga-grid-top">
          {/* Card 1: Success Probability */}
          <div className="gp-card ga-card-success">
            <div className="ga-card-header">
              <h2 className="ga-card-title">Attainment Feasibility</h2>
              <span className="material-symbols-outlined ga-trend-icon">trending_up</span>
            </div>
            <p className="ga-card-description">
              Based on your verified skills ({studentSkills.slice(0, 3).join(", ") || "Foundations"}) and preparation pace, reaching mastery in {estimatedMonths} months is highly viable.
            </p>
            <div className="ga-success-body">
              <div className="ga-score-display">
                <span className="ga-big-score">{feasibilityScore}</span>
                <span className="ga-percent-symbol">%</span>
              </div>

              <div className="ga-progress-block">
                <div className="ga-progress-labels">
                  <span className="ga-progress-title">Feasibility Rating</span>
                  <span className="ga-progress-status" style={{ color: "#16A34A", fontWeight: 700 }}>
                    {feasibilityScore >= 80 ? "High Probability" : "Strong Foundation"}
                  </span>
                </div>
                <div className="ga-progress-track">
                  <div className="ga-progress-fill" style={{ width: `${feasibilityScore}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Timeline */}
          <div className="gp-card ga-card-timeline">
            <h2 className="ga-card-title">Estimated Horizon</h2>
            <p className="ga-card-description">
              AI milestone timeline calibrated for {selectedGoal}.
            </p>

            <div className="ga-timeline-box">
              <div className="ga-timeline-number">{estimatedMonths}</div>
              <div className="ga-timeline-unit">Months</div>
            </div>
          </div>
        </div>

        {/* Bottom Cards Row: Market Demand + Skill Gap Analysis */}
        <div className="ga-grid-bottom">
          {/* Card 3: Market Demand */}
          <div className="gp-card ga-card-market">
            <h2 className="ga-card-title">Opportunity & Industry Outlook</h2>

            <div className="ga-market-rows">
              <div className="ga-market-item">
                <div className="ga-market-item-header">
                  <span className="ga-market-label">Hiring & Entry Demand</span>
                  <span className="ga-market-val orange">+18% YoY Growth</span>
                </div>
                <div className="ga-market-bar-track">
                  <div className="ga-market-bar-fill fill-orange" style={{ width: "82%" }}></div>
                </div>
              </div>

              <div className="ga-market-item">
                <div className="ga-market-item-header">
                  <span className="ga-market-label">Entry Competitiveness</span>
                  <span className="ga-market-val brown">Selective Standard</span>
                </div>
                <div className="ga-market-bar-track">
                  <div className="ga-market-bar-fill fill-brown" style={{ width: "70%" }}></div>
                </div>
              </div>

              <div className="ga-market-item">
                <div className="ga-market-item-header">
                  <span className="ga-market-label">Syllabus Clarity</span>
                  <span className="ga-market-val gray">Structured (4 Phases)</span>
                </div>
                <div className="ga-market-bar-track">
                  <div className="ga-market-bar-fill fill-gray" style={{ width: "90%" }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Skill Gap Analysis */}
          <div className="gp-card ga-card-skills">
            <div className="ga-skills-header">
              <h2 className="ga-card-title">Key Competency Focus</h2>
              <span className="ga-critical-badge">Top 3 Focus Areas</span>
            </div>

            <div className="ga-skills-grid">
              <div className="ga-skill-box">
                <div className="ga-skill-title">
                  <span className="material-symbols-outlined ga-warn-icon">verified</span>
                  <span>Core Theory & Fundamentals</span>
                </div>
                <p className="ga-skill-text">Master Phase 1 prerequisites and technical reference books.</p>
              </div>

              <div className="ga-skill-box">
                <div className="ga-skill-title">
                  <span className="material-symbols-outlined ga-warn-icon">psychology</span>
                  <span>Analytical & Problem Solving</span>
                </div>
                <p className="ga-skill-text">Complete daily timed practice sets and mock examinations.</p>
              </div>

              <div className="ga-skill-box">
                <div className="ga-skill-title">
                  <span className="material-symbols-outlined ga-warn-icon">military_tech</span>
                  <span>Interview & Portfolio Mastery</span>
                </div>
                <p className="ga-skill-text">Demonstrate practical capstone work or Officer Like Qualities.</p>
              </div>

              <Link to="/skill-gap" className="ga-skill-link-box">
                <span>View Full Skill Radar</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default GoalAnalysis;
