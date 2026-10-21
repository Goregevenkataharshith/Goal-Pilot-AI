import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { 
  getUserRoadmapFromFirestore, 
  saveUserRoadmapToFirestore, 
  updateRoadmapTaskCompletionInFirestore,
  saveCustomGoalToFirestore
} from "../services/firebaseService";
import { fetchAICareerRoadmap, fetchAIWebResources } from "../services/api";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import { 
  toGoalId, 
  generateUnifiedRoadmap, 
  calculateRoadmapStats,
  buildSingleGoalRoadmap
} from "../utils/roadmapGenerator";
import { getSuggestedSecondaryGoals } from "../utils/goalSuggestions";
import { FaExclamationTriangle, FaStar, FaPlus, FaTrash, FaCheck, FaArrowRight, FaLightbulb } from "react-icons/fa";
import { Link } from "react-router-dom";
import "./Roadmap.css";

function PersonalizedRoadmap() {
  const { 
    user, 
    firebaseUser, 
    profileLoading, 
    addXP, 
    completeRoadmapTask,
    switchPrimaryGoal,
    addGoal,
    removeGoal
  } = useUser();

  // Extract primary goal and secondary goals authoritatively from user profile
  const primaryGoal = (
    user?.goals?.primary || 
    user?.primaryGoal || 
    user?.selectedGoal || 
    user?.goal || 
    (Array.isArray(user?.selectedGoals) && user.selectedGoals[0]) || 
    ""
  ).trim();

  const secondaryGoals = useMemo(() => {
    const raw = Array.isArray(user?.goals?.secondary)
      ? user.goals.secondary
      : (Array.isArray(user?.selectedGoals) ? user.selectedGoals.filter(g => g !== primaryGoal) : []);
    return raw
      .map(g => (typeof g === "string" ? g : (g.title || g.name || "")).trim())
      .filter(g => g && g.toLowerCase() !== primaryGoal.toLowerCase());
  }, [user?.goals?.secondary, user?.selectedGoals, primaryGoal]);

  const allGoals = useMemo(() => {
    return Array.from(new Set([primaryGoal, ...secondaryGoals].filter(Boolean)));
  }, [primaryGoal, secondaryGoals]);

  // Suggested secondary goals filtered by primary goal and existing selections
  const suggestedOptions = useMemo(() => {
    return getSuggestedSecondaryGoals(primaryGoal, allGoals);
  }, [primaryGoal, allGoals]);

  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [newGoalInput, setNewGoalInput] = useState("");
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState("");

  const [roadmapData, setRoadmapData] = useState(null);
  const [completedMilestones, setCompletedMilestones] = useState(user?.completedMilestones || []);
  const [loadingCache, setLoadingCache] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Web Resources Modal State
  const [activeResourceModal, setActiveResourceModal] = useState(null);
  const [modalResources, setModalResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);

  const uid = firebaseUser?.uid || user?.uid;
  const userGoalVersion = user?.goalVersion || 1;

  // Goals signature for deterministic change detection
  const goalsSignature = useMemo(() => {
    return [primaryGoal, ...secondaryGoals].map(g => g.toLowerCase().trim()).sort().join("|") + `_v${userGoalVersion}`;
  }, [primaryGoal, secondaryGoals, userGoalVersion]);

  // 1. Initial Load: Check Firestore cache first; generate in background only if missing or outdated
  useEffect(() => {
    let isMounted = true;

    async function loadRoadmap() {
      if (profileLoading) return;
      if (!primaryGoal) {
        setRoadmapData(null);
        setLoadingCache(false);
        return;
      }

      setErrorMsg("");
      // Clear previous roadmap data so old roadmap never leaks into the newly selected goal
      setRoadmapData(null);
      setLoadingCache(true);

      const targetGoalDocId = toGoalId(primaryGoal);
      console.log(`[UI-ROADMAP] Initiating roadmap load for Goal ID: "${targetGoalDocId}", Title: "${primaryGoal}"`);

      try {
        // Step 1: Check Firestore cache with goalVersion
        const cached = await getUserRoadmapFromFirestore(uid, primaryGoal, secondaryGoals, userGoalVersion);

        if (cached && Array.isArray(cached.phases) && cached.phases.length > 0 && isMounted) {
          const cachedGoal = (cached.primaryGoal || cached.targetRole || "").toLowerCase().trim();
          if (!primaryGoal || cachedGoal === primaryGoal.toLowerCase().trim()) {
            console.log(`[UI-ROADMAP] Loaded verified roadmap for: "${primaryGoal}"`);
            setRoadmapData(cached);
            setCompletedMilestones(Array.isArray(user?.completedMilestones) ? user.completedMilestones : []);
            setLoadingCache(false);
            return;
          }
        }

        // Step 2: Missing or outdated cache -> synthesize ONE unified roadmap with real Gemini AI
        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(true);
        }

        const context = buildUserAIContext(user);
        context.primaryGoal = primaryGoal;
        context.customGoal = primaryGoal;
        const requestedGoal = primaryGoal;

        let aiRoadmap = null;
        try {
          console.log(`[UI-ROADMAP] Dispatching Gemini AI roadmap request for "${requestedGoal}"...`);
          aiRoadmap = await fetchAICareerRoadmap(context);
        } catch (aiErr) {
          console.warn("AI generation error in Roadmap:", aiErr.message);
          if (isMounted) {
            setErrorMsg(`Could not synthesize your roadmap for "${requestedGoal}". Please click 'Try Again' to retry.`);
          }
        }

        if (isMounted && aiRoadmap && (primaryGoal || "").toLowerCase().trim() === requestedGoal.toLowerCase().trim()) {
          console.log(`[UI-ROADMAP] Rendering newly generated AI roadmap for "${requestedGoal}".`);
          setRoadmapData(aiRoadmap);
          setCompletedMilestones(Array.isArray(user?.completedMilestones) ? user.completedMilestones : []);
          await saveUserRoadmapToFirestore(uid, aiRoadmap, requestedGoal, userGoalVersion);
        }
      } catch (err) {
        console.error("Roadmap loading error:", err);
        if (isMounted) {
          setErrorMsg(`Could not load your roadmap for "${primaryGoal}". Please click 'Try Again' to retry.`);
        }
      } finally {
        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(false);
        }
      }
    }

    loadRoadmap();
    return () => { isMounted = false; };
  }, [goalsSignature, uid, profileLoading]);

  // Explicit Regenerate Handler - Preserves completed task progress and real AI generation
  const handleRegenerateRoadmap = async () => {
    if (!primaryGoal || isRegenerating || isGenerating) return;
    setIsRegenerating(true);
    setErrorMsg("");

    try {
      console.log(`[UI-ROADMAP] Regenerating AI roadmap for: "${primaryGoal}"`);
      const context = buildUserAIContext(user);
      context.primaryGoal = primaryGoal;
      context.customGoal = primaryGoal;
      const newRoadmap = await fetchAICareerRoadmap(context);

      if (newRoadmap) {
        setRoadmapData(newRoadmap);
        await saveUserRoadmapToFirestore(uid, newRoadmap, primaryGoal, userGoalVersion);
        setActionSuccessMsg(`Your personalized AI roadmap for "${primaryGoal}" has been regenerated.`);
        setTimeout(() => setActionSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error("Regenerate roadmap error:", err);
      setErrorMsg("Failed to generate AI roadmap. Your custom goal is safely preserved in Firebase. Click 'Try Again' to retry.");
    } finally {
      setIsRegenerating(false);
    }
  };

  // Immediate Goal Switching: Promote secondary goal to primary
  const handleSwitchPrimary = async (targetGoalTitle) => {
    if (!targetGoalTitle || targetGoalTitle.toLowerCase() === primaryGoal.toLowerCase() || isActionLoading) return;
    setIsActionLoading(true);
    setActionSuccessMsg(`Updating your roadmap to focus on "${targetGoalTitle}"...`);
    try {
      if (switchPrimaryGoal) {
        await switchPrimaryGoal(targetGoalTitle);
      }
      setActionSuccessMsg(`"${targetGoalTitle}" is now your Primary Goal! Previous goal is saved as Secondary.`);
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err) {
      console.error("Error switching primary goal:", err);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Add a secondary goal (from suggestion chips or custom text)
  const handleAddGoal = async (goalToAdd) => {
    const trimmed = String(goalToAdd || newGoalInput).trim();
    if (!trimmed || isActionLoading) return;
    if (allGoals.some(g => g.toLowerCase() === trimmed.toLowerCase())) {
      setActionSuccessMsg(`"${trimmed}" is already in your goals.`);
      setTimeout(() => setActionSuccessMsg(""), 3000);
      setNewGoalInput("");
      return;
    }
    setIsActionLoading(true);
    setActionSuccessMsg(`Adding "${trimmed}" and updating your roadmap...`);
    try {
      if (uid) {
        await saveCustomGoalToFirestore(uid, { title: trimmed, isPrimary: false });
      }
      if (addGoal) {
        await addGoal(trimmed);
      }
      setNewGoalInput("");
      setShowAddGoalModal(false);
      setActionSuccessMsg(`Added "${trimmed}" as a secondary goal. Your unified roadmap has been updated.`);
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err) {
      console.error("Error adding goal:", err);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Remove a secondary goal
  const handleRemoveGoal = async (targetGoalTitle) => {
    if (!targetGoalTitle || isActionLoading) return;
    setIsActionLoading(true);
    setActionSuccessMsg(`Updating your roadmap...`);
    try {
      if (removeGoal) {
        await removeGoal(targetGoalTitle);
      }
      setActionSuccessMsg(`Removed "${targetGoalTitle}". Your roadmap has been updated.`);
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err) {
      console.error("Error removing goal:", err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const [activeRoadmapTab, setActiveRoadmapTab] = useState("all");

  // Calculate dynamic roadmaps for ALL selected goals (Requirement 5)
  const roadmapsList = useMemo(() => {
    // Stale check: verify roadmapData actually matches the currently selected primaryGoal
    const storedPrimary = (roadmapData?.primaryGoal || roadmapData?.targetRole || roadmapData?.goalTitle || "").toLowerCase().trim();
    const currentPrimary = (primaryGoal || "").toLowerCase().trim();
    const isMatchingData = Boolean(roadmapData && (!storedPrimary || !currentPrimary || storedPrimary === currentPrimary));

    // 1. If roadmapData has explicit allRoadmaps and matches current primaryGoal
    if (isMatchingData && Array.isArray(roadmapData?.allRoadmaps) && roadmapData.allRoadmaps.length > 0) {
      return roadmapData.allRoadmaps.map((rm, idx) => {
        const stats = calculateRoadmapStats(rm.phases || [], completedMilestones);
        return {
          ...rm,
          label: rm.label || `Roadmap ${idx + 1}`,
          goalTitle: rm.goalTitle || (idx === 0 ? primaryGoal : secondaryGoals[idx - 1] || `Goal ${idx + 1}`),
          priority: idx === 0 || rm.priority === "primary" ? "primary" : "secondary",
          phases: stats.phases,
          totalTasks: stats.totalTasks,
          completedTasks: stats.completedTasks,
          overallProgress: stats.overallProgress
        };
      });
    }

    // 2. If roadmapData has phases for primary goal and matches current primaryGoal
    if (isMatchingData && roadmapData?.phases && Array.isArray(roadmapData.phases)) {
      const stats = calculateRoadmapStats(roadmapData.phases, completedMilestones);
      const primaryRm = {
        id: toGoalId(primaryGoal),
        label: "Roadmap 1",
        goalTitle: primaryGoal,
        priority: "primary",
        summary: roadmapData.summary || `Strategic preparation roadmap for ${primaryGoal}.`,
        phases: stats.phases,
        totalTasks: stats.totalTasks,
        completedTasks: stats.completedTasks,
        overallProgress: stats.overallProgress
      };

      const secondaryRms = secondaryGoals.map((sec, sIdx) => {
        const secSingle = buildSingleGoalRoadmap(sec, "secondary", completedMilestones);
        return {
          ...secSingle,
          label: `Roadmap ${sIdx + 2}`,
          goalTitle: sec,
          priority: "secondary"
        };
      });

      return [primaryRm, ...secondaryRms];
    }

    // No dummy fallback - only authentic AI roadmap data is rendered
    return [];
  }, [roadmapData, completedMilestones, primaryGoal, secondaryGoals, isGenerating, loadingCache]);

  const totalAllTasks = roadmapsList.reduce((acc, rm) => acc + (rm.totalTasks || 0), 0);
  const completedAllTasks = roadmapsList.reduce((acc, rm) => acc + (rm.completedTasks || 0), 0);
  const overallProgress = totalAllTasks > 0 ? Math.round((completedAllTasks / totalAllTasks) * 100) : 0;

  const displayedRoadmaps = useMemo(() => {
    if (activeRoadmapTab === "all") return roadmapsList;
    return roadmapsList.filter(rm => (rm.goalTitle || "").toLowerCase() === activeRoadmapTab.toLowerCase());
  }, [roadmapsList, activeRoadmapTab]);

  // Backward compatibility alias for single-roadmap callers
  const currentPhases = displayedRoadmaps[0]?.phases || [];

  // Immediate Task Completion & Toggle Handler (Supports Undo for Accidental Clicks)
  const handleToggleCompleted = async (mId, shouldComplete, goalTitle = primaryGoal) => {
    if (!mId) return;
    const stringId = String(mId).trim();
    const isCurrentlyDone = completedMilestones.includes(stringId);

    const willBeDone = typeof shouldComplete === "boolean" ? shouldComplete : !isCurrentlyDone;

    // Optimistic UI update
    let nextCompleted;
    if (willBeDone) {
      nextCompleted = Array.from(new Set([...completedMilestones, stringId]));
    } else {
      nextCompleted = completedMilestones.filter(id => id !== stringId);
    }
    setCompletedMilestones(nextCompleted);

    try {
      if (completeRoadmapTask) {
        await completeRoadmapTask(stringId, willBeDone, goalTitle);
      } else {
        await updateRoadmapTaskCompletionInFirestore(uid, stringId, willBeDone, goalTitle);
        if (addXP) {
          addXP(willBeDone ? 100 : -100);
        }
      }
      if (!willBeDone) {
        setActionSuccessMsg("Milestone unmarked. Set back to in progress.");
        setTimeout(() => setActionSuccessMsg(""), 3000);
      } else {
        setActionSuccessMsg("Milestone completed! +100 XP gained.");
        setTimeout(() => setActionSuccessMsg(""), 3000);
      }
    } catch (err) {
      console.error("Error toggling task completion:", err);
    }
  };

  // Open Web Resources Modal
  const handleOpenResourcesModal = async (milestone, phaseName = "") => {
    setActiveResourceModal({ ...milestone, phaseName });
    
    if (Array.isArray(milestone.resources) && milestone.resources.length > 0) {
      setModalResources(milestone.resources);
      setLoadingResources(false);
      return;
    }

    setLoadingResources(true);
    try {
      const context = buildUserAIContext(user);
      const generated = await fetchAIWebResources(milestone.title, phaseName, context);
      if (Array.isArray(generated) && generated.length > 0) {
        setModalResources(generated);
      } else {
        throw new Error("Empty resources returned");
      }
    } catch (err) {
      console.warn("Could not fetch extra resources, providing verified search links:", err.message);
      setModalResources([
        {
          title: `${milestone.title} Complete Study Guide`,
          type: "Official Reference",
          url: `https://www.google.com/search?q=${encodeURIComponent(milestone.title + " " + (primaryGoal || "") + " complete guide")}`,
          description: `Curated learning material covering ${milestone.title}.`,
          relevance: "Directly bridges milestone preparation requirements."
        },
        {
          title: `${milestone.title} Video Tutorials`,
          type: "Video Course",
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(milestone.title + " " + (primaryGoal || "") + " tutorial")}`,
          description: `Comprehensive video walkthroughs and lecture explanations for ${milestone.title}.`,
          relevance: "Visual conceptual reinforcement."
        }
      ]);
    } finally {
      setLoadingResources(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content roadmap-main">
        {/* Top Header */}
        <div className="roadmap-header-row">
          <div>
            <div className="roadmap-eyebrow">
              <span className="material-symbols-outlined icon-spark">auto_awesome</span>
              <span>Unified Career Roadmap</span>
            </div>
            <h1 className="roadmap-title">
              {primaryGoal ? `Roadmap: ${primaryGoal}` : "Personalized Career Roadmap"}
            </h1>
            <p className="roadmap-sub">
              {primaryGoal ? (
                <>
                  ONE unified roadmap centered on <strong>{primaryGoal}</strong>. Secondary goals are intelligently incorporated as supporting milestones.
                </>
              ) : (
                "Set your primary career goal to generate your personalized AI roadmap."
              )}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            {primaryGoal && (
              <button
                type="button"
                className="btn-gp-secondary"
                onClick={handleRegenerateRoadmap}
                disabled={isRegenerating || isGenerating}
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                  {isRegenerating ? "hourglass_top" : "refresh"}
                </span>
                <span>{isRegenerating ? "Regenerating..." : "Regenerate Roadmap"}</span>
              </button>
            )}

            <div className="roadmap-overall-pill">
              <div className="pill-pct">{overallProgress}%</div>
              <div className="pill-lbl">{primaryGoal ? `${primaryGoal} Progress` : "Progress"}</div>
            </div>
          </div>
        </div>

        {/* Action feedback / success alert */}
        {actionSuccessMsg && (
          <div style={{
            background: "#ECFDF5",
            border: "1px solid #A7F3D0",
            color: "#065F46",
            padding: "12px 18px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "0.92rem",
            fontWeight: 600
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>check_circle</span>
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* Active Goals Management Section */}
        <div className="gp-card" style={{ padding: "22px 24px", background: "#FFFFFF", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "14px" }}>
            <div>
              <h2 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0, display: "flex", alignItems: "center", gap: "8px", color: "#0F172A" }}>
                <span className="material-symbols-outlined" style={{ color: "#EA580C" }}>track_changes</span>
                Active Goal Management
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "#64748B" }}>
                1 Primary Goal &amp; supporting Secondary Goals. Secondary goals reinforce your main roadmap.
              </p>
            </div>

            <button
              type="button"
              className="btn-gp-primary"
              onClick={() => setShowAddGoalModal(!showAddGoalModal)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                fontSize: "0.85rem",
                borderRadius: "8px",
                fontWeight: 700
              }}
            >
              <FaPlus style={{ fontSize: "12px" }} />
              <span>+ Add Goal</span>
            </button>
          </div>

          {/* Add Goal Drawer with Filtered Recommendations */}
          {showAddGoalModal && (
            <div style={{
              background: "#FFF7ED",
              border: "1px solid #FFEDD5",
              borderRadius: "12px",
              padding: "18px 20px",
              marginBottom: "20px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#9A3412", display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaLightbulb />
                  <span>Suggested Secondary Goals for "{primaryGoal}":</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddGoalModal(false)}
                  style={{ background: "none", border: "none", color: "#9A3412", cursor: "pointer", fontWeight: 800 }}
                >
                  ✕
                </button>
              </div>

              {/* Filtered Suggestion Chips */}
              {suggestedOptions.length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                  {suggestedOptions.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleAddGoal(sug)}
                      disabled={isActionLoading}
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #FDBA74",
                        color: "#9A3412",
                        padding: "6px 14px",
                        borderRadius: "999px",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        transition: "all 0.15s ease"
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#EA580C"; e.currentTarget.style.color = "#FFFFFF"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#FFFFFF"; e.currentTarget.style.color = "#9A3412"; }}
                    >
                      <span>+ {sug}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: "0.82rem", color: "#9A3412", margin: "0 0 12px" }}>
                  All suggested goals are already active in your profile!
                </p>
              )}

              {/* Or type a custom goal */}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleAddGoal(); }} 
                style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}
              >
                <input
                  type="text"
                  placeholder="Or enter a custom secondary goal..."
                  value={newGoalInput}
                  onChange={(e) => setNewGoalInput(e.target.value)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "1px solid #CBD5E1",
                    fontSize: "0.85rem",
                    flex: "1",
                    minWidth: "240px",
                    outline: "none",
                    background: "#FFFFFF"
                  }}
                  disabled={isActionLoading}
                />
                <button
                  type="submit"
                  className="btn-gp-primary"
                  disabled={!newGoalInput.trim() || isActionLoading}
                  style={{ padding: "8px 16px", fontSize: "0.85rem", borderRadius: "8px", fontWeight: 700 }}
                >
                  Add Custom Goal
                </button>
              </form>
            </div>
          )}

          {/* Goals Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "16px" }}>
            {/* PRIMARY GOAL CARD */}
            {primaryGoal && (
              <div style={{
                background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
                border: "2px solid #EA580C",
                borderRadius: "12px",
                padding: "16px 20px",
                position: "relative"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{
                    background: "#EA580C",
                    color: "#FFFFFF",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: "999px",
                    letterSpacing: "0.04em"
                  }}>
                    ★ PRIMARY GOAL
                  </span>
                  <span style={{ fontWeight: 800, fontSize: "1.15rem", color: "#EA580C" }}>
                    {overallProgress}%
                  </span>
                </div>

                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, margin: "6px 0", color: "#1E293B" }}>
                  {primaryGoal}
                </h3>

                <p style={{ margin: "2px 0 10px", fontSize: "0.82rem", color: "#9A3412" }}>
                  Central Roadmap Objective
                </p>

                <div style={{ background: "rgba(234, 88, 12, 0.15)", borderRadius: "999px", height: "6px", overflow: "hidden", margin: "10px 0" }}>
                  <div style={{
                    background: "#EA580C",
                    height: "100%",
                    width: `${overallProgress}%`,
                    transition: "width 0.3s ease"
                  }} />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
                  <span style={{ fontSize: "0.8rem", color: "#9A3412", fontWeight: 600 }}>
                    Active Centerpiece
                  </span>
                  <span style={{
                    background: "#1E293B",
                    color: "#FFFFFF",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    fontSize: "0.75rem",
                    fontWeight: 700
                  }}>
                    Roadmap Target ✓
                  </span>
                </div>
              </div>
            )}

            {/* SECONDARY GOALS CARDS */}
            {secondaryGoals.map((secGoal) => {
              return (
                <div key={secGoal} style={{
                  background: "#F8FAFC",
                  border: "1px solid #CBD5E1",
                  borderRadius: "12px",
                  padding: "16px 20px"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{
                      background: "#EFF6FF",
                      color: "#1D4ED8",
                      border: "1px solid #BFDBFE",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "3px 10px",
                      borderRadius: "999px"
                    }}>
                      SECONDARY GOAL
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(secGoal)}
                      disabled={isActionLoading}
                      style={{
                        background: "transparent",
                        color: "#EF4444",
                        border: "none",
                        fontSize: "0.9rem",
                        cursor: "pointer",
                        fontWeight: 700,
                        padding: "2px 6px"
                      }}
                      title="Remove this secondary goal"
                    >
                      ✕
                    </button>
                  </div>

                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: "6px 0", color: "#1E293B" }}>
                    {secGoal}
                  </h3>

                  <p style={{ margin: "2px 0 12px", fontSize: "0.8rem", color: "#64748B" }}>
                    Supporting milestone area in primary roadmap
                  </p>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "12px" }}>
                    <button
                      type="button"
                      onClick={() => handleSwitchPrimary(secGoal)}
                      disabled={isActionLoading}
                      style={{
                        background: "#EA580C",
                        color: "#FFFFFF",
                        border: "none",
                        padding: "6px 14px",
                        borderRadius: "6px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        boxShadow: "0 2px 4px rgba(234, 88, 12, 0.2)"
                      }}
                      title="Promote this secondary goal to Primary Goal"
                    >
                      <span>★ Make Primary</span>
                    </button>

                    <span style={{ fontSize: "0.76rem", color: "#64748B", fontStyle: "italic" }}>
                      Integrated into roadmap
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* First time generating background banner */}
        {isGenerating && (
          <div style={{
            background: "#FFF7ED",
            border: "1px solid #FFEDD5",
            borderRadius: "12px",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "#9A3412"
          }}>
            <div style={{
              width: "20px",
              height: "20px",
              border: "2px solid rgba(234, 88, 12, 0.2)",
              borderTop: "2px solid #EA580C",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              flexShrink: 0
            }} />
            <span style={{ fontSize: "0.92rem", fontWeight: 500 }}>
              Updating your roadmap for <strong>{primaryGoal}</strong>...
            </span>
          </div>
        )}

        {/* Error message with Try Again */}
        {errorMsg && (
          <div style={{ 
            background: "#FEF2F2", 
            border: "1px solid #FCA5A5", 
            color: "#991B1B", 
            padding: "14px 20px", 
            borderRadius: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <FaExclamationTriangle />
              <span style={{ fontSize: "0.92rem" }}>{errorMsg}</span>
            </div>
            <button
              type="button"
              className="btn-gp-secondary"
              onClick={handleRegenerateRoadmap}
              style={{ fontSize: "0.85rem", padding: "6px 14px" }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* No Goal Selected Banner */}
        {allGoals.length === 0 && !profileLoading && (
          <div className="gp-card" style={{ padding: "40px 24px", textAlign: "center" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "48px", color: "#EA580C", marginBottom: "12px" }}>
              track_changes
            </span>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "8px" }}>No Primary Goal Selected Yet</h2>
            <p style={{ color: "#64748B", marginBottom: "20px" }}>
              Please set your primary career goal in Goal Setup so GoalPilot AI can synthesize your unified roadmap.
            </p>
            <Link to="/profile-setup" className="btn-gp-primary" style={{ padding: "10px 24px", borderRadius: "999px", textDecoration: "none" }}>
              Go to Goal Setup →
            </Link>
          </div>
        )}

        {/* Multi-Goal Roadmaps Navigation Tabs (Requirement 5) */}
        {roadmapsList.length > 1 && (
          <div style={{
            display: "flex",
            gap: "10px",
            overflowX: "auto",
            padding: "8px 0 16px 0",
            marginBottom: "8px",
            alignItems: "center"
          }}>
            <button
              type="button"
              onClick={() => setActiveRoadmapTab("all")}
              style={{
                padding: "8px 18px",
                borderRadius: "999px",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: "pointer",
                border: "1px solid",
                background: activeRoadmapTab === "all" ? "#1E293B" : "#FFFFFF",
                color: activeRoadmapTab === "all" ? "#FFFFFF" : "#475569",
                borderColor: activeRoadmapTab === "all" ? "#1E293B" : "#CBD5E1",
                boxShadow: activeRoadmapTab === "all" ? "0 2px 6px rgba(0,0,0,0.15)" : "none",
                whiteSpace: "nowrap"
              }}
            >
              All Roadmaps ({roadmapsList.length})
            </button>

            {roadmapsList.map((rm, idx) => {
              const isSelected = activeRoadmapTab.toLowerCase() === (rm.goalTitle || "").toLowerCase();
              return (
                <button
                  key={rm.goalTitle || idx}
                  type="button"
                  onClick={() => setActiveRoadmapTab(rm.goalTitle)}
                  style={{
                    padding: "8px 18px",
                    borderRadius: "999px",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: "1px solid",
                    background: isSelected ? "#EA580C" : "#FFFFFF",
                    color: isSelected ? "#FFFFFF" : "#475569",
                    borderColor: isSelected ? "#EA580C" : "#CBD5E1",
                    boxShadow: isSelected ? "0 2px 6px rgba(234, 88, 12, 0.25)" : "none",
                    whiteSpace: "nowrap",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  <span>{rm.label || `Roadmap ${idx + 1}`}: {rm.goalTitle}</span>
                  {rm.priority === "primary" && <span style={{ color: isSelected ? "#FEF08A" : "#EA580C" }}>★</span>}
                  <span style={{
                    background: isSelected ? "rgba(255,255,255,0.2)" : "#F1F5F9",
                    color: isSelected ? "#FFFFFF" : "#64748B",
                    fontSize: "0.75rem",
                    padding: "2px 6px",
                    borderRadius: "999px"
                  }}>
                    {rm.overallProgress}%
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Loading State Skeleton during roadmap synthesis (Requirement 5) */}
        {(isGenerating || loadingCache) && displayedRoadmaps.length === 0 && (
          <div className="gp-card" style={{ padding: "48px 24px", textAlign: "center", background: "#FFF7ED", border: "1px solid #FFEDD5", borderRadius: "14px", marginBottom: "24px" }}>
            <div style={{
              width: "36px",
              height: "36px",
              border: "3px solid rgba(234, 88, 12, 0.2)",
              borderTop: "3px solid #EA580C",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 16px auto"
            }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1E293B", marginBottom: "8px" }}>
              Synthesizing Personalized AI Roadmap...
            </h3>
            <p style={{ color: "#9A3412", fontSize: "0.92rem", maxWidth: "520px", margin: "0 auto" }}>
              GoalPilot AI is analyzing requirements, milestones, and actionable tasks tailored specifically for <strong>"{primaryGoal}"</strong>.
            </p>
          </div>
        )}

        {/* Multi-Goal Roadmaps Stack (Requirement 5: Clearly separated by goal) */}
        {displayedRoadmaps.length > 0 && (
          <div className="roadmaps-master-container" style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
            {displayedRoadmaps.map((rm, rmIdx) => {
              const rmPhases = rm.phases || [];
              const isPrimary = rm.priority === "primary";

              return (
                <section 
                  key={rm.id || rm.goalTitle || rmIdx} 
                  className="roadmap-goal-section" 
                  aria-label={`${rm.label}: ${rm.goalTitle}`}
                >
                  {/* Distinct Roadmap Goal Header Banner */}
                  <div style={{
                    background: isPrimary 
                      ? "linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)" 
                      : "linear-gradient(135deg, #F8FAFC 0%, #FFFFFF 100%)",
                    border: isPrimary ? "2px solid #EA580C" : "1px solid #CBD5E1",
                    borderRadius: "14px",
                    padding: "20px 24px",
                    marginBottom: "18px",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.03)"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span style={{
                          background: isPrimary ? "#EA580C" : "#2563EB",
                          color: "#FFFFFF",
                          fontSize: "0.74rem",
                          fontWeight: 800,
                          padding: "4px 12px",
                          borderRadius: "999px",
                          letterSpacing: "0.04em",
                          textTransform: "uppercase"
                        }}>
                          {rm.label || `Roadmap ${rmIdx + 1}`} • {isPrimary ? "★ Primary Goal" : "Secondary Goal"}
                        </span>
                        <span style={{ fontSize: "0.85rem", color: "#64748B", fontWeight: 600 }}>
                          {rm.completedTasks} / {rm.totalTasks} Tasks Completed
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {!isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSwitchPrimary(rm.goalTitle)}
                            disabled={isActionLoading}
                            style={{
                              background: "#EA580C",
                              color: "#FFFFFF",
                              border: "none",
                              padding: "6px 14px",
                              borderRadius: "6px",
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              boxShadow: "0 2px 4px rgba(234, 88, 12, 0.2)"
                            }}
                            title={`Promote "${rm.goalTitle}" to Primary Goal`}
                          >
                            <span>★ Make Primary</span>
                          </button>
                        )}
                        <span style={{ fontSize: "1.25rem", fontWeight: 800, color: isPrimary ? "#EA580C" : "#2563EB" }}>
                          {rm.overallProgress}%
                        </span>
                      </div>
                    </div>

                    <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: "6px 0 4px", color: "#1E293B" }}>
                      {rm.label || `Roadmap ${rmIdx + 1}`} → {rm.goalTitle}
                    </h2>
                    <p style={{ margin: "4px 0 0 0", fontSize: "0.88rem", color: "#475569" }}>
                      {rm.summary || `Dedicated 4-phase preparation roadmap for ${rm.goalTitle}.`}
                    </p>

                    {/* Progress bar for this specific roadmap */}
                    <div style={{ width: "100%", background: "#E2E8F0", height: "6px", borderRadius: "999px", marginTop: "14px", overflow: "hidden" }}>
                      <div style={{
                        width: `${rm.overallProgress}%`,
                        background: isPrimary ? "linear-gradient(90deg, #EA580C, #F97316)" : "linear-gradient(90deg, #2563EB, #3B82F6)",
                        height: "100%",
                        borderRadius: "999px",
                        transition: "width 0.3s ease"
                      }} />
                    </div>

                    {/* Next Recommended Action Banner (Requirement 3: Step 6) */}
                    {(rm.nextRecommendedAction || roadmapData?.nextRecommendedAction) && (
                      <div style={{
                        marginTop: "16px",
                        padding: "12px 18px",
                        background: isPrimary ? "#FFFBEB" : "#F0F9FF",
                        border: isPrimary ? "1px solid #FDE68A" : "1px solid #BAE6FD",
                        borderRadius: "10px",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        fontSize: "0.88rem"
                      }}>
                        <span className="material-symbols-outlined" style={{ color: isPrimary ? "#D97706" : "#0284C7", fontSize: "20px" }}>
                          arrow_circle_right
                        </span>
                        <div>
                          <strong style={{ color: isPrimary ? "#92400E" : "#0369A1", marginRight: "6px" }}>
                            Next Recommended Action:
                          </strong>
                          <span style={{ color: "#334155", fontWeight: 500 }}>
                            {rm.nextRecommendedAction || roadmapData?.nextRecommendedAction}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4 Phases for this Goal */}
                  <div className="roadmap-phases-stack">
                    {rmPhases.map((phase, pIdx) => {
                      const phaseMilestones = phase.milestones || phase.tasks || [];
                      const doneCount = phaseMilestones.filter(m => m.completed || completedMilestones.includes(m.id)).length;
                      const phasePct = phaseMilestones.length > 0 ? Math.round((doneCount / phaseMilestones.length) * 100) : 0;
                      const isPhaseDone = phasePct === 100;
                      const isPhaseActive = !isPhaseDone && (pIdx === 0 || phaseMilestones.some(m => completedMilestones.includes(m.id)));

                      return (
                        <div 
                          key={phase.id || pIdx} 
                          className={`gp-card phase-card ${isPhaseActive ? "phase-active" : isPhaseDone ? "phase-done" : ""}`}
                        >
                          <div className="phase-card-header">
                            <div className="phase-header-left">
                              <span className={`phase-index-badge ${isPhaseDone ? "badge-done" : isPhaseActive ? "badge-active" : ""}`}>
                                {isPhaseDone ? "✓" : pIdx + 1}
                              </span>
                              <div>
                                <h3 className="phase-name">{phase.name || phase.title}</h3>
                                <p className="phase-desc">{phase.description}</p>
                              </div>
                            </div>

                            <div className="phase-header-right">
                              <span className="phase-duration-tag">
                                <span className="material-symbols-outlined duration-ic">schedule</span>
                                <span>{doneCount} / {phaseMilestones.length} Tasks ({phasePct}%)</span>
                              </span>
                              <span className={`phase-status-tag ${
                                phasePct === 100 ? "status-completed" : phasePct > 0 ? "status-in-progress" : "status-not-started"
                              }`}>
                                {phasePct === 100 ? "Completed" : phasePct > 0 ? "In Progress" : "Not Started"}
                              </span>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="phase-progress-bar-wrap">
                            <div className="phase-progress-bar-fill" style={{ width: `${phasePct}%` }} />
                          </div>

                          {/* Phase Milestones */}
                          <div className="phase-milestones-list">
                            {phaseMilestones.map((m) => {
                              const isDone = m.completed || completedMilestones.includes(m.id);

                              return (
                                <div key={m.id} className={`milestone-item-card ${isDone ? "item-completed" : ""}`}>
                                  <div 
                                    className={`milestone-checkbox ${isDone ? "checked" : ""}`}
                                    onClick={() => handleToggleCompleted(m.id, !isDone, rm.goalTitle)}
                                    role="button"
                                    tabIndex={0}
                                    title={isDone ? "Task Completed (Click to undo)" : "Mark as Completed"}
                                  >
                                    {isDone ? "✓" : ""}
                                  </div>

                                  <div className="milestone-content-area">
                                    <div className="milestone-top-row">
                                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                        <span className="milestone-title">{m.title}</span>
                                        <span style={{
                                          background: isPrimary ? "#FFF7ED" : "#EFF6FF",
                                          color: isPrimary ? "#EA580C" : "#1D4ED8",
                                          border: isPrimary ? "1px solid #FFEDD5" : "1px solid #BFDBFE",
                                          fontSize: "0.72rem",
                                          fontWeight: 700,
                                          padding: "2px 8px",
                                          borderRadius: "6px"
                                        }}>
                                          {rm.goalTitle}
                                        </span>
                                      </div>
                                      <span className="milestone-hours">~{m.estimatedHours || 15}h</span>
                                    </div>

                                    {m.description && (
                                      <p className="milestone-desc-txt">{m.description}</p>
                                    )}

                                    <div className="milestone-action-row" style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "12px", flexWrap: "wrap" }}>
                                      {isDone ? (
                                        <>
                                          <button
                                            type="button"
                                            className="btn-gp-completed"
                                            onClick={() => handleToggleCompleted(m.id, false, rm.goalTitle)}
                                            title="Milestone completed. Click to unmark."
                                            style={{
                                              display: "inline-flex",
                                              alignItems: "center",
                                              gap: "6px",
                                              background: "#ECFDF5",
                                              border: "1px solid #A7F3D0",
                                              color: "#047857",
                                              fontWeight: 700,
                                              fontSize: "0.82rem",
                                              padding: "6px 14px",
                                              borderRadius: "8px",
                                              cursor: "pointer",
                                              transition: "all 0.2s ease"
                                            }}
                                          >
                                            <span className="material-symbols-outlined" style={{ fontSize: "16px", color: "#059669" }}>check_circle</span>
                                            <span>✓ Completed</span>
                                          </button>

                                          <button
                                            type="button"
                                            onClick={() => handleToggleCompleted(m.id, false, rm.goalTitle)}
                                            title="Clicked by mistake? Click here to undo and mark as incomplete"
                                            style={{
                                              display: "inline-flex",
                                              alignItems: "center",
                                              gap: "5px",
                                              background: "#FFF7ED",
                                              border: "1px solid #FDBA74",
                                              color: "#C2410C",
                                              fontWeight: 700,
                                              fontSize: "0.78rem",
                                              padding: "6px 12px",
                                              borderRadius: "8px",
                                              cursor: "pointer",
                                              transition: "all 0.2s ease"
                                            }}
                                          >
                                            <span className="material-symbols-outlined" style={{ fontSize: "15px" }}>undo</span>
                                            <span>Undo / Mark Incomplete</span>
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          className="btn-gp-mark-complete"
                                          onClick={() => handleToggleCompleted(m.id, true, rm.goalTitle)}
                                          style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "6px",
                                            background: "#EA580C",
                                            border: "none",
                                            color: "#FFFFFF",
                                            fontWeight: 700,
                                            fontSize: "0.82rem",
                                            padding: "6px 14px",
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                            boxShadow: "0 2px 6px rgba(234, 88, 12, 0.25)"
                                          }}
                                        >
                                          <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>check_box_outline_blank</span>
                                          <span>Mark as Completed</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        id={`btn-resources-${m.id}`}
                                        aria-label={`View Resources for ${m.title}`}
                                        className="btn-gp-secondary btn-sm"
                                        onClick={() => handleOpenResourcesModal(m, phase.name || phase.title)}
                                        style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.8rem", padding: "6px 14px", borderRadius: "8px" }}
                                      >
                                        <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>menu_book</span>
                                        <span>View Resources</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Skeleton State when generating first time */}
        {currentPhases.length === 0 && isGenerating && (
          <div className="roadmap-phases-stack">
            {[1, 2].map((placeholder) => (
              <div key={placeholder} className="gp-card phase-card" style={{ opacity: 0.6 }}>
                <div style={{ height: "28px", background: "#E2E8F0", borderRadius: "6px", width: "45%", marginBottom: "12px" }} />
                <div style={{ height: "16px", background: "#F1F5F9", borderRadius: "4px", width: "70%", marginBottom: "20px" }} />
                <div style={{ height: "8px", background: "#E2E8F0", borderRadius: "999px", marginBottom: "24px" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ height: "40px", background: "#F8FAFC", borderRadius: "8px" }} />
                  <div style={{ height: "40px", background: "#F8FAFC", borderRadius: "8px" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Web Resources Modal */}
        {activeResourceModal && (
          <div className="roadmap-modal-overlay" onClick={() => setActiveResourceModal(null)}>
            <div className="roadmap-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-row">
                <div>
                  <span className="modal-eyebrow">{activeResourceModal.phaseName || "Milestone Resource Hub"}</span>
                  <h3 className="modal-title">{activeResourceModal.title}</h3>
                </div>
                <button 
                  type="button" 
                  className="modal-close-btn"
                  onClick={() => setActiveResourceModal(null)}
                >
                  ✕
                </button>
              </div>

              <div className="modal-body-content">
                {loadingResources ? (
                  <div style={{ textAlign: "center", padding: "30px" }}>
                    <div style={{
                      width: "32px",
                      height: "32px",
                      border: "3px solid rgba(234, 88, 12, 0.2)",
                      borderTop: "3px solid #EA580C",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                      margin: "0 auto 12px"
                    }} />
                    <p style={{ color: "#64748B", fontSize: "0.9rem" }}>Curating verified web resources with GoalPilot AI...</p>
                  </div>
                ) : (modalResources && modalResources.length > 0) ? (
                  <div className="resources-cards-list">
                    {modalResources.map((res, rIdx) => {
                      const validUrl = (res.url && res.url.startsWith("http")) 
                        ? res.url 
                        : `https://www.google.com/search?q=${encodeURIComponent((res.title || activeResourceModal.title) + " " + (primaryGoal || "guide"))}`;
                      return (
                        <div key={rIdx} className="resource-entry-card">
                          <div className="res-top-row">
                            <span className="res-type-tag">{res.type || "Learning Portal"}</span>
                            <a 
                              href={validUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="btn-gp-primary btn-sm"
                              style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.8rem", textDecoration: "none" }}
                            >
                              <span>Open Resource</span>
                              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>open_in_new</span>
                            </a>
                          </div>
                          <h4 className="res-card-title">{res.title}</h4>
                          <p className="res-card-desc">{res.description}</p>
                          {res.relevance && (
                            <div className="res-card-relevance">
                              💡 {res.relevance}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "32px 16px" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: "40px", color: "#EA580C", marginBottom: "8px" }}>menu_book</span>
                    <h4 style={{ color: "var(--text-primary, #1E293B)", fontSize: "1.1rem", marginBottom: "6px", fontWeight: 700 }}>
                      No Curated Resources Found
                    </h4>
                    <p style={{ color: "#64748B", fontSize: "0.9rem", marginBottom: "18px", maxWidth: "420px", margin: "0 auto 18px" }}>
                      We could not find pre-cached materials for this milestone. Click below to regenerate verified study resources or search Google.
                    </p>
                    <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn-gp-primary btn-sm"
                        onClick={() => handleOpenResourcesModal(activeResourceModal, activeResourceModal.phaseName)}
                        style={{ padding: "8px 18px", borderRadius: "8px" }}
                      >
                        Regenerate Resources with AI
                      </button>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent((activeResourceModal?.title || "") + " " + (primaryGoal || "") + " study materials complete guide")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-gp-secondary btn-sm"
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "8px 16px", borderRadius: "8px", textDecoration: "none" }}
                      >
                        <span>Search Google</span>
                        <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>open_in_new</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default PersonalizedRoadmap;
