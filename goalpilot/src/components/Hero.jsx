import React from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import "./hero.css";

function Hero() {
  const navigate = useNavigate();
  const { isAuthenticated } = useUser();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/signin?redirect=/dashboard");
    }
  };

  const handleLearnMore = () => {
    const previewEl = document.getElementById("dashboard-preview");
    if (previewEl) {
      previewEl.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(isAuthenticated ? "/career-map" : "/signin?redirect=/career-map");
    }
  };

  return (
    <section className="gp-hero-section">
      <div className="gp-hero-container">
        
        {/* Left Column Text */}
        <div className="gp-hero-left">
          <div className="gp-hero-kicker">
            <span className="material-symbols-outlined kicker-spark">auto_awesome</span>
            <span>AI-POWERED GOAL ATTAINMENT</span>
          </div>

          <h1 className="gp-hero-heading">
            Turn Your Goals Into <span className="gp-hero-emphasis">Mastery</span> with AI
          </h1>

          <p className="gp-hero-subtext">
            GoalPilot AI acts as your personal cognitive co-pilot, structuring your ambitions into actionable pathways, connecting you with optimal mentors, and tracking your velocity toward success.
          </p>

          <div className="gp-hero-buttons">
            <button className="btn-gp-primary gp-hero-btn-primary" onClick={handleGetStarted}>
              {isAuthenticated ? "Go to Dashboard" : "Get Started"}
            </button>
            <button className="btn-gp-secondary gp-hero-btn-secondary" onClick={handleLearnMore}>
              Learn More
            </button>
          </div>
        </div>

        {/* Right Column Visual Mockup */}
        <div className="gp-hero-right">
          <div className="gp-hero-preview-frame">
            {/* Simulated Brain AI Dashboard Graphic */}
            <div className="gp-brain-visual-container">
              <div className="gp-brain-glow-circle"></div>
              
              {/* Graphic Mockup Cards */}
              <div className="gp-mockup-card-top">
                <div className="mockup-header-line">
                  <span className="material-symbols-outlined mock-icon">psychology</span>
                  <span className="mock-title">GoalPilot AI • Home</span>
                  <span className="mock-search">🔍 Search...</span>
                </div>

                <div className="mockup-body-row">
                  <div className="mockup-pill-box">
                    <span className="mock-pill-val">85%</span>
                    <span className="mock-pill-lbl">Project Atlas</span>
                  </div>
                  <div className="mockup-pill-box">
                    <span className="mock-pill-val">60%</span>
                    <span className="mock-pill-lbl">Market Strategy</span>
                  </div>
                  <div className="mockup-pill-box">
                    <span className="mock-pill-val">45%</span>
                    <span className="mock-pill-lbl">Team Growth</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Hero;