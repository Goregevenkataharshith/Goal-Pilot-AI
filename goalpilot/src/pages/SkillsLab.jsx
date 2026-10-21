import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { auth } from "../config/firebase";
import "./SkillsLab.css";

function SkillsLab() {
  const { 
    user, 
    firebaseUser, 
    profileLoading, 
    isLoadingSkills, 
    addSkill, 
    removeSkill, 
    updateUserSkills, 
    getSkillName 
  } = useUser();

  const [newSkillInput, setNewSkillInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const uid = auth.currentUser?.uid || firebaseUser?.uid || user?.uid;
  const rawSkills = Array.isArray(user?.skills) ? user.skills : [];
  const skills = rawSkills.filter(s => {
    const name = getSkillName(s);
    return name && name.toLowerCase() !== "no skills yet" && name.toLowerCase() !== "none";
  });

  const isLoading = profileLoading || isLoadingSkills;
  const selectedGoal = user?.primaryGoal || user?.selectedGoal || user?.targetRole || "Career Aspirant";

  // Debug logging as required
  useEffect(() => {
    if (uid) {
      console.log("Authenticated UID:", uid);
      console.log("Loaded skills:", skills);
    }
  }, [uid, skills]);

  const handleAdd = async (e) => {
    if (e) e.preventDefault();
    setInputError("");
    const trimmed = newSkillInput.trim();
    if (!trimmed) {
      setInputError("Please enter a skill name.");
      return;
    }

    // Check duplicate
    const alreadyExists = skills.some(
      s => getSkillName(s).toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      setInputError(`"${trimmed}" is already in your skills list.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await addSkill(trimmed);
      setNewSkillInput("");
      setSuccessToast(`"${trimmed}" added successfully!`);
      setTimeout(() => setSuccessToast(""), 3000);
    } catch (err) {
      console.error("Error adding skill:", err);
      setInputError("Failed to save skill. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickAdd = async (quickSkill) => {
    setInputError("");
    const alreadyExists = skills.some(
      s => getSkillName(s).toLowerCase() === quickSkill.toLowerCase()
    );
    if (alreadyExists) return;

    try {
      await addSkill(quickSkill);
      setSuccessToast(`"${quickSkill}" added!`);
      setTimeout(() => setSuccessToast(""), 2500);
    } catch (err) {
      console.error("Quick add skill error:", err);
    }
  };

  const handleRemove = async (skillToRemove) => {
    const skillName = getSkillName(skillToRemove);
    try {
      await removeSkill(skillToRemove);
      setSuccessToast(`"${skillName}" removed.`);
      setTimeout(() => setSuccessToast(""), 2500);
    } catch (err) {
      console.error("Error removing skill:", err);
    }
  };

  const handleResetToNoSkills = async () => {
    if (window.confirm("Are you sure you want to clear all skills and start from scratch?")) {
      try {
        await updateUserSkills([]);
        setSuccessToast("Skills reset to none.");
        setTimeout(() => setSuccessToast(""), 3000);
      } catch (err) {
        console.error("Error resetting skills:", err);
      }
    }
  };

  // Curated recommendations based on common roles
  const quickRecommendations = [
    "JavaScript",
    "React",
    "Python",
    "SQL",
    "Data Structures",
    "Git & GitHub",
    "Problem Solving",
    "Aptitude & Reasoning",
    "TypeScript",
    "Node.js",
    "Communication"
  ].filter(qs => !skills.some(s => getSkillName(s).toLowerCase() === qs.toLowerCase())).slice(0, 6);

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content skills-page-main">
        {/* Header */}
        <div className="skills-header-row">
          <div className="skills-badge-kicker">
            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>verified</span>
            <span>Skill Mastery & Verification</span>
          </div>
          <h1 className="skills-title">Skills & Competencies</h1>
          <p className="skills-subtitle">
            Manage your verified skills and foundational knowledge for <strong>{selectedGoal}</strong>.
          </p>
        </div>

        {/* Success Alert Toast */}
        {successToast && (
          <div style={{
            background: "#F0FDF4",
            color: "#166534",
            border: "1px solid #BBF7D0",
            padding: "10px 16px",
            borderRadius: "10px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.9rem",
            fontWeight: 600
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>check_circle</span>
            <span>{successToast}</span>
          </div>
        )}

        {/* Main Card: Declared Skills */}
        <div className="skills-card">
          <div className="skills-card-header">
            <h2 className="skills-card-title">
              <span className="material-symbols-outlined" style={{ color: "#EA580C" }}>psychology</span>
              <span>Your Declared Skills</span>
              {!isLoading && (
                <span className="skills-count-pill">{skills.length}</span>
              )}
            </h2>

            {skills.length > 0 && !isLoading && (
              <button
                type="button"
                onClick={handleResetToNoSkills}
                style={{
                  background: "none",
                  border: "1px dashed #CBD5E1",
                  color: "#64748B",
                  borderRadius: "999px",
                  padding: "4px 12px",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  fontWeight: 600
                }}
              >
                Clear all (Reset to 0)
              </button>
            )}
          </div>

          {/* 1. Loading State */}
          {isLoading && (
            <div className="skills-loading-container">
              <span className="material-symbols-outlined spinning">sync</span>
              <span>Loading skills...</span>
            </div>
          )}

          {/* 2. Empty State */}
          {!isLoading && skills.length === 0 && (
            <div className="skills-empty-container">
              <span className="material-symbols-outlined skills-empty-icon">school</span>
              <h3 className="no-skills-msg">No skills added yet</h3>
              <p className="no-skills-sub">
                You haven't declared any technical or aptitude skills yet. Add your current skills below or select from quick recommendations to calibrate your personalized roadmap.
              </p>
            </div>
          )}

          {/* 3. Declared Skills Grid */}
          {!isLoading && skills.length > 0 && (
            <div className="skills-tags-grid">
              {skills.map((skill, idx) => {
                const name = getSkillName(skill);
                return (
                  <div key={`${name}-${idx}`} className="skill-chip">
                    <span className="skill-check">✓</span>
                    <span className="skill-text">{name}</span>
                    <button
                      type="button"
                      className="skill-remove-btn"
                      onClick={() => handleRemove(skill)}
                      title={`Remove ${name}`}
                      aria-label={`Remove ${name}`}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Skill Input Form */}
          <div className="skills-input-box">
            <form onSubmit={handleAdd} className="skills-input-row">
              <input
                type="text"
                className="skills-text-input"
                placeholder="Add a new skill (e.g. JavaScript, React, Python)..."
                value={newSkillInput}
                onChange={(e) => {
                  setNewSkillInput(e.target.value);
                  if (inputError) setInputError("");
                }}
                disabled={isLoading}
              />
              <button
                type="submit"
                className="skills-add-btn"
                disabled={isSubmitting || isLoading || !newSkillInput.trim()}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
                <span>{isSubmitting ? "Saving..." : "Add Skill"}</span>
              </button>
            </form>

            {inputError && (
              <div className="skills-error-msg">{inputError}</div>
            )}

            {/* Quick Add Recommendations */}
            {quickRecommendations.length > 0 && (
              <div className="skills-quick-add">
                <span className="quick-add-label">Quick Add:</span>
                {quickRecommendations.map((qs) => (
                  <button
                    key={qs}
                    type="button"
                    className="quick-add-pill"
                    onClick={() => handleQuickAdd(qs)}
                    disabled={isLoading}
                  >
                    + {qs}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Next Steps Grid */}
        <div className="skills-next-steps">
          <Link to="/skill-gap" className="skills-next-box">
            <div className="skills-next-info">
              <h4>Skill Gap Analysis</h4>
              <p>Compare your declared skills against industry benchmark requirements.</p>
            </div>
            <span className="material-symbols-outlined skills-next-arrow">arrow_forward</span>
          </Link>

          <Link to="/career-map" className="skills-next-box">
            <div className="skills-next-info">
              <h4>Career Roadmap</h4>
              <p>Follow structured milestones tailored to your target goal and experience level.</p>
            </div>
            <span className="material-symbols-outlined skills-next-arrow">arrow_forward</span>
          </Link>
        </div>
      </main>
    </div>
  );
}

export default SkillsLab;
