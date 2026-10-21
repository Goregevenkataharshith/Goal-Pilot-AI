import React from "react";
import { Link } from "react-router-dom";
import { 
  FaUserAstronaut, 
  FaRoute, 
  FaBrain, 
  FaBriefcase, 
  FaArrowRight,
  FaCheck
} from "react-icons/fa";
import "./HowItWorks.css";

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Step 1: Take AI Career Assessment",
      subtitle: "Discover your true fit",
      description: "Answer interactive questions about your technical interests, academic strengths, and career aspirations. Our AI evaluates market trends and matches you with top career paths.",
      icon: <FaUserAstronaut />,
      color: "step-blue",
      highlights: ["Skill & Interest Matrix", "94%+ Match Accuracy", "Instant Role Recommendations"]
    },
    {
      number: "02",
      title: "Step 2: Generate AI Roadmap",
      subtitle: "Your step-by-step masterplan",
      description: "GoalPilot creates a personalized milestone roadmap tailored to your target job, listing required core skills, recommended courses, and real-world project assignments.",
      icon: <FaRoute />,
      color: "step-purple",
      highlights: ["Custom Milestones", "Visual Progress Trackers", "Industry Curated Resources"]
    },
    {
      number: "03",
      title: "Step 3: Smart Learning & 15-Min Checks",
      subtitle: "Verify real comprehension",
      description: "Study with AI PDF summaries and smart flashcards. During learning sessions, 15-minute periodic checks verify concept retention and automatically suggest prerequisite refreshers.",
      icon: <FaBrain />,
      color: "step-cyan",
      highlights: ["AI Document Summaries", "15-Min Smart Quizzes", "Adaptive Prerequisite Fixes"]
    },
    {
      number: "04",
      title: "Step 4: Launch Opportunities & Get Hired",
      subtitle: "Launch into the industry",
      description: "Match your verified skill profile with tailored internship openings, entry-level positions, hackathons, and certifications to launch your career.",
      icon: <FaBriefcase />,
      color: "step-green",
      highlights: ["Personalized Job Matches", "Real-Time Skill Match", "Curated Opportunity Feed"]
    }
  ];

  return (
    <section id="how-it-works" className="how-section">
      <div className="how-container">
        
        {/* Section Header */}
        <div className="how-header">
          <span className="badge badge-blue">Simple 4-Step Process</span>
          <h2 className="section-title">
            How <span className="gradient-text">GoalPilot AI</span> Navigates Your Career
          </h2>
          <p className="section-subtitle">
            From your very first assessment to tracking your learning career path, GoalPilot acts as your 24/7 AI career co-pilot.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="steps-grid">
          {steps.map((step, idx) => (
            <div key={idx} className="step-card glass-card">
              <div className="step-top-row">
                <span className={`step-badge ${step.color}`}>{step.number}</span>
                <div className={`step-icon-box ${step.color}`}>{step.icon}</div>
              </div>
              
              <span className="step-subtitle">{step.subtitle}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>

              <ul className="step-highlights">
                {step.highlights.map((h, hIdx) => (
                  <li key={hIdx}>
                    <FaCheck className="check-bullet" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA Bottom Banner */}
        <div className="how-cta-banner glass-card">
          <div className="cta-text">
            <h3>Ready to start your AI-guided journey?</h3>
            <p>Takes less than 3 minutes to complete your initial career assessment.</p>
          </div>
          <Link to="/assessment" className="btn-primary cta-btn">
            Start Free Assessment <FaArrowRight />
          </Link>
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;
