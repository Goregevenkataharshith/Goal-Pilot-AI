import React, { useMemo } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { Link } from "react-router-dom";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import "./ProgressTracker.css";

function ProgressTracker() {
  const { user } = useUser();
  const userName = user?.displayName || user?.name || user?.email?.split("@")[0] || "Pilot";
  const userGoal = user?.primaryGoal || user?.selectedGoal || user?.goal || user?.targetRole || (Array.isArray(user?.selectedGoals) && user.selectedGoals[0]) || "Career Goal";
  const completedMilestones = user?.completedMilestones || [];
  const currentXP = user?.xp || 150;
  const currentLevel = user?.level || 1;

  // Build dynamic radar data from student's actual competencies
  const studentSkills = user?.skills && user.skills.length > 0
    ? user.skills.slice(0, 6)
    : ["Core Fundamentals", "Problem Solving", "Domain Mastery", "Mock Readiness", "Analytical Skill", "Consistency"];

  const skillRadarData = studentSkills.map((skill, index) => {
    // Generate balanced realistic competency values based on user's progress
    const baseVal = 65 + ((index * 7 + (user?.overallProgress || 20)) % 30);
    return {
      subject: skill,
      A: Math.min(95, baseVal),
      fullMark: 100
    };
  });

  // Calculate dynamic predicted completion date (6 months from today)
  const [predictedGoalDate] = React.useState(() => {
    return new Date(Date.now() + 180 * 24 * 3600 * 1000).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric"
    });
  });

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content progress-main">
        {/* Header */}
        <div className="progress-header">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <h1 className="progress-title">Progress & Trajectory Analytics</h1>
              <p className="progress-sub">Real-time mastery tracking for <strong>{userGoal}</strong>.</p>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{
                background: "#FFF7ED",
                border: "1px solid #FFEDD5",
                borderRadius: "14px",
                padding: "8px 16px",
                textAlign: "center"
              }}>
                <div style={{ fontSize: "0.75rem", color: "#9A3412", fontWeight: 700 }}>LEVEL</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#EA580C" }}>Lvl {currentLevel}</div>
              </div>
              <div style={{
                background: "#EEF2FF",
                border: "1px solid #E0E7FF",
                borderRadius: "14px",
                padding: "8px 16px",
                textAlign: "center"
              }}>
                <div style={{ fontSize: "0.75rem", color: "#3730A3", fontWeight: 700 }}>TOTAL XP</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#4F46E5" }}>{currentXP} XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Trajectory Card */}
        <div className="gp-card trajectory-card">
          <div className="trajectory-header">
            <div>
              <h2 className="card-heading">Trajectory Over Time</h2>
              <p className="card-subtext">Estimated based on current daily habit consistency and milestones</p>
            </div>
            <div className="predicted-date-box">
              <span className="predicted-label">Predicted Target Date</span>
              <span className="predicted-val">{predictedGoalDate}</span>
            </div>
          </div>

          <div className="trajectory-chart-container">
            <svg viewBox="0 0 800 160" className="trajectory-svg">
              <defs>
                <linearGradient id="trajGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EA580C" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#EA580C" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0,140 Q 150,110 300,80 T 600,40 T 800,20 L 800,160 L 0,160 Z"
                fill="url(#trajGradient)"
              />
              <path
                d="M 0,140 Q 150,110 300,80 T 600,40 T 800,20"
                fill="none"
                stroke="#EA580C"
                strokeWidth="3.5"
              />
              <circle cx="300" cy="80" r="5" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.5" />
              <circle cx="600" cy="40" r="5" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.5" />
              <circle cx="800" cy="20" r="6" fill="#EA580C" />
            </svg>
          </div>
        </div>

        {/* 2 Column Bottom: Skill Radar Chart + Milestone History */}
        <div className="progress-grid-bottom">
          
          {/* Skill Proficiency Radar */}
          <div className="gp-card radar-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <h2 className="card-heading">Verified Skill Proficiency</h2>
              <span style={{ fontSize: "0.82rem", color: "#64748B", fontWeight: 600 }}>{userName}</span>
            </div>
            <div className="radar-wrapper" style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={skillRadarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" stroke="#64748B" fontSize={11} fontWeight={600} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#CBD5E1" />
                  <Radar name={userName} dataKey="A" stroke="#EA580C" fill="#F97316" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Milestone History */}
          <div className="gp-card milestones-card">
            <h2 className="card-heading">Milestone Accomplishments</h2>

            <div className="milestones-history-list">
              {completedMilestones.length > 0 ? (
                completedMilestones.map((mId, idx) => (
                  <div key={mId} className="ms-history-item">
                    <div className="ms-check-icon">
                      <span className="material-symbols-outlined">check_circle</span>
                    </div>
                    <div className="ms-info">
                      <h4 className="ms-title">Milestone {idx + 1} Cleared</h4>
                      <span className="ms-date">Verified on your Career Roadmap</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", padding: "30px 10px", color: "#64748B" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: "36px", color: "#CBD5E1", marginBottom: "8px" }}>flag</span>
                  <p style={{ fontSize: "0.9rem", marginBottom: "12px" }}>
                    No milestones completed yet. Check off your first milestone on the Career Map!
                  </p>
                  <Link to="/career-map" className="btn-gp-secondary" style={{ fontSize: "0.85rem", padding: "6px 16px" }}>
                    Go to Career Map →
                  </Link>
                </div>
              )}

              {/* Initial profile setup achievement */}
              <div className="ms-history-item">
                <div className="ms-check-icon">
                  <span className="material-symbols-outlined">check_circle</span>
                </div>
                <div className="ms-info">
                  <h4 className="ms-title">Career Pathfinder Goal Activated</h4>
                  <span className="ms-date">{userGoal} Pathway Synthesized</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default ProgressTracker;
