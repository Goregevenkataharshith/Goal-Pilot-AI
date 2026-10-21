import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { 
  getUserRoadmapFromFirestore, 
  getUserTasksFromFirestore, 
  getUserSkillGapFromFirestore,
  addUserTaskToFirestore, 
  updateUserTaskInFirestore,
  getUserDailyPlanFromFirestore,
  saveUserDailyPlanToFirestore
} from "../services/firebaseService";
import { fetchAIDailyPlan } from "../services/api";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import { calculateRoadmapStats, toGoalId } from "../utils/roadmapGenerator";
import { Link } from "react-router-dom";
import { 
  FaFlag, 
  FaCheckCircle, 
  FaRobot, 
  FaArrowRight, 
  FaComments, 
  FaEnvelope, 
  FaChartPie, 
  FaTasks,
  FaLightbulb,
  FaPlus
} from "react-icons/fa";
import "./Dashboard.css";

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Dashboard() {
  const { user, firebaseUser, getSkillName, profileLoading, loadingAuth, switchPrimaryGoal } = useUser();
  const userName = user?.fullName || user?.displayName || user?.name || user?.email?.split("@")[0] || "Pilot";
  const userGoal = user?.goals?.primary || user?.primaryGoal || user?.selectedGoal || user?.goal || user?.targetRole || (Array.isArray(user?.selectedGoals) && user.selectedGoals[0]) || "Career Pathfinder";
  const rawSkills = Array.isArray(user?.skills) ? user.skills : [];
  const declaredSkills = rawSkills
    .map(s => (getSkillName ? getSkillName(s) : (typeof s === "string" ? s : s?.name || "")))
    .filter(s => s && s.toLowerCase() !== "no skills yet" && s.toLowerCase() !== "none");

  const [isSwitching, setIsSwitching] = useState(false);

  const [roadmap, setRoadmap] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [skillGap, setSkillGap] = useState(null);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [planMsg, setPlanMsg] = useState("");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);

  const uid = firebaseUser?.uid || user?.uid;

  const secondaryGoalsList = useMemo(() => {
    const raw = Array.isArray(user?.goals?.secondary) && user.goals.secondary.length > 0
      ? user.goals.secondary
      : (Array.isArray(user?.secondaryGoals) && user.secondaryGoals.length > 0
          ? user.secondaryGoals
          : (Array.isArray(user?.selectedGoals) ? user.selectedGoals.filter(g => g !== userGoal) : []));
    return raw.filter(g => g && g.toLowerCase() !== userGoal.toLowerCase());
  }, [user?.goals?.secondary, user?.secondaryGoals, user?.selectedGoals, userGoal]);

  const handleSwitchPrimary = async (targetTitle) => {
    if (!targetTitle || isSwitching) return;
    setIsSwitching(true);
    try {
      if (switchPrimaryGoal) {
        await switchPrimaryGoal(targetTitle);
      }
    } catch (err) {
      console.error("Dashboard switchPrimaryGoal error:", err);
    } finally {
      setIsSwitching(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadUserData() {
      if (!uid) return;
      try {
        const secondaryGoals = secondaryGoalsList;
        const todayStr = getLocalDateString();

        // Parallel cache reads for maximum performance
        const [rm, tsk, sg, dp] = await Promise.all([
          getUserRoadmapFromFirestore(uid, userGoal, secondaryGoals, user?.goalVersion),
          getUserTasksFromFirestore(uid),
          getUserSkillGapFromFirestore(uid, userGoal),
          getUserDailyPlanFromFirestore(uid, todayStr, userGoal, user?.goalVersion)
        ]);

        if (isMounted) {
          setRoadmap(rm);
          setSkillGap(sg);
          if (dp) setDailyPlan(dp);

          if (tsk && tsk.length > 0) {
            setTasks(tsk);
          } else if (dp && Array.isArray(dp.generatedPlan) && dp.generatedPlan.length > 0) {
            setTasks(dp.generatedPlan);
          } else if (rm?.phases && rm.phases.length > 0) {
            const activePh = rm.phases.find(p => p.status === "In Progress") || rm.phases[0];
            const initialTasks = activePh?.milestones ? activePh.milestones.slice(0, 4).map((m, idx) => ({
              id: m.id || `m_${idx}`,
              text: m.title,
              completed: Boolean(m.completed)
            })) : [];
            setTasks(initialTasks);
          } else {
            setTasks([]);
          }
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
      }
    }

    loadUserData();
    return () => { isMounted = false; };
  }, [uid, userGoal, user?.selectedGoals, user?.goalVersion, secondaryGoalsList]);

  const toggleTask = async (taskId, currentCompleted) => {
    const nextState = !currentCompleted;
    setTasks(prev => prev.map(t => (t.taskId === taskId || t.id === taskId) ? { ...t, completed: nextState } : t));
    if (uid) {
      await updateUserTaskInFirestore(uid, taskId, { completed: nextState });
    }
  };

  const handleGenerateDailyPlan = async () => {
    if (generatingPlan || !uid) return;
    setGeneratingPlan(true);
    setPlanMsg("Generating today's AI learning plan...");
    try {
      const todayStr = getLocalDateString();
      const context = buildUserAIContext(user);
      context.primaryGoal = userGoal;

      let planResult = null;
      try {
        planResult = await fetchAIDailyPlan(context);
      } catch (err) {
        console.warn("fetchAIDailyPlan fallback:", err);
      }

      const planData = planResult || {
        date: todayStr,
        goal: userGoal,
        focusSummary: `Focus on mastering active Phase 1 milestone requirements for ${userGoal}.`,
        generatedPlan: (roadmap?.phases?.[0]?.milestones || []).slice(0, 3).map((m, i) => ({
          id: m.id || `plan_${i}`,
          title: m.title,
          text: m.title,
          completed: false,
          category: "High Priority",
          estimatedMinutes: m.estimatedHours ? m.estimatedHours * 60 : 45
        }))
      };

      await saveUserDailyPlanToFirestore(uid, planData);
      setDailyPlan(planData);
      if (Array.isArray(planData.generatedPlan)) {
        setTasks(planData.generatedPlan);
      }
      setPlanMsg("Today's Learning Plan is ready!");
      setTimeout(() => setPlanMsg(""), 3000);
    } catch (err) {
      console.error("Generate daily plan error:", err);
      setPlanMsg("Could not generate plan right now. Try again.");
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleSendFeedback = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackOpen(false);
      setFeedbackSent(false);
      setFeedbackText("");
    }, 2000);
  };

  const hasSelectedGoal = Boolean(
    (user?.goals?.primary && user.goals.primary !== "Career Pathfinder" && user.goals.primary !== "Career Goal") ||
    (user?.primaryGoal && user.primaryGoal !== "Career Pathfinder" && user.primaryGoal !== "Career Goal") ||
    (user?.selectedGoal && user.selectedGoal !== "Career Pathfinder" && user.selectedGoal !== "Career Goal") ||
    (user?.goal && user.goal !== "Career Pathfinder" && user.goal !== "Career Goal") ||
    (user?.targetRole && user.targetRole !== "Career Pathfinder" && user.targetRole !== "Career Goal") ||
    (Array.isArray(user?.selectedGoals) && user.selectedGoals.length > 0 && user.selectedGoals[0] !== "Career Pathfinder" && user.selectedGoals[0] !== "Career Goal")
  );

  // Compute real dynamic roadmap stats from the actual roadmap tasks
  const roadmapStats = useMemo(() => {
    if (roadmap?.phases) {
      return calculateRoadmapStats(roadmap.phases, user?.completedMilestones || []);
    }
    return {
      overallProgress: typeof user?.overallProgress === "number" ? user.overallProgress : 0,
      totalTasks: 0,
      completedTasks: 0,
      phases: []
    };
  }, [roadmap, user?.completedMilestones, user?.overallProgress]);

  // Real progress percentage strictly tied to Career Roadmap completion
  const progressVal = roadmapStats.overallProgress;

  // Active Phase and Next Action dynamically derived from completion state
  const phasesList = roadmapStats.phases.length > 0 ? roadmapStats.phases : (roadmap?.phases || []);
  const activePhase = phasesList.find(p => p.status === "In Progress") 
    || phasesList.find(p => p.status !== "Completed") 
    || phasesList[0];

  const activeMilestones = activePhase?.milestones || activePhase?.tasks || [];
  const nextMilestone = activeMilestones.find(m => !m.completed && !(user?.completedMilestones || []).includes(m.id)) 
    || activeMilestones[0];
  const nextActionTitle = nextMilestone ? nextMilestone.title : `Begin Phase 1 of ${userGoal}`;

  // Skill Gap stats
  const competencies = skillGap?.competencies || [];
  const criticalGapsCount = competencies.filter(c => c.priority === "Critical" || c.status === "Critical Gap").length;
  const masteredCount = competencies.filter(c => c.status === "Mastered" || c.status === "Proficient").length;

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content dash-main">
        {/* Top Welcome Header */}
        <div className="dash-header-row">
          <div>
            <h1 className="dash-welcome-title">Welcome back, {userName}</h1>
            <p className="dash-welcome-sub">
              {hasSelectedGoal ? (
                <>Here's your current progress and priority actions towards <strong>{userGoal}</strong>.</>
              ) : (
                "Get started by selecting your target career goal to generate your personalized masterplan."
              )}
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div className="dash-streak-pill">
              Streak: {user?.streakDays || 1} Days 🔥
            </div>
          </div>
        </div>

        {/* Empty Goal Banner if student has not selected a goal yet */}
        {!hasSelectedGoal && !profileLoading && !loadingAuth && (
          <div className="gp-card" style={{
            background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
            border: "1px solid #FDBA74",
            padding: "20px 24px",
            borderRadius: "16px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "32px", color: "#EA580C" }}>rocket_launch</span>
              <div>
                <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem", fontWeight: "800", color: "#9A3412" }}>
                  You haven't selected a career goal yet
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "#C2410C" }}>
                  Choose your primary goal to generate your personalized learning pathway and daily tasks.
                </p>
              </div>
            </div>
            <Link to="/profile-setup" className="btn-gp-primary" style={{ borderRadius: "999px", padding: "10px 22px", textDecoration: "none" }}>
              Set Your Goal →
            </Link>
          </div>
        )}

        {/* Focused Dashboard Grid */}
        <div className="dash-grid-layout">
          
          {/* Main Left Content Area */}
          <div className="dash-left-area">

            {/* Top Row: Primary Goal & Current Roadmap Phase */}
            <div className="dash-row-top">
              
              {/* 1. Primary Goal & Progress Card */}
              <div className="gp-card dash-card-goal">
                <div className="dash-card-header">
                  <span className="dash-card-title">Primary Goal</span>
                  <div className="dash-icon-circle peach">
                    <FaFlag className="icon-flag" />
                  </div>
                </div>

                <div className="dash-goal-content">
                  <h3 className="dash-goal-heading">{userGoal}</h3>
                  <div className="dash-goal-target">
                    Current Phase: {activePhase ? (activePhase.name || activePhase.title) : "Foundation Phase"}
                  </div>
                  {secondaryGoalsList.length > 0 && (
                    <div className="dash-secondary-goals-list" style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span style={{ fontSize: "0.74rem", color: "#64748B", fontWeight: 700, textTransform: "uppercase" }}>
                        Secondary Focus ({secondaryGoalsList.length}):
                      </span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        {secondaryGoalsList.map(sec => {
                          const secId = toGoalId(sec);
                          const secProg = user?.goals?.items?.[secId]?.progress 
                            ?? (roadmap?.goals?.[secId]?.overallProgress) 
                            ?? 0;

                          return (
                            <div 
                              key={sec} 
                              style={{ 
                                background: "#F8FAFC", 
                                border: "1px solid #E2E8F0", 
                                borderRadius: "8px", 
                                padding: "4px 10px", 
                                display: "inline-flex", 
                                alignItems: "center", 
                                gap: "8px" 
                              }}
                            >
                              <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#1E293B" }}>{sec}</span>
                              <span style={{ background: "#E0E7FF", color: "#4338CA", fontSize: "0.7rem", padding: "1px 6px", borderRadius: "999px", fontWeight: 700 }}>
                                {secProg}%
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSwitchPrimary(sec)}
                                disabled={isSwitching}
                                style={{
                                  background: "#EA580C",
                                  color: "#FFF",
                                  border: "none",
                                  borderRadius: "4px",
                                  padding: "2px 8px",
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  cursor: "pointer"
                                }}
                                title={`Make ${sec} your primary goal`}
                              >
                                ★ Make Primary
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="dash-goal-progress-row">
                  <span className="dash-prog-lbl">Overall Pathway Progress</span>
                  <span className="dash-prog-val">{progressVal}%</span>
                </div>
                <div style={{ width: "100%", background: "#F1F5F9", height: "8px", borderRadius: "999px", marginTop: "8px", overflow: "hidden" }}>
                  <div style={{ width: `${progressVal}%`, background: "linear-gradient(90deg, #EA580C 0%, #F97316 100%)", height: "100%", borderRadius: "999px" }} />
                </div>
              </div>

              {/* 2. Current Roadmap Phase Card */}
              <div className="gp-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Current Roadmap Phase</span>
                    <div className="dash-icon-circle" style={{ background: "#EFF6FF", color: "#2563EB" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>route</span>
                    </div>
                  </div>

                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#1E293B", marginBottom: "6px" }}>
                    {activePhase ? (activePhase.name || activePhase.title) : "Phase 1: Foundations"}
                  </h3>
                  <p style={{ fontSize: "0.85rem", color: "#64748B", margin: "0 0 12px 0", lineHeight: 1.4 }}>
                    {activePhase?.description || `Master the core foundational concepts and syllabus prerequisites for ${userGoal}.`}
                  </p>
                </div>

                <Link 
                  to="/roadmap" 
                  className="btn-gp-secondary" 
                  style={{ 
                    display: "inline-flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    gap: "8px", 
                    fontSize: "0.88rem", 
                    padding: "8px 16px",
                    textDecoration: "none" 
                  }}
                >
                  <span>View Career Map</span>
                  <FaArrowRight style={{ fontSize: "12px" }} />
                </Link>
              </div>

            </div>

            {/* Bottom Row: Today's Focus & Next Action */}
            <div className="dash-row-bottom">
              
              {/* 3. Today's Focus & Learning Plan Card (Requirement 7, 10, 11) */}
              <div className="gp-card dash-card-focus">
                <div className="dash-card-header">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <FaTasks style={{ color: "#EA580C" }} />
                    <span className="dash-card-title">Today's Focus &amp; Learning Plan</span>
                  </div>
                  {dailyPlan && (
                    <span style={{ fontSize: "0.72rem", background: "#EFF6FF", color: "#1D4ED8", padding: "2px 8px", borderRadius: "999px", fontWeight: 700 }}>
                      Active Plan
                    </span>
                  )}
                </div>

                {dailyPlan ? (
                  <div>
                    {dailyPlan.focusSummary && (
                      <div style={{ padding: "10px 12px", background: "#FFF7ED", border: "1px solid #FFEDD5", borderRadius: "8px", marginBottom: "12px" }}>
                        <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#EA580C", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "3px" }}>
                          Daily Objective
                        </div>
                        <p style={{ margin: 0, fontSize: "0.84rem", color: "#9A3412", lineHeight: 1.4 }}>
                          {dailyPlan.focusSummary}
                        </p>
                      </div>
                    )}

                    {/* Focus Checklist */}
                    <div className="dash-checklist">
                      {(Array.isArray(dailyPlan.generatedPlan) && dailyPlan.generatedPlan.length > 0 ? dailyPlan.generatedPlan : tasks).slice(0, 4).map((t) => {
                        const tId = t.taskId || t.id;
                        return (
                          <label key={tId} className="dash-check-item">
                            <input
                              type="checkbox"
                              checked={Boolean(t.completed)}
                              onChange={() => toggleTask(tId, t.completed)}
                              className="dash-check-input"
                            />
                            <span className={`dash-check-text ${t.completed ? "done" : ""}`}>
                              {t.text || t.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "16px 0", textAlign: "center" }}>
                    <p style={{ color: "#64748B", fontSize: "0.86rem", margin: "0 0 14px 0", lineHeight: 1.4 }}>
                      No learning plan generated for today yet. GoalPilot AI can synthesize your daily focus from your active career roadmap and skills.
                    </p>
                    <button
                      type="button"
                      className="btn-gp-primary"
                      onClick={handleGenerateDailyPlan}
                      disabled={generatingPlan}
                      style={{ fontSize: "0.84rem", padding: "8px 18px", borderRadius: "8px" }}
                    >
                      {generatingPlan ? "Generating Plan..." : "✨ Generate Today's Focus"}
                    </button>
                    {planMsg && (
                      <div style={{ marginTop: "10px", fontSize: "0.8rem", color: "#EA580C", fontWeight: 600 }}>
                        {planMsg}
                      </div>
                    )}
                  </div>
                )}

                <div style={{ marginTop: "14px", borderTop: "1px solid #F1F5F9", paddingTop: "10px" }}>
                  <Link to="/tasks" style={{ fontSize: "0.82rem", color: "#EA580C", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span>Open Full Learning Plan &amp; Daily Schedule</span>
                    <FaArrowRight style={{ fontSize: "10px" }} />
                  </Link>
                </div>
              </div>

              {/* 4. Next Action Card */}
              <div className="gp-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div className="dash-card-header">
                    <span className="dash-card-title">Next Action</span>
                    <div className="dash-icon-circle" style={{ background: "#FEF3C7", color: "#D97706" }}>
                      <FaLightbulb style={{ fontSize: "16px" }} />
                    </div>
                  </div>

                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#EA580C", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                    Recommended Next Step
                  </div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1E293B", marginBottom: "8px", lineHeight: 1.3 }}>
                    {nextActionTitle}
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748B", margin: 0 }}>
                    Completing this milestone advances your roadmap progress and builds verified competency toward {userGoal}.
                  </p>
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
                  <Link 
                    to="/roadmap" 
                    className="btn-gp-primary" 
                    style={{ 
                      flex: 1, 
                      textAlign: "center", 
                      fontSize: "0.85rem", 
                      padding: "8px 14px", 
                      textDecoration: "none", 
                      borderRadius: "8px" 
                    }}
                  >
                    Continue Roadmap
                  </Link>
                  <Link 
                    to="/assistant" 
                    className="btn-gp-secondary" 
                    state={{ prompt: `How do I prepare for "${nextActionTitle}" towards my goal of ${userGoal}?` }}
                    style={{ 
                      display: "inline-flex", 
                      alignItems: "center", 
                      justifyContent: "center", 
                      padding: "8px 12px", 
                      textDecoration: "none", 
                      borderRadius: "8px" 
                    }}
                    title="Ask AI Assistant about this milestone"
                  >
                    <FaRobot style={{ color: "#EA580C" }} />
                  </Link>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Skill Gap Snapshot & AI Assistant Hub */}
          <div className="dash-right-area">

            {/* 5. Skill Gap Summary Card */}
            <div className="gp-card">
              <div className="dash-card-header">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FaChartPie style={{ color: "#EA580C" }} />
                  <span className="dash-card-title">Skill Gap Status</span>
                </div>
              </div>

              <div style={{ padding: "12px", background: declaredSkills.length === 0 ? "#FFF7ED" : "#F0FDF4", borderRadius: "10px", marginBottom: "14px" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: declaredSkills.length === 0 ? "#9A3412" : "#14532D" }}>
                  {declaredSkills.length === 0 ? "No Skills Declared Yet" : `${declaredSkills.length} Declared Skills`}
                </div>
                <div style={{ fontSize: "0.78rem", color: declaredSkills.length === 0 ? "#C2410C" : "#166534", marginTop: "2px" }}>
                  {declaredSkills.length === 0 
                    ? "Beginner learning path configured." 
                    : declaredSkills.slice(0, 3).join(", ") + (declaredSkills.length > 3 ? "..." : "")}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
                <div style={{ background: "#FEF2F2", border: "1px solid #FEE2E2", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#DC2626" }}>{criticalGapsCount}</div>
                  <div style={{ fontSize: "0.72rem", color: "#991B1B", fontWeight: 600 }}>Critical Gaps</div>
                </div>
                <div style={{ background: "#F0FDF4", border: "1px solid #DCFCE7", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#16A34A" }}>{masteredCount}</div>
                  <div style={{ fontSize: "0.72rem", color: "#166534", fontWeight: 600 }}>Mastered</div>
                </div>
              </div>

              <Link 
                to="/skill-gap" 
                className="btn-gp-secondary" 
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  gap: "6px", 
                  fontSize: "0.85rem", 
                  padding: "8px 12px", 
                  textDecoration: "none", 
                  width: "100%" 
                }}
              >
                <span>Open Skill Gap Analysis</span>
                <FaArrowRight style={{ fontSize: "11px" }} />
              </Link>
            </div>

            {/* 6. AI Assistant Prompt Card */}
            <div className="gp-card" style={{ background: "linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)", border: "1px solid #FED7AA" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#EA580C", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FaRobot style={{ fontSize: "18px" }} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "#1E293B" }}>GoalPilot AI Co-Pilot</h4>
                  <div style={{ fontSize: "0.75rem", color: "#64748B" }}>Personalized for {userGoal}</div>
                </div>
              </div>

              <p style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.4, marginBottom: "14px" }}>
                Ask factual questions regarding exam syllabus, selection stages, book recommendations, or interview prep.
              </p>

              <Link 
                to="/assistant" 
                className="btn-gp-primary" 
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  gap: "6px", 
                  fontSize: "0.85rem", 
                  padding: "8px 16px", 
                  textDecoration: "none", 
                  borderRadius: "8px" 
                }}
              >
                <FaComments />
                <span>Ask AI Assistant</span>
              </Link>
            </div>

            {/* 7. Feedback & Contact Us Bar */}
            <div className="gp-card" style={{ padding: "16px 20px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
                Support & Community
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn-gp-secondary"
                  onClick={() => setFeedbackOpen(true)}
                  style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "0.82rem", padding: "7px 10px" }}
                >
                  <FaComments style={{ color: "#EA580C" }} />
                  <span>Feedback</span>
                </button>
                <Link
                  to="/support"
                  className="btn-gp-secondary"
                  style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "0.82rem", padding: "7px 10px", textDecoration: "none" }}
                >
                  <FaEnvelope style={{ color: "#EA580C" }} />
                  <span>Contact Us</span>
                </Link>
              </div>
            </div>

          </div>

        </div>

        {/* Feedback Modal */}
        {feedbackOpen && (
          <div className="roadmap-modal-overlay" onClick={() => setFeedbackOpen(false)}>
            <div className="roadmap-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "480px" }}>
              <div className="modal-header-row">
                <h3 className="modal-title">Share Your Feedback</h3>
                <button type="button" className="modal-close-btn" onClick={() => setFeedbackOpen(false)}>✕</button>
              </div>
              <div className="modal-body-content">
                {feedbackSent ? (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <FaCheckCircle style={{ fontSize: "40px", color: "#16A34A", marginBottom: "10px" }} />
                    <h4 style={{ margin: "0 0 6px 0", color: "#15803D" }}>Thank You!</h4>
                    <p style={{ color: "#64748B", fontSize: "0.9rem" }}>Your feedback helps us make GoalPilot AI even better.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSendFeedback}>
                    <p style={{ fontSize: "0.88rem", color: "#64748B", marginBottom: "12px" }}>
                      Tell us what you love or what we can improve in your roadmap, books, or AI guidance:
                    </p>
                    <textarea
                      rows={4}
                      className="auth-input"
                      placeholder="Write your feedback or feature request here..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      style={{ width: "100%", padding: "10px", fontSize: "0.88rem", resize: "vertical", marginBottom: "16px" }}
                      autoFocus
                    />
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                      <button type="button" className="btn-gp-secondary" onClick={() => setFeedbackOpen(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn-gp-primary" disabled={!feedbackText.trim()}>
                        Send Feedback
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
