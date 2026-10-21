import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { generateMultiGoalRoadmap } from "../utils/roadmapGenerator";
import { 
  saveUserRoadmapToFirestore, 
  saveUserProfileToFirestore, 
  saveCustomGoalToFirestore,
  normalizeGoalsObject 
} from "../services/firebaseService";
import { fetchAICareerRoadmap } from "../services/api";
import GoalSelectionEngine from "../components/GoalSelectionEngine";
import "./Onboarding.css";

const POPULAR_SKILLS = [
  "Python", "C++", "Java", "JavaScript", "React", "Data Structures & Algorithms",
  "SQL", "Git & GitHub", "Problem Solving", "Logical Reasoning", "Quantitative Aptitude",
  "English Communication", "Public Speaking", "Analytical Thinking"
];

const POPULAR_INTERESTS = [
  "Artificial Intelligence & Machine Learning", "Defence & Military Services (Navy/Army/Air Force)",
  "Full Stack Web Development", "Civil Services & Administration (UPSC/State PSC)",
  "Data Science & Analytics", "Cybersecurity & Ethical Hacking", "Cloud Computing & DevOps",
  "Banking & Government Exams", "Product & UI/UX Design", "Competitive Programming"
];

function Onboarding() {
  const navigate = useNavigate();
  const { 
    user, 
    firebaseUser, 
    profileLoading, 
    loadingAuth,
    isLoadingSkills, 
    addSkill: ctxAddSkill, 
    removeSkill: ctxRemoveSkill, 
    updateUserSkills, 
    getSkillName, 
    updateUserData 
  } = useUser();

  const hasExistingName = Boolean(user?.fullName || user?.name || user?.displayName);
  const hasExistingSkillsOrInterests = Boolean(
    (Array.isArray(user?.skills) && user.skills.length > 0) ||
    (Array.isArray(user?.interests) && user.interests.length > 0)
  );

  const [step, setStep] = useState(hasExistingName ? (hasExistingSkillsOrInterests ? 3 : 2) : 1);
  const [name, setName] = useState(
    user?.fullName || user?.displayName || user?.name || firebaseUser?.displayName || ""
  );
  const [degree, setDegree] = useState(user?.education?.degree || "B.Tech / B.E.");
  const [institution, setInstitution] = useState(user?.education?.institution || "");
  const [yearOfStudy, setYearOfStudy] = useState(user?.education?.year || "3rd Year");

  // Skills & Interests
  const [noSkillsYet, setNoSkillsYet] = useState(Array.isArray(user?.skills) && user.skills.length === 0);
  const [skills, setSkills] = useState(
    Array.isArray(user?.skills) ? user.skills.filter(s => s && s.toLowerCase() !== "no skills yet") : []
  );
  const [newSkillInput, setNewSkillInput] = useState("");
  const [interests, setInterests] = useState(
    Array.isArray(user?.interests) && user.interests.length > 0 ? user.interests : ["Artificial Intelligence & Machine Learning"]
  );
  const [newInterestInput, setNewInterestInput] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("");

  // Only redirect if user has genuinely completed onboarding or has an established goal
  useEffect(() => {
    if (profileLoading || loadingAuth) return;
    const goal = (
      user?.goals?.primary ||
      user?.primaryGoal ||
      user?.selectedGoal ||
      user?.goal ||
      user?.targetRole ||
      ""
    ).trim();

    const hasGoal = Boolean(
      goal &&
      goal.toLowerCase() !== "career pathfinder" &&
      goal.toLowerCase() !== "career goal"
    );

    if (hasGoal) {
      console.log(`[ROUTER] Existing user detected in Onboarding with goal "${goal}" → Redirecting to Dashboard`);
      navigate("/dashboard", { replace: true });
    }
  }, [user, profileLoading, loadingAuth, navigate]);

  // Adjust step dynamically if user data finishes loading after mount
  useEffect(() => {
    if (user) {
      if (user.fullName && !name) {
        setName(user.fullName);
      }
      if (Array.isArray(user.skills) && user.skills.length > 0 && skills.length === 0) {
        const clean = user.skills.map(s => getSkillName(s)).filter(Boolean);
        setSkills(clean);
        setNoSkillsYet(false);
      }
      if (step === 1 && (user.fullName || user.displayName)) {
        setStep(hasExistingSkillsOrInterests ? 3 : 2);
      }
    }
  }, [user]);

  const handleStep1Next = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    setErrorMsg("");
    setStep(2);
  };

  const handleStep2Next = (e) => {
    e.preventDefault();
    if (skills.length === 0 && !noSkillsYet) {
      setErrorMsg("Please add at least one current skill or select 'No skills yet' if starting from scratch.");
      return;
    }
    if (interests.length === 0) {
      setErrorMsg("Please select at least one area of interest.");
      return;
    }
    setErrorMsg("");
    setStep(3);
  };

  const handleSelectNoSkills = async () => {
    setNoSkillsYet(true);
    setSkills([]);
    setErrorMsg("");
    if (firebaseUser?.uid || user?.uid) {
      try {
        await updateUserSkills([]);
      } catch (err) {
        console.error("Onboarding reset skills error:", err);
      }
    }
  };

  const addSkill = async (skillText) => {
    const trimmed = (skillText || "").trim();
    if (!trimmed) return;
    const exists = skills.some(s => getSkillName(s).toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setNewSkillInput("");
      return;
    }

    setSkills(prev => [...prev, trimmed]);
    setNoSkillsYet(false);
    setNewSkillInput("");

    if (firebaseUser?.uid || user?.uid) {
      try {
        await ctxAddSkill(trimmed);
      } catch (err) {
        console.error("Onboarding addSkill error:", err);
      }
    }
  };

  const removeSkill = async (skillToRemove) => {
    const target = getSkillName(skillToRemove).toLowerCase();
    setSkills(prev => prev.filter(s => getSkillName(s).toLowerCase() !== target));
    if (firebaseUser?.uid || user?.uid) {
      try {
        await ctxRemoveSkill(skillToRemove);
      } catch (err) {
        console.error("Onboarding removeSkill error:", err);
      }
    }
  };

  const toggleInterest = (interestItem) => {
    if (interests.includes(interestItem)) {
      setInterests(prev => prev.filter(i => i !== interestItem));
    } else {
      setInterests(prev => [...prev, interestItem]);
    }
  };

  const addCustomInterest = (e) => {
    if (e) e.preventDefault();
    const trimmed = newInterestInput.trim();
    if (trimmed && !interests.includes(trimmed)) {
      setInterests(prev => [...prev, trimmed]);
    }
    setNewInterestInput("");
  };

  const handleEngineSave = async (selectedGoals, primaryGoal, userGoalsData, directCustomGoalData = null) => {
    const uid = firebaseUser?.uid || user?.uid;
    if (!uid) {
      setErrorMsg("Authentication session expired. Please sign in again.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setLoadingStatus("Saving profile and synthesizing your AI Masterplan...");

    try {
      const secondaryGoals = selectedGoals.filter(g => g !== primaryGoal);
      const cleanSkills = noSkillsYet ? [] : skills;

      // 1. Build updated user profile
      const updatedProfile = {
        uid: uid,
        fullName: name.trim(),
        displayName: name.trim(),
        name: name.trim(),
        email: firebaseUser?.email || user?.email || "",
        education: {
          degree,
          institution: institution.trim() || "College / University",
          year: yearOfStudy
        },
        skills: cleanSkills,
        interests,
        goals: normalizeGoalsObject(user?.goals || {}, primaryGoal, selectedGoals, secondaryGoals),
        primaryGoal: primaryGoal,
        secondaryGoals: secondaryGoals,
        selectedGoal: primaryGoal,
        selectedGoals: selectedGoals,
        userGoalsData: userGoalsData,
        targetRole: primaryGoal,
        isCustom: Boolean(directCustomGoalData || userGoalsData.some(g => g.isCustom)),
        customGoal: primaryGoal,
        customGoalDetails: directCustomGoalData || userGoalsData.find(g => g.isCustom)?.customGoalDetails || null,
        description: directCustomGoalData?.description || "",
        currentLevel: directCustomGoalData?.currentLevel || "Beginner",
        targetDate: directCustomGoalData?.targetDate || null,
        dailyAvailableMinutes: directCustomGoalData?.dailyAvailableMinutes || 60,
        currentProgress: directCustomGoalData?.currentProgress || "Starting out",
        streakDays: user?.streakDays || 1,
        xp: user?.xp || 150,
        level: user?.level || 1,
        completedMilestones: user?.completedMilestones || [],
        completedTasks: user?.completedTasks || [],
        overallProgress: user?.overallProgress || 0,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      // 2. Save profile to Firestore - MUST succeed before proceeding (Requirement 13)
      await saveUserProfileToFirestore(uid, updatedProfile);

      // Save any custom goals to Firestore subcollection users/{uid}/goals/{goalId}
      const customItems = userGoalsData.filter(g => g.isCustom || g.customGoalDetails);
      for (const item of customItems) {
        const customPayload = item.customGoalDetails || {
          title: item.title,
          description: item.smartDetails?.description || "",
          currentLevel: item.smartDetails?.currentLevel || "Beginner",
          dailyAvailableMinutes: item.smartDetails?.dailyAvailableMinutes || 60,
          isPrimary: item.title === primaryGoal
        };
        await saveCustomGoalToFirestore(uid, customPayload);
      }

      if (directCustomGoalData) {
        await saveCustomGoalToFirestore(uid, directCustomGoalData);
      }

      // 3. Generate AI Roadmap for all goals
      let generatedRoadmap = null;
      try {
        setLoadingStatus("Gemini AI is generating your personalized roadmap covering all goals...");
        generatedRoadmap = await fetchAICareerRoadmap(updatedProfile);
      } catch (aiErr) {
        console.warn("AI Roadmap generation fallback:", aiErr.message);
        generatedRoadmap = generateMultiGoalRoadmap(primaryGoal, secondaryGoals);
      }

      // 4. Save Generated Roadmap to Firestore
      await saveUserRoadmapToFirestore(uid, generatedRoadmap, primaryGoal);

      // 5. Update local React state & cache
      await updateUserData(updatedProfile);

      // 6. Navigate to Dashboard
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Onboarding submission error:", err);
      setErrorMsg("Failed to save your profile. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
      setLoadingStatus("");
    }
  };

  return (
    <div className="onboarding-page-wrapper">
      <div className="onboarding-card" style={{ maxWidth: step === 3 ? "1200px" : "680px" }}>
        
        {/* Brand Header */}
        <div className="onboarding-header">
          <div className="onboarding-logo">
            <span className="material-symbols-outlined onboarding-spark">auto_awesome</span>
            <span className="onboarding-logo-text">GoalPilot <span className="onboarding-logo-ai">AI</span></span>
          </div>
          <h2 className="onboarding-title">
            {step === 1 && "Personalize Your Academic Profile"}
            {step === 2 && "Your Skills & Focus Interests"}
            {step === 3 && "Select Your Career & Mastery Goal"}
          </h2>
          <p className="onboarding-subtitle">
            {step === 1 && "Tell us about your background so GoalPilot AI can tailor preparation difficulty and milestones."}
            {step === 2 && "Input your current competencies so we can identify skill gaps and accelerate your roadmap."}
            {step === 3 && "Search or browse 300+ goals across defence, tech, civil services, exams, and personal mastery."}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="onboarding-step-indicator">
          <div className={`step-dot ${step >= 1 ? "active" : ""}`} title="Step 1: Academic Profile"></div>
          <div className={`step-dot ${step >= 2 ? "active" : ""}`} title="Step 2: Skills & Interests"></div>
          <div className={`step-dot ${step === 3 ? "active" : ""}`} title="Step 3: Goal Selection"></div>
        </div>

        {errorMsg && <div className="onboarding-error-alert">{errorMsg}</div>}
        {loadingStatus && (
          <div style={{ background: "#FFF7ED", border: "1px solid #FFEDD5", color: "#C2410C", padding: "12px", borderRadius: "10px", marginBottom: "16px", textAlign: "center", fontSize: "0.9rem", fontWeight: 600 }}>
            {loadingStatus}
          </div>
        )}

        {/* STEP 1: Academic Profile */}
        {step === 1 && (
          <form onSubmit={handleStep1Next}>
            <div className="onboarding-form-group">
              <label className="onboarding-label">Full Name</label>
              <input
                type="text"
                className="onboarding-input"
                placeholder="e.g. Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="onboarding-form-group">
              <label className="onboarding-label">Current Degree / Academic Level</label>
              <select
                className="onboarding-input"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
              >
                <option value="B.Tech / B.E.">B.Tech / B.E. (Engineering)</option>
                <option value="B.Sc">B.Sc (Science / Computer Science)</option>
                <option value="BCA">BCA (Computer Applications)</option>
                <option value="B.Com / BBA">B.Com / BBA (Commerce / Management)</option>
                <option value="B.A.">B.A. (Arts / Humanities)</option>
                <option value="M.Tech / M.E. / M.Sc">Postgraduate (M.Tech / M.Sc / MCA)</option>
                <option value="12th / Intermediate">12th Grade / Intermediate / Pre-University</option>
                <option value="Working Professional">Working Professional / Career Transitioner</option>
              </select>
            </div>

            <div className="onboarding-form-group">
              <label className="onboarding-label">College / University / School</label>
              <input
                type="text"
                className="onboarding-input"
                placeholder="e.g. National Institute of Technology, Delhi"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
              />
            </div>

            <div className="onboarding-form-group">
              <label className="onboarding-label">Year of Study</label>
              <select
                className="onboarding-input"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
              >
                <option value="1st Year">1st Year / Freshman</option>
                <option value="2nd Year">2nd Year / Sophomore</option>
                <option value="3rd Year">3rd Year / Junior</option>
                <option value="Final Year / 4th Year">Final Year / Senior</option>
                <option value="Recent Graduate">Recent Graduate / Passed Out</option>
              </select>
            </div>

            <button type="submit" className="btn-gp-primary onboarding-btn-primary">
              Continue to Skills & Interests →
            </button>
          </form>
        )}

        {/* STEP 2: Skills & Interests */}
        {step === 2 && (
          <form onSubmit={handleStep2Next}>
            <div className="onboarding-form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label className="onboarding-label" style={{ margin: 0 }}>Your Current Skills</label>
                <button
                  type="button"
                  onClick={handleSelectNoSkills}
                  style={{
                    background: noSkillsYet ? "#EA580C" : "rgba(234, 88, 12, 0.08)",
                    color: noSkillsYet ? "#FFFFFF" : "#EA580C",
                    border: "1px solid #EA580C",
                    borderRadius: "999px",
                    padding: "4px 12px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                >
                  {noSkillsYet ? "✓ No skills yet (Selected)" : "I have No Skills Yet"}
                </button>
              </div>

              {noSkillsYet ? (
                <div style={{
                  background: "rgba(234, 88, 12, 0.06)",
                  border: "1px dashed #EA580C",
                  borderRadius: "12px",
                  padding: "16px",
                  marginBottom: "14px",
                  color: "#9A3412",
                  fontSize: "0.88rem"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
                    <div>
                      <strong>No skills selected yet. You can add skills anytime.</strong>
                      <p style={{ margin: "4px 0 0 0", color: "#64748B", fontSize: "0.82rem" }}>
                        GoalPilot AI will start your roadmap with foundational basics. You can return and declare skills whenever you want.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNoSkillsYet(false)}
                      className="btn-gp-secondary"
                      style={{ padding: "4px 12px", fontSize: "0.8rem", borderRadius: "999px" }}
                    >
                      + Add Skills
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: "8px" }}>
                    Add technical skills, communication, aptitude, or languages you already know:
                  </p>

                  {/* Skills Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px", minHeight: "36px", alignItems: "center" }}>
                    {(profileLoading || isLoadingSkills) && (
                      <span style={{ fontSize: "0.85rem", color: "#64748B", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <span className="material-symbols-outlined spinning" style={{ fontSize: "16px", color: "#EA580C" }}>sync</span>
                        <span>Loading skills...</span>
                      </span>
                    )}

                    {!profileLoading && !isLoadingSkills && skills.map((s) => {
                      const name = getSkillName(s);
                      return (
                        <span
                          key={name}
                          style={{
                            background: "rgba(234, 88, 12, 0.1)",
                            color: "#EA580C",
                            border: "1px solid rgba(234, 88, 12, 0.25)",
                            borderRadius: "999px",
                            padding: "4px 12px",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px"
                          }}
                        >
                          <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span>
                          <span>{name}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(s)}
                            style={{ background: "none", border: "none", color: "#EA580C", cursor: "pointer", fontSize: "14px", fontWeight: "bold" }}
                            title={`Remove ${name}`}
                            aria-label={`Remove ${name}`}
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}

                    {!profileLoading && !isLoadingSkills && skills.length === 0 && (
                      <span style={{ fontSize: "0.85rem", color: "#94A3B8" }}>No skills added yet. Add a skill below or select "I have No Skills Yet".</span>
                    )}
                  </div>

                  {/* Input field to add custom skill */}
                  <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
                    <input
                      type="text"
                      className="onboarding-input"
                      style={{ padding: "10px 14px", fontSize: "0.9rem" }}
                      placeholder="Type a skill and press Add (e.g. Python, SQL, Aptitude)..."
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill(newSkillInput);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn-gp-secondary"
                      style={{ borderRadius: "12px", padding: "10px 18px", whiteSpace: "nowrap" }}
                      onClick={() => addSkill(newSkillInput)}
                    >
                      + Add
                    </button>
                  </div>

                  {/* Popular Skill Suggestions */}
                  <div style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: "6px", fontWeight: 600 }}>
                    Popular suggestions (click to add):
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {POPULAR_SKILLS.filter(s => !skills.includes(s)).slice(0, 10).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSkill(s)}
                        style={{
                          background: "#F1F5F9",
                          border: "1px solid #CBD5E1",
                          borderRadius: "999px",
                          padding: "3px 10px",
                          fontSize: "0.78rem",
                          color: "#334155",
                          cursor: "pointer"
                        }}
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="onboarding-form-group" style={{ marginTop: "24px" }}>
              <label className="onboarding-label">Areas of Interest</label>
              <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: "8px" }}>
                Select domains you are passionate about:
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
                {POPULAR_INTERESTS.map((interest) => {
                  const isSelected = interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      style={{
                        background: isSelected ? "#EA580C" : "#F8FAFC",
                        color: isSelected ? "#FFFFFF" : "#1E293B",
                        border: isSelected ? "1px solid #EA580C" : "1px solid #E2E8F0",
                        borderRadius: "999px",
                        padding: "6px 14px",
                        fontSize: "0.82rem",
                        fontWeight: isSelected ? 600 : 500,
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {interest}
                    </button>
                  );
                })}
              </div>

              {/* Custom Interest Input */}
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  className="onboarding-input"
                  style={{ padding: "10px 14px", fontSize: "0.9rem" }}
                  placeholder="Other interests (e.g. Quantum Computing, Robotics)..."
                  value={newInterestInput}
                  onChange={(e) => setNewInterestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomInterest();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn-gp-secondary"
                  style={{ borderRadius: "12px", padding: "10px 18px", whiteSpace: "nowrap" }}
                  onClick={addCustomInterest}
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="onboarding-btn-row">
              <button
                type="button"
                className="btn-gp-secondary onboarding-btn-back"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-gp-primary onboarding-btn-primary"
              >
                Continue to Goal Selection →
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Goal Selection Engine */}
        {step === 3 && (
          <div>
            <div style={{ marginBottom: "16px" }}>
              <button
                type="button"
                className="btn-gp-secondary"
                style={{ padding: "6px 14px", fontSize: "0.85rem", borderRadius: "8px" }}
                onClick={() => setStep(2)}
              >
                ← Back to Skills & Interests
              </button>
            </div>

            <GoalSelectionEngine
              initialSelectedGoals={user?.selectedGoals || (user?.primaryGoal ? [user.primaryGoal] : [])}
              initialPrimaryGoal={user?.primaryGoal || user?.selectedGoal || ""}
              initialUserGoalsData={user?.userGoalsData || []}
              onSaveGoals={handleEngineSave}
              submitButtonText="Generate My AI Masterplan & Launch Dashboard →"
              isSubmitting={isSubmitting}
            />
          </div>
        )}

      </div>
    </div>
  );
}

export default Onboarding;
