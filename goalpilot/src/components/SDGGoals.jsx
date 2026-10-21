import React from "react";
import { FaGlobe, FaBookReader, FaBriefcase, FaHandHoldingHeart } from "react-icons/fa";
import "./SDGGoals.css";

function SDGGoals() {
  const sdgList = [
    {
      number: "SDG 4",
      title: "Quality Education",
      icon: <FaBookReader />,
      color: "sdg-red",
      description: "Democratizing access to high-quality, personalized AI career guidance and adaptive learning tools for students worldwide.",
      impact: "100% Free Core Assessment & Roadmaps"
    },
    {
      number: "SDG 8",
      title: "Decent Work & Economic Growth",
      icon: <FaBriefcase />,
      color: "sdg-burgundy",
      description: "Closing the gap between academic education and industry skill requirements, empowering graduates to secure sustainable tech careers.",
      impact: "94% Student Job Readiness Score"
    },
    {
      number: "SDG 10",
      title: "Reduced Inequalities",
      icon: <FaHandHoldingHeart />,
      color: "sdg-pink",
      description: "Providing equal opportunities for under-resourced students by offering AI mentorship that rivals expensive career counseling.",
      impact: "Accessible on any device"
    }
  ];

  return (
    <section id="sdg-goals" className="sdg-section">
      <div className="sdg-container">
        
        {/* Section Header */}
        <div className="sdg-header">
          <span className="badge badge-purple">
            <FaGlobe /> United Nations Alignment
          </span>
          <h2 className="section-title">
            Aligned with UN <span className="gradient-text">Sustainable Development Goals</span>
          </h2>
          <p className="section-subtitle">
            GoalPilot AI is built with a social mission—harnessing artificial intelligence to drive global educational equity and economic empowerment.
          </p>
        </div>

        {/* SDG Cards */}
        <div className="sdg-grid">
          {sdgList.map((sdg, index) => (
            <div key={index} className="sdg-card glass-card">
              <div className="sdg-card-top">
                <span className={`sdg-badge ${sdg.color}`}>{sdg.number}</span>
                <div className={`sdg-icon-circle ${sdg.color}`}>{sdg.icon}</div>
              </div>
              <h3 className="sdg-title">{sdg.title}</h3>
              <p className="sdg-desc">{sdg.description}</p>
              <div className="sdg-impact-pill">
                <strong>Global Impact:</strong> {sdg.impact}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default SDGGoals;
