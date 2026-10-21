import React, { useState } from "react";
import { 
  FaLaptop, 
  FaChartLine, 
  FaRoute, 
  FaChartPie, 
  FaBrain, 
  FaCheckCircle, 
  FaRocket,
  FaSearch,
  FaBell
} from "react-icons/fa";
import "./DashboardPreview.css";

function DashboardPreview() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <section id="dashboard-preview" className="dash-preview-section">
      <div className="dash-preview-container">
        
        {/* Section Title */}
        <div className="dash-preview-header">
          <span className="badge badge-purple">Interactive Live Interface</span>
          <h2 className="section-title">
            Explore the <span className="gradient-text">GoalPilot Dashboard</span>
          </h2>
          <p className="section-subtitle">
            Take a look inside the sleek glassmorphic dashboard built to streamline your entire career journey.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="preview-tab-controls">
          <button 
            className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <FaChartLine /> Main Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === "roadmap" ? "active" : ""}`}
            onClick={() => setActiveTab("roadmap")}
          >
            <FaRoute /> Personalized Roadmap
          </button>
          <button 
            className={`tab-btn ${activeTab === "skillgap" ? "active" : ""}`}
            onClick={() => setActiveTab("skillgap")}
          >
            <FaChartPie /> Skill Gap Radar
          </button>
        </div>

        {/* Large Laptop Mockup Frame */}
        <div className="laptop-mockup-frame">
          <div className="laptop-camera"></div>
          
          {/* Laptop Screen Content */}
          <div className="laptop-screen">
            
            {/* Top Mock Bar */}
            <div className="mock-topbar">
              <div className="mock-brand">
                <FaRocket className="mock-logo-icon" />
                <span>GoalPilot AI OS</span>
              </div>
              <div className="mock-search">
                <FaSearch className="search-ic" />
                <span>Search roadmaps, skills, resources...</span>
              </div>
              <div className="mock-user">
                <FaBell className="bell-ic" />
                <div className="user-avatar">AJ</div>
              </div>
            </div>

            {/* Main Screen Body */}
            <div className="mock-content-body">
              
              {activeTab === "overview" && (
                <div className="tab-view animate-fade-in">
                  <div className="view-grid-top">
                    <div className="view-card glass-subcard">
                      <span className="vcard-lbl">Target Role</span>
                      <h4 className="vcard-val">Full-Stack AI Engineer</h4>
                      <span className="vcard-tag green">94% Fit</span>
                    </div>
                    <div className="view-card glass-subcard">
                      <span className="vcard-lbl">Roadmap Completion</span>
                      <h4 className="vcard-val">68% Completed</h4>
                      <div className="mini-progress-bar"><div className="prog-fill" style={{ width: '68%' }}></div></div>
                    </div>
                    <div className="view-card glass-subcard">
                      <span className="vcard-lbl">15-Min Smart Check</span>
                      <h4 className="vcard-val">Next in 04:20</h4>
                      <span className="vcard-tag purple">Active Session</span>
                    </div>
                  </div>

                  <div className="view-main-banner glass-subcard">
                    <div className="banner-ai-header">
                      <FaBrain className="ai-ic" />
                      <span>AI Career Assistant Recommendation</span>
                    </div>
                    <p className="banner-msg">
                      "Great progress on React hooks! To reach senior level, complete the <strong>Next.js 14 Server Actions</strong> milestone on your roadmap."
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "roadmap" && (
                <div className="tab-view animate-fade-in">
                  <h3 className="tab-heading"><FaRoute /> Personalized Learning Pathway</h3>
                  <div className="roadmap-preview-list">
                    <div className="rm-step done">
                      <FaCheckCircle className="rm-icon-done" />
                      <div>
                        <h5>Milestone 1: Frontend Foundations</h5>
                        <p>HTML5, CSS Grid, Modern JS (ES6+), React 19 Components</p>
                      </div>
                      <span className="status-pill status-done">Completed</span>
                    </div>
                    <div className="rm-step active">
                      <FaRocket className="rm-icon-active" />
                      <div>
                        <h5>Milestone 2: AI & API Integration</h5>
                        <p>Express 5 Backend, MongoDB Schemas, Gemini AI API</p>
                      </div>
                      <span className="status-pill status-in-progress">In Progress</span>
                    </div>
                    <div className="rm-step upcoming">
                      <div className="rm-circle"></div>
                      <div>
                        <h5>Milestone 3: Cloud & MLOps Deployment</h5>
                        <p>Docker, Vercel, AWS ECS, CI/CD Pipeline</p>
                      </div>
                      <span className="status-pill status-locked">Upcoming</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "skillgap" && (
                <div className="tab-view animate-fade-in">
                  <h3 className="tab-heading"><FaChartPie /> Target Skill Gap Analysis</h3>
                  <div className="skill-bars-list">
                    <div className="skill-bar-item">
                      <div className="sb-header"><span>React & State Management</span><strong className="text-cyan">92% Match</strong></div>
                      <div className="sb-track"><div className="sb-fill cyan-fill" style={{ width: '92%' }}></div></div>
                    </div>
                    <div className="skill-bar-item">
                      <div className="sb-header"><span>Express & RESTful APIs</span><strong className="text-cyan">88% Match</strong></div>
                      <div className="sb-track"><div className="sb-fill cyan-fill" style={{ width: '88%' }}></div></div>
                    </div>
                    <div className="skill-bar-item">
                      <div className="sb-header"><span>Docker & Containerization</span><strong className="text-purple">54% Gap Needed</strong></div>
                      <div className="sb-track"><div className="sb-fill purple-fill" style={{ width: '54%' }}></div></div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
          
          {/* Laptop Base */}
          <div className="laptop-base">
            <div className="laptop-notch"></div>
          </div>

        </div>

      </div>
    </section>
  );
}

export default DashboardPreview;
