import React from "react";
import { 
  FaTrophy, 
  FaChartLine, 
  FaUserShield, 
  FaCompass, 
  FaFire,
  FaCheckCircle 
} from "react-icons/fa";
import "./ExpectedOutcomes.css";

function ExpectedOutcomes() {
  const outcomes = [
    {
      icon: <FaTrophy />,
      color: "outcome-indigo",
      title: "1. Higher Goal Achievement",
      tag: "Structured Execution",
      provisions: ["AI Personalized Roadmap", "Goal Tracking", "Daily, Weekly & Monthly Plans", "Real-Time Milestone Progress"],
      result: "Students achieve goals faster through structured, accountable daily planning."
    },
    {
      icon: <FaChartLine />,
      color: "outcome-purple",
      title: "2. Improved Skills & Productivity",
      tag: "Smart Learning",
      provisions: ["Personalized Learning Hub", "AI Document Summaries", "Quiz Generator", "Practice Exam Questions"],
      result: "Students continuously sharpen core skills and boost study productivity."
    },
    {
      icon: <FaUserShield />,
      color: "outcome-cyan",
      title: "3. Better Career Readiness",
      tag: "Exam & Industry Ready",
      provisions: ["Syllabus Breakdown", "Required Skill Matrix", "Exam Strategy", "Mock Test Benchmarks"],
      result: "Students become 100% prepared for civil services, defense exams, engineering, or medical entry."
    },
    {
      icon: <FaCompass />,
      color: "outcome-emerald",
      title: "4. Clear Career Decisions",
      tag: "Confidence & Clarity",
      provisions: ["Interest & Personality Tests", "Skill Analysis", "AI Goal Recommendation", "AI Career Explanation"],
      result: "Students confidently choose and commit to the right career path without confusion."
    },
    {
      icon: <FaFire />,
      color: "outcome-amber",
      title: "5. Increased Motivation & Confidence",
      tag: "Gamified Growth",
      provisions: ["Learning Streaks", "Gamified XP & Level System", "Achievement Badges", "Performance Analytics"],
      result: "Students stay highly motivated and consistent throughout their preparation journey."
    }
  ];

  return (
    <section id="outcomes" className="outcomes-section">
      <div className="outcomes-container">
        
        {/* Section Title */}
        <div className="outcomes-header text-center">
          <span className="badge badge-cyan">Mandatory Value Delivery</span>
          <h2 className="section-title">
            Expected Outcomes of <span className="gradient-text">GoalPilot AI</span>
          </h2>
          <p className="section-subtitle">
            Our platform is built to deliver tangible, high-impact results for every student navigating their dream career.
          </p>
        </div>

        {/* Outcomes Grid */}
        <div className="outcomes-grid">
          {outcomes.map((item, idx) => (
            <div key={idx} className="outcome-card glass-card">
              <div className="outcome-top">
                <div className={`outcome-icon-box ${item.color}`}>{item.icon}</div>
                <span className="outcome-tag">{item.tag}</span>
              </div>

              <h3 className="outcome-title">{item.title}</h3>
              
              <div className="outcome-provisions">
                <span className="prov-heading">What GoalPilot Provides:</span>
                <ul>
                  {item.provisions.map((p, pIdx) => (
                    <li key={pIdx}>
                      <FaCheckCircle className="check-ic" /> {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="outcome-result-box">
                <strong>Expected Result:</strong> {item.result}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default ExpectedOutcomes;
