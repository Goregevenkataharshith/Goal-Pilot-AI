import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="gp-landing-footer">
      <div className="gp-footer-container">
        
        <div className="gp-footer-left">
          <div className="gp-footer-brand">
            <span className="material-symbols-outlined footer-spark">auto_awesome</span>
            <span className="footer-brand-text">GoalPilot AI</span>
          </div>
          <div className="gp-footer-copy">
            © {new Date().getFullYear()} GoalPilot AI. Accelerating student career trajectories.
          </div>
        </div>

        <div className="gp-footer-right">
          <Link to="/privacy" className="footer-link">Privacy Policy</Link>
          <Link to="/terms" className="footer-link">Terms of Service</Link>
          <Link to="/cookies" className="footer-link">Cookie Policy</Link>
          <Link to="/support" className="footer-link">Support & FAQs</Link>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
