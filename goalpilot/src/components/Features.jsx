import React from "react";
import "./Features.css";

function Features() {
  const featureCards = [
    {
      icon: "alt_route",
      title: "AI Roadmap Generation",
      description: "Input your destination, and our AI constructs a dynamic, step-by-step pathway optimized for your current skill set."
    },
    {
      icon: "handshake",
      title: "Semantic Mentor Matching",
      description: "Connect with vetted experts whose experience graphs perfectly align with your specific bottlenecks."
    },
    {
      icon: "monitoring",
      title: "Velocity Progress Tracking",
      description: "Visualize your momentum. Our dashboard analyzes your completion rates to forecast milestone achievements."
    }
  ];

  return (
    <section className="gp-features-section">
      <div className="gp-features-container">
        
        <div className="gp-features-header">
          <h2 className="gp-features-title">Intelligent Acceleration</h2>
          <p className="gp-features-sub">
            Precision tools designed to eliminate friction between your ambition and execution.
          </p>
        </div>

        <div className="gp-features-grid">
          {featureCards.map((card, idx) => (
            <div key={idx} className="gp-card gp-feature-card">
              <div className="gp-feat-icon-box">
                <span className="material-symbols-outlined feat-ic">{card.icon}</span>
              </div>
              <h3 className="gp-feat-title">{card.title}</h3>
              <p className="gp-feat-desc">{card.description}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Features;
