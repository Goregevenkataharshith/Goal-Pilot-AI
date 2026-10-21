import React, { useState } from "react";
import { FAQ_ITEMS } from "../services/mockData";
import { FaChevronDown, FaQuestionCircle } from "react-icons/fa";
import "./FAQ.css";

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="faq-section">
      <div className="faq-container">
        
        <div className="faq-header text-center">
          <span className="badge badge-purple"><FaQuestionCircle /> Clear Answers</span>
          <h2 className="section-title">Frequently Asked <span className="gradient-text">Questions</span></h2>
          <p className="section-subtitle">
            Got questions about how GoalPilot AI helps you build your career roadmap and master skills? We've got answers.
          </p>
        </div>

        <div className="faq-accordion">
          {FAQ_ITEMS.map((item, index) => (
            <div 
              key={index} 
              className={`faq-item glass-card ${openIndex === index ? "active" : ""}`}
              onClick={() => toggleAccordion(index)}
            >
              <div className="faq-question">
                <h4>{item.question}</h4>
                <FaChevronDown className={`chevron-icon ${openIndex === index ? "rotate" : ""}`} />
              </div>

              {openIndex === index && (
                <div className="faq-answer animate-fade-in">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default FAQ;
