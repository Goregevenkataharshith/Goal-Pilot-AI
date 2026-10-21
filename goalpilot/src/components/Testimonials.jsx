import React from "react";
import { TESTIMONIALS } from "../services/mockData";
import { FaStar, FaQuoteLeft } from "react-icons/fa";
import "./Testimonials.css";

function Testimonials() {
  return (
    <section id="testimonials" className="testimonials-section">
      <div className="testimonials-container">
        
        <div className="testimonials-header text-center">
          <span className="badge badge-blue">Student Success Stories</span>
          <h2 className="section-title">Loved by Students & <span className="gradient-text">Future Engineers</span></h2>
          <p className="section-subtitle">
            See how GoalPilot AI has transformed student learning, career roadmap clarity, and job placement readiness.
          </p>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((item, index) => (
            <div key={index} className="testimonial-card glass-card">
              <FaQuoteLeft className="quote-icon" />
              <p className="testimonial-quote">"{item.quote}"</p>
              
              <div className="rating-stars">
                {[...Array(item.rating)].map((_, i) => (
                  <FaStar key={i} className="star-icon" />
                ))}
              </div>

              <div className="user-profile-row">
                <img src={item.avatar} alt={item.name} className="user-avatar" />
                <div>
                  <h4 className="user-name">{item.name}</h4>
                  <span className="user-role">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Testimonials;
