import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import "./Settings.css";

function Settings() {
  const { 
    user, 
    firebaseUser, 
    profileLoading, 
    isLoadingSkills, 
    updateUserData, 
    updateUserSkills, 
    addSkill, 
    removeSkill, 
    getSkillName, 
    resetPassword 
  } = useUser();

  const [activeTab, setActiveTab] = useState("profile");
  
  // Profile Form State initialized directly from authenticated student
  const [firstName, setFirstName] = useState(() => {
    const resolvedName = user?.fullName || user?.displayName || user?.name || "";
    return resolvedName.trim().split(" ")[0] || "";
  });
  const [lastName, setLastName] = useState(() => {
    const resolvedName = user?.fullName || user?.displayName || user?.name || "";
    return resolvedName.trim().split(" ").slice(1).join(" ") || "";
  });
  const [email, setEmail] = useState(() => user?.email || "");
  const [bio, setBio] = useState(() => user?.bio || "Dedicated student pursuing structured career milestones and technical competencies.");
  const [institution, setInstitution] = useState(() => {
    if (typeof user?.education === "object" && user?.education !== null) {
      return user.education.institution || user.institution || user.college || "";
    }
    return user?.institution || user?.college || "";
  });
  const [degree, setDegree] = useState(() => {
    if (typeof user?.education === "object" && user?.education !== null) {
      return user.education.degree || user.degree || "Undergraduate";
    }
    return user?.degree || (typeof user?.education === "string" ? user.education : "Undergraduate");
  });
  const [yearOfStudy, setYearOfStudy] = useState(() => {
    if (typeof user?.education === "object" && user?.education !== null) {
      return user.education.year || "3rd Year";
    }
    return "3rd Year";
  });
  const [primaryGoal, setPrimaryGoal] = useState(() => user?.primaryGoal || user?.selectedGoal || user?.targetRole || "Career Aspirant");
  const [skills, setSkills] = useState(() => (Array.isArray(user?.skills) ? user.skills : []));
  const [newSkillInput, setNewSkillInput] = useState("");

  // Notification Preferences State
  const [publicVisibility, setPublicVisibility] = useState(() => user?.preferences?.publicVisibility ?? true);
  const [weeklyReports, setWeeklyReports] = useState(() => user?.preferences?.weeklyReports ?? true);
  const [taskReminders, setTaskReminders] = useState(() => user?.preferences?.taskReminders ?? true);
  const [milestoneAlerts, setMilestoneAlerts] = useState(() => user?.preferences?.milestoneAlerts ?? true);

  // Status Alerts
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Keep form in sync when user object is loaded asynchronously from Firestore
  const prevUidRef = React.useRef(user?.uid);
  useEffect(() => {
    if (user && user.uid !== prevUidRef.current) {
      prevUidRef.current = user.uid;
      const resolvedName = user.fullName || user.displayName || user.name || "";
      const parts = resolvedName.trim().split(" ");
      setFirstName(parts[0] || "");
      setLastName(parts.slice(1).join(" ") || "");
      setEmail(user.email || "");
      setBio(user.bio || "");
      
      if (typeof user.education === "object" && user.education !== null) {
        setDegree(user.education.degree || user.degree || "Undergraduate");
        setInstitution(user.education.institution || user.institution || user.college || "");
        setYearOfStudy(user.education.year || "3rd Year");
      } else {
        setDegree(user.degree || (typeof user.education === "string" ? user.education : "Undergraduate"));
        setInstitution(user.institution || user.college || "");
        setYearOfStudy("3rd Year");
      }

      setPrimaryGoal(user.primaryGoal || user.selectedGoal || user.targetRole || "Career Aspirant");
      setSkills(Array.isArray(user.skills) ? user.skills : []);
      
      if (user.preferences) {
        setPublicVisibility(user.preferences.publicVisibility ?? true);
        setWeeklyReports(user.preferences.weeklyReports ?? true);
        setTaskReminders(user.preferences.taskReminders ?? true);
        setMilestoneAlerts(user.preferences.milestoneAlerts ?? true);
      }
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setActionError("");

    try {
      const cleanFirst = (firstName || "").trim();
      const cleanLast = (lastName || "").trim();
      const fullName = `${cleanFirst} ${cleanLast}`.trim() || user?.fullName || user?.name || "Student Pilot";
      const cleanBio = (bio || "").trim();
      const cleanInst = (institution || "").trim();
      const cleanDeg = (degree || "").trim() || "Undergraduate";
      const cleanGoal = (primaryGoal || "").trim() || user?.primaryGoal || user?.selectedGoal || "Career Goal";

      await updateUserData({
        fullName: fullName,
        name: fullName,
        displayName: fullName,
        bio: cleanBio,
        institution: cleanInst,
        education: {
          degree: cleanDeg,
          institution: cleanInst,
          year: yearOfStudy || "3rd Year"
        },
        primaryGoal: cleanGoal,
        selectedGoal: cleanGoal,
        targetRole: cleanGoal,
        skills: Array.isArray(skills) ? skills : [],
        skillsUpdatedAt: new Date().toISOString()
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error("Save profile error:", err);
      setActionError(err.message || "Could not update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePreferences = async () => {
    setIsSaving(true);
    setActionError("");
    try {
      await updateUserData({
        preferences: {
          publicVisibility,
          weeklyReports,
          taskReminders,
          milestoneAlerts
        }
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error("Save preferences error:", err);
      setActionError("Failed to save preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!email) return;
    setIsResetting(true);
    setActionError("");
    try {
      await resetPassword(email);
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 5000);
    } catch (err) {
      console.error("Reset password error:", err);
      setActionError(err.message || "Failed to trigger password reset email.");
    } finally {
      setIsResetting(false);
    }
  };

  const handleAddSkill = async (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const trimmed = newSkillInput.trim();
      if (!trimmed) return;
      const alreadyExists = skills.some(s => getSkillName(s).toLowerCase() === trimmed.toLowerCase());
      if (alreadyExists) return;

      // 1. Immediately update UI state
      setSkills(prev => [...prev, trimmed]);
      setNewSkillInput("");

      // 2. Immediately persist to Firestore users/{uid}
      try {
        await addSkill(trimmed);
      } catch (err) {
        console.error("Settings addSkill error:", err);
      }
    }
  };

  const handleQuickAdd = async (qs) => {
    const alreadyExists = skills.some(s => getSkillName(s).toLowerCase() === qs.toLowerCase());
    if (alreadyExists) return;
    setSkills(prev => [...prev, qs]);
    try {
      await addSkill(qs);
    } catch (err) {
      console.error("Settings quick add error:", err);
    }
  };

  const handleRemoveSkill = async (skillToRemove) => {
    const targetName = getSkillName(skillToRemove).toLowerCase();
    setSkills(prev => prev.filter(s => getSkillName(s).toLowerCase() !== targetName));
    try {
      await removeSkill(skillToRemove);
    } catch (err) {
      console.error("Settings removeSkill error:", err);
    }
  };

  const handleResetSkills = async () => {
    setSkills([]);
    try {
      await updateUserSkills([]);
    } catch (err) {
      console.error("Settings reset skills error:", err);
    }
  };

  const displayName = `${firstName} ${lastName}`.trim() || user?.name || user?.email?.split("@")[0] || "Student Pilot";
  const avatarLetter = (firstName || displayName || "S").charAt(0).toUpperCase();

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content settings-main">
        {/* Header */}
        <div className="settings-header">
          <h1 className="settings-title">Profile & Settings</h1>
          <p className="settings-sub">Manage your student profile, career aspirations, and platform preferences.</p>
        </div>

        {/* 2-Column Settings Layout */}
        <div className="settings-grid">
          
          {/* Left Menu Nav */}
          <div className="settings-menu-card gp-card">
            <button 
              className={`settings-menu-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <span className="material-symbols-outlined menu-ic">person</span>
              <span>Profile Details</span>
            </button>

            <button 
              className={`settings-menu-btn ${activeTab === "billing" ? "active" : ""}`}
              onClick={() => setActiveTab("billing")}
            >
              <span className="material-symbols-outlined menu-ic">credit_card</span>
              <span>Subscription & Plan</span>
            </button>

            <button 
              className={`settings-menu-btn ${activeTab === "security" ? "active" : ""}`}
              onClick={() => setActiveTab("security")}
            >
              <span className="material-symbols-outlined menu-ic">shield</span>
              <span>Privacy & Security</span>
            </button>

            <button 
              className={`settings-menu-btn ${activeTab === "notifications" ? "active" : ""}`}
              onClick={() => setActiveTab("notifications")}
            >
              <span className="material-symbols-outlined menu-ic">notifications</span>
              <span>Notifications</span>
            </button>
          </div>

          {/* Main Details Panel */}
          <div className="settings-content-panel gp-card">
            
            {savedSuccess && (
              <div className="settings-alert-success">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span>
                <span>Settings saved and synced to your profile successfully!</span>
              </div>
            )}

            {actionError && (
              <div className="settings-alert-error">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>error</span>
                <span>{actionError}</span>
              </div>
            )}

            {/* TAB 1: PROFILE DETAILS */}
            {activeTab === "profile" && (
              <>
                <div className="panel-top-row">
                  <h2 className="panel-title">Student Profile Details</h2>
                  <div className="panel-action-btns">
                    <button 
                      type="button"
                      className="btn-gp-secondary" 
                      onClick={() => {
                        if (user) {
                          const parts = (user.name || "").trim().split(" ");
                          setFirstName(parts[0] || "");
                          setLastName(parts.slice(1).join(" ") || "");
                          setBio(user.bio || "");
                        }
                      }}
                    >
                      Reset
                    </button>
                    <button 
                      type="button"
                      className="btn-gp-primary" 
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                </div>

                {/* Profile Avatar Header */}
                <div className="profile-header-box">
                  <div className="profile-avatar-large">
                    {avatarLetter}
                  </div>

                  <div className="profile-user-summary">
                    <div className="summary-name-row">
                      <span className="summary-name">{displayName}</span>
                      <span className="pro-member-badge">STUDENT PILOT</span>
                    </div>
                    <div className="summary-role">
                      {primaryGoal || "Career Goal Setting"} • {institution || degree || "Student"}
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label className="field-label">First Name</label>
                    <input
                      type="text"
                      className="field-input"
                      value={firstName}
                      placeholder="e.g. Alex"
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="field-label">Last Name</label>
                    <input
                      type="text"
                      className="field-input"
                      value={lastName}
                      placeholder="e.g. Morgan"
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="settings-field full-width">
                  <label className="field-label">Registered Email Address</label>
                  <input
                    type="email"
                    className="field-input disabled-input"
                    value={email}
                    disabled
                  />
                  <span className="field-helper">Managed by Firebase Authentication. Contact support if email reassignment is needed.</span>
                </div>

                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label className="field-label">Academic Institution / College</label>
                    <input
                      type="text"
                      className="field-input"
                      value={institution}
                      placeholder="e.g. National Institute of Technology"
                      onChange={(e) => setInstitution(e.target.value)}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="field-label">Degree / Field of Study</label>
                    <input
                      type="text"
                      className="field-input"
                      value={degree}
                      placeholder="e.g. B.Tech Computer Science"
                      onChange={(e) => setDegree(e.target.value)}
                    />
                  </div>
                </div>

                <div className="settings-field full-width">
                  <label className="field-label">Academic Year / Level</label>
                  <select
                    className="field-input"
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

                <div className="settings-field full-width">
                  <label className="field-label">Primary Career Target / Aspiration</label>
                  <input
                    type="text"
                    className="field-input"
                    value={primaryGoal}
                    placeholder="e.g. UPSC Civil Services, Software Engineer, Navy Officer"
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                  />
                  <span className="field-helper">This drives your personalized roadmap phases, milestone calculations, and skill gap benchmarks.</span>
                </div>

                {/* Skills Tags Editor */}
                <div className="settings-field full-width settings-skills-wrapper">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                    <label className="field-label" style={{ margin: 0 }}>Your Skills & Competencies</label>
                    {skills.length > 0 && !profileLoading && !isLoadingSkills ? (
                      <button
                        type="button"
                        onClick={handleResetSkills}
                        style={{
                          background: "none",
                          border: "1px dashed #CBD5E1",
                          color: "#64748B",
                          borderRadius: "999px",
                          padding: "2px 10px",
                          fontSize: "0.78rem",
                          cursor: "pointer"
                        }}
                      >
                        Set to "No skills yet" (Reset)
                      </button>
                    ) : (
                      !profileLoading && !isLoadingSkills && (
                        <span style={{ fontSize: "0.78rem", color: "#EA580C", fontWeight: 700 }}>
                          Currently starting from no declared skills
                        </span>
                      )
                    )}
                  </div>

                  <div className="settings-skills-list">
                    {/* 1. Loading State */}
                    {(profileLoading || isLoadingSkills) && (
                      <div style={{ padding: "8px 0", color: "#64748B", fontSize: "0.88rem", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="material-symbols-outlined spinning" style={{ fontSize: "18px", color: "#EA580C" }}>sync</span>
                        <span>Loading skills...</span>
                      </div>
                    )}

                    {/* 2. Declared Skills with ✓ */}
                    {!profileLoading && !isLoadingSkills && skills.map((skill, idx) => {
                      const name = getSkillName(skill);
                      return (
                        <span key={`${name}-${idx}`} className="settings-skill-tag" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span>
                          <span>{name}</span>
                          <button 
                            type="button" 
                            className="remove-skill-btn" 
                            onClick={() => handleRemoveSkill(skill)}
                            title={`Remove ${name}`}
                            aria-label={`Remove ${name}`}
                          >
                            ✕
                          </button>
                        </span>
                      );
                    })}

                    {/* 3. Empty State */}
                    {!profileLoading && !isLoadingSkills && skills.length === 0 && (
                      <div style={{ padding: "6px 0", color: "#64748B", fontSize: "0.88rem" }}>
                        <span style={{ fontWeight: 600 }}>No skills added yet</span>
                        <span style={{ color: "#94A3B8", marginLeft: "6px" }}>Add a skill below or select from quick recommendations:</span>
                      </div>
                    )}
                  </div>

                  {/* Quick skill recommendations to easily add skills */}
                  <div style={{ margin: "10px 0 14px", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                    <span style={{ fontSize: "0.78rem", color: "#64748B", fontWeight: 600 }}>Quick Add:</span>
                    {["Python", "Problem Solving", "Aptitude & Reasoning", "SQL", "Communication", "Data Structures", "Git & GitHub"]
                      .filter(qs => !skills.some(s => getSkillName(s).toLowerCase() === qs.toLowerCase()))
                      .slice(0, 5)
                      .map(qs => (
                        <button
                          key={qs}
                          type="button"
                          onClick={() => handleQuickAdd(qs)}
                          style={{
                            background: "#F1F5F9",
                            border: "1px solid #E2E8F0",
                            color: "#334155",
                            borderRadius: "999px",
                            padding: "3px 10px",
                            fontSize: "0.76rem",
                            cursor: "pointer"
                          }}
                        >
                          + {qs}
                        </button>
                      ))}
                  </div>

                  <div className="settings-skill-input-row">
                    <input
                      type="text"
                      className="field-input"
                      placeholder="Add a new skill (e.g. React, Indian Polity, Aptitude)..."
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      onKeyDown={handleAddSkill}
                    />
                    <button 
                      type="button" 
                      className="btn-gp-secondary" 
                      onClick={handleAddSkill}
                      style={{ whiteSpace: "nowrap" }}
                    >
                      + Add Skill
                    </button>
                  </div>
                </div>

                <div className="settings-field full-width">
                  <label className="field-label">Personal Statement / Career Bio</label>
                  <textarea
                    rows="3"
                    className="field-textarea"
                    value={bio}
                    placeholder="Briefly describe your career motivations, interests, and aspirations..."
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
              </>
            )}

            {/* TAB 2: SUBSCRIPTION & BILLING */}
            {activeTab === "billing" && (
              <>
                <div className="panel-top-row">
                  <h2 className="panel-title">Subscription & Student Plan</h2>
                </div>

                <div className="plan-banner-card">
                  <div>
                    <span className="pro-member-badge" style={{ background: "#DCFCE7", color: "#166534", borderColor: "#86EFAC" }}>
                      ACTIVE PLAN
                    </span>
                    <div className="plan-info-title" style={{ marginTop: 8 }}>GoalPilot AI Student Tier</div>
                    <div className="plan-info-price">
                      ₹0 <span>/ Free for all verified learners</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.85rem", color: "#64748B" }}>Billing Cycle</div>
                    <div style={{ fontWeight: 700, color: "#1E293B" }}>Active Free Access</div>
                  </div>
                </div>

                <div>
                  <h3 className="pref-section-title" style={{ marginBottom: 12 }}>Included Platform Features</h3>
                  <div className="plan-features-list">
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Personalized 4-Phase Roadmaps</span>
                    </div>
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Real-time Milestone Progress Sync</span>
                    </div>
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Daily Focus Task Board</span>
                    </div>
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Opportunity & Application Tracker</span>
                    </div>
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Gemini-Powered Career AI Chatbot</span>
                    </div>
                    <div className="plan-feature-item">
                      <span className="plan-check">✓</span>
                      <span>Curated Career Literature Engine</span>
                    </div>
                  </div>
                </div>

                <div className="security-card-box" style={{ marginTop: 12 }}>
                  <div className="security-box-header">
                    <span className="material-symbols-outlined" style={{ color: "#F59E0B" }}>school</span>
                    <div className="security-box-title">Campus & College Department Integrations</div>
                  </div>
                  <p className="security-desc">
                    Is your department or student placement cell interested in bulk student analytics, mentor dashboards, or mock test integrations? Reach out to our campus team at <strong>campus@goalpilot.ai</strong>.
                  </p>
                </div>
              </>
            )}

            {/* TAB 3: PRIVACY & SECURITY */}
            {activeTab === "security" && (
              <>
                <div className="panel-top-row">
                  <h2 className="panel-title">Privacy & Security Controls</h2>
                </div>

                {resetSuccess && (
                  <div className="settings-alert-success">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>mark_email_read</span>
                    <span>Password reset instructions have been sent to {email}. Please check your inbox.</span>
                  </div>
                )}

                <div className="security-card-box">
                  <div className="security-box-header">
                    <span className="material-symbols-outlined security-icon">lock_reset</span>
                    <div>
                      <div className="security-box-title">Password Management</div>
                      <div className="security-desc">Reset your account password securely via email verification link.</div>
                    </div>
                  </div>
                  <div>
                    <button 
                      type="button"
                      className="btn-gp-primary" 
                      onClick={handleSendPasswordReset}
                      disabled={isResetting || !email}
                    >
                      {isResetting ? "Sending Reset Email..." : "Send Password Reset Link"}
                    </button>
                  </div>
                </div>

                <div className="security-card-box">
                  <div className="security-box-header">
                    <span className="material-symbols-outlined security-icon">verified_user</span>
                    <div>
                      <div className="security-box-title">Authentication & Identity</div>
                      <div className="security-desc">
                        Your account is secured by Google Firebase Authentication. All student credentials are encrypted in transit and at rest.
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                    Account ID: <code style={{ background: "#E2E8F0", padding: "2px 6px", borderRadius: 4 }}>{user?.uid || "Authenticated Session"}</code>
                  </div>
                </div>

                <div className="security-card-box">
                  <div className="security-box-header">
                    <span className="material-symbols-outlined security-icon" style={{ color: "#10B981" }}>shield</span>
                    <div>
                      <div className="security-box-title">Data Privacy & Security Guarantee</div>
                      <div className="security-desc">
                        GoalPilot AI never sells student academic records or career profiles. Your progress logs, assessment metrics, and application data are strictly private to your account.
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* TAB 4: NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <>
                <div className="panel-top-row">
                  <h2 className="panel-title">Notification & Alert Preferences</h2>
                  <button 
                    type="button" 
                    className="btn-gp-primary" 
                    onClick={handleSavePreferences}
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Preferences"}
                  </button>
                </div>

                <div className="preferences-section" style={{ borderTop: "none", paddingTop: 0 }}>
                  <div className="toggle-item-row">
                    <div className="toggle-info">
                      <div className="toggle-title">Public Profile Visibility</div>
                      <div className="toggle-desc">Allow recruiters and campus mentors to discover your verified career map milestones.</div>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={publicVisibility}
                        onChange={() => setPublicVisibility(!publicVisibility)}
                      />
                      <span className="slider round"></span>
                    </label>
                  </div>

                  <div className="toggle-item-row">
                    <div className="toggle-info">
                      <div className="toggle-title">Weekly Career Progress Digest</div>
                      <div className="toggle-desc">Receive a personalized summary of completed milestones, task streaks, and XP gains.</div>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={weeklyReports}
                        onChange={() => setWeeklyReports(!weeklyReports)}
                      />
                      <span className="slider round"></span>
                    </label>
                  </div>

                  <div className="toggle-item-row">
                    <div className="toggle-info">
                      <div className="toggle-title">Daily Focus Task Reminders</div>
                      <div className="toggle-desc">Get nudged on high-priority daily study and application tasks.</div>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={taskReminders}
                        onChange={() => setTaskReminders(!taskReminders)}
                      />
                      <span className="slider round"></span>
                    </label>
                  </div>

                  <div className="toggle-item-row">
                    <div className="toggle-info">
                      <div className="toggle-title">Milestone Deadline Alerts</div>
                      <div className="toggle-desc">Receive notifications when target exam or milestone completion horizons approach.</div>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={milestoneAlerts}
                        onChange={() => setMilestoneAlerts(!milestoneAlerts)}
                      />
                      <span className="slider round"></span>
                    </label>
                  </div>
                </div>
              </>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}

export default Settings;
