import React from "react";
import { SDG_GOALS } from "../services/mockData";
import { FaGraduationCap, FaChartLine, FaLightbulb, FaGlobe } from "react-icons/fa";
import "./About.css";

function About() {
  const getSdgIcon = (iconName) => {
    switch (iconName) {
      case "FaGraduationCap": return <FaGraduationCap />;
      case "FaChartLine": return <FaChartLine />;
      case "FaLightbulb": return <FaLightbulb />;
      default: return <FaGlobe />;
    }
  };

  return (
    <section id="about" className="about-section">
      <div className="about-container">
        
        {/* UN SDG Goals Alignment */}
        <div className="sdg-container">
          <div className="about-header text-center" style={{ marginBottom: "36px" }}>
            <span className="badge badge-cyan"><FaGlobe /> Global Impact</span>
            <h2 className="section-title">UN Sustainable Development Goals <span className="gradient-text-cyan">(SDG) Alignment</span></h2>
            <p className="section-subtitle">
              GoalPilot AI contributes to global sustainable development by empowering students with the right guidance, skills, and opportunities to build a better future.
            </p>
          </div>

          <div className="sdg-grid">
            {SDG_GOALS.map((sdg) => (
              <div key={sdg.number} className="sdg-card glass-card" style={{ borderTopColor: sdg.color }}>
                <div className="sdg-number-badge" style={{ backgroundColor: sdg.color }}>
                  SDG {sdg.number}
                </div>
                <div className="sdg-icon" style={{ color: sdg.color }}>
                  {getSdgIcon(sdg.icon)}
                </div>
                <h4 className="sdg-title">{sdg.title}</h4>
                <p className="sdg-desc">{sdg.description}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

export default About;
