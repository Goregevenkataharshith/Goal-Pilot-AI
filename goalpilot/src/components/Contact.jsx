import React, { useState } from "react";
import { FaEnvelope, FaPaperPlane, FaUser, FaCommentAlt, FaCheckCircle } from "react-icons/fa";
import "./Contact.css";

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "Career Assessment Query",
    message: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", subject: "Career Assessment Query", message: "" });
    }, 4000);
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        
        <div className="contact-header text-center">
          <span className="badge badge-cyan"><FaEnvelope /> Reach Out</span>
          <h2 className="section-title">Get in Touch with <span className="gradient-text-cyan">GoalPilot AI Team</span></h2>
          <p className="section-subtitle">
            Have questions about institutional integration, feature access, or student support? Drop us a message!
          </p>
        </div>

        <div className="contact-card glass-card">
          {submitted ? (
            <div className="contact-success-state animate-fade-in">
              <FaCheckCircle className="success-icon" />
              <h3>Thank You for Contacting Us!</h3>
              <p>Your message has been received by the GoalPilot AI student support team. We will respond to your registered email address within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="input-group">
                  <label><FaUser /> Your Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Alex Morgan"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label><FaEnvelope /> Email Address</label>
                  <input 
                    type="email" 
                    placeholder="alex@college.edu"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label><FaCommentAlt /> Topic / Inquiry</label>
                <select 
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                >
                  <option>Career Assessment & AI Recommendation</option>
                  <option>15-Min Understanding Check Integration</option>
                  <option>External Platform Sync (Coursera/Udemy/LeetCode)</option>
                  <option>College / Departmental Partnership</option>
                  <option>General Feedback</option>
                </select>
              </div>

              <div className="input-group">
                <label><FaCommentAlt /> Message</label>
                <textarea 
                  rows="4"
                  placeholder="Type your message or request details..."
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn-primary submit-btn">
                <FaPaperPlane /> Send Message
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
}

export default Contact;
