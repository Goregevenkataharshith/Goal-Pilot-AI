import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { getUserSkillGapFromFirestore, saveUserSkillGapToFirestore } from "../services/firebaseService";
import { fetchAISkillGap } from "../services/api";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import { 
  FaChartPie, 
  FaRobot, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaRedo,
  FaArrowRight,
  FaPlusCircle,
  FaBookOpen
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "./SkillGap.css";

function SkillGapAnalysis() {
  const { user, firebaseUser, profileLoading, getSkillName } = useUser();
  const selectedGoal = user?.primaryGoal || user?.selectedGoal || user?.targetRole || "";
  const rawSkills = Array.isArray(user?.skills) ? user.skills : [];
  const declaredSkills = rawSkills
    .map(s => (getSkillName ? getSkillName(s) : (typeof s === "string" ? s : s?.name || "")))
    .filter(s => s && s.toLowerCase() !== "no skills yet" && s.toLowerCase() !== "none");
  const hasNoSkills = declaredSkills.length === 0;

  const [gapData, setGapData] = useState(null);
  const [loadingCache, setLoadingCache] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isStaleUpdating, setIsStaleUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const uid = firebaseUser?.uid || user?.uid;
  const currentSkillsSignature = declaredSkills.map(s => String(s).toLowerCase().trim()).sort().join(",");

  useEffect(() => {
    let isMounted = true;

    async function loadSkillGap() {
      if (profileLoading) return;
      if (!selectedGoal) {
        setLoadingCache(false);
        return;
      }

      setErrorMsg("");

      try {
        // Step 1: Check Firestore cache
        const cached = await getUserSkillGapFromFirestore(uid, selectedGoal);
        
        if (cached && Array.isArray(cached.competencies) && isMounted) {
          setGapData(cached);
          setLoadingCache(false);

          // Step 2: Check if cached data is stale because skills changed
          const cachedSig = cached._skillsSignature || "";
          const skillsChanged = cachedSig !== currentSkillsSignature;

          if (skillsChanged) {
            // User updated skills! Keep displaying old cached data, but recalculate in background
            setIsStaleUpdating(true);
            const context = buildUserAIContext(user);
            const freshGap = await fetchAISkillGap(context);
            if (isMounted && freshGap && Array.isArray(freshGap.competencies)) {
              setGapData(freshGap);
              await saveUserSkillGapToFirestore(uid, freshGap, selectedGoal, declaredSkills);
            }
            if (isMounted) setIsStaleUpdating(false);
          }
          return;
        }

        // Step 3: No cache exists at all -> generate in background
        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(true);
        }

        const context = buildUserAIContext(user);
        const aiGap = await fetchAISkillGap(context);
        if (isMounted && aiGap && Array.isArray(aiGap.competencies)) {
          setGapData(aiGap);
          await saveUserSkillGapToFirestore(uid, aiGap, selectedGoal, declaredSkills);
        }
      } catch (err) {
        console.error("Skill Gap load error:", err);
        if (isMounted) {
          setErrorMsg("AI skill gap analysis is temporarily unavailable. Click 'Recalculate with AI' to try again.");
        }
      } finally {
        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(false);
          setIsStaleUpdating(false);
        }
      }
    }

    loadSkillGap();
    return () => { isMounted = false; };
  }, [selectedGoal, uid, currentSkillsSignature, profileLoading]);

  const handleRecalculate = async () => {
    if (!selectedGoal || isRefreshing || isGenerating) return;
    setIsRefreshing(true);
    setErrorMsg("");

    try {
      const context = buildUserAIContext(user);
      const aiGap = await fetchAISkillGap(context);
      if (aiGap && Array.isArray(aiGap.competencies)) {
        setGapData(aiGap);
        await saveUserSkillGapToFirestore(uid, aiGap, selectedGoal, declaredSkills);
      }
    } catch (err) {
      console.error("Recalculate error:", err);
      setErrorMsg("Failed to recalculate skill gaps. Please check your connection and try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const competencies = gapData?.competencies || [];
  const criticalGaps = competencies.filter(c => c.priority === "Critical" || c.status === "Critical Gap");
  const moderateGaps = competencies.filter(c => c.priority === "High" || c.status === "Gap Identified");
  const masteredSkills = competencies.filter(c => c.status === "Mastered" || c.status === "Proficient");

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content skillgap-main">
        {/* Header - Always renders immediately */}
        <div className="skillgap-header">
          <div>
            <div className="skillgap-eyebrow">
              <FaRobot className="eyebrow-ic" />
              <span>AI Competency Benchmark Engine</span>
            </div>
            <h1 className="skillgap-title">
              {selectedGoal ? `Skill Gap Analysis for ${selectedGoal}` : "Skill Gap Analysis"}
            </h1>
            <p className="skillgap-sub">
              {gapData?.overview || `Comparing your declared skills against the verified requirements for ${selectedGoal || "your career goal"}.`}
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            {selectedGoal && (
              <button
                type="button"
                className="btn-gp-secondary"
                onClick={handleRecalculate}
                disabled={isRefreshing || isGenerating}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <FaRedo className={isRefreshing ? "spin-icon" : ""} />
                <span>{isRefreshing ? "Analyzing Gaps..." : "Recalculate with AI"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Stale updating background banner */}
        {isStaleUpdating && (
          <div style={{
            background: "#EFF6FF",
            border: "1px solid #BFDBFE",
            borderRadius: "12px",
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: "#1E40AF",
            fontSize: "0.9rem"
          }}>
            <div style={{
              width: "16px",
              height: "16px",
              border: "2px solid rgba(59, 130, 246, 0.3)",
              borderTop: "2px solid #2563EB",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }} />
            <span>Updating skill analysis in the background based on your updated skills...</span>
          </div>
        )}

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
              GoalPilot AI is benchmarking your profile against <strong>{selectedGoal}</strong> requirements...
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
              onClick={handleRecalculate}
              style={{ fontSize: "0.85rem", padding: "6px 14px" }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* No Goal Selected Card */}
        {!selectedGoal && !profileLoading && (
          <div className="gp-card" style={{ padding: "40px 24px", textAlign: "center" }}>
            <FaChartPie style={{ fontSize: "48px", color: "#EA580C", marginBottom: "12px" }} />
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "8px" }}>No Career Goal Selected Yet</h2>
            <p style={{ color: "#64748B", marginBottom: "20px" }}>
              Please set your target career goal in Goal Setup so GoalPilot AI can run a skill gap comparison.
            </p>
            <Link to="/profile-setup" className="btn-gp-primary" style={{ padding: "10px 24px", borderRadius: "999px", textDecoration: "none" }}>
              Set Your Goal →
            </Link>
          </div>
        )}

        {/* Starting Status Banner: Reversible "No Skills Yet" with direct Add Skills button */}
        {selectedGoal && (
          <div className="gp-card" style={{
            background: hasNoSkills ? "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)" : "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
            border: hasNoSkills ? "1px solid #FDBA74" : "1px solid #86EFAC",
            padding: "18px 22px",
            borderRadius: "14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "14px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "28px", color: hasNoSkills ? "#EA580C" : "#16A34A" }}>
                {hasNoSkills ? "school" : "verified"}
              </span>
              <div>
                <div style={{ fontWeight: 800, color: hasNoSkills ? "#9A3412" : "#14532D", fontSize: "0.95rem" }}>
                  {hasNoSkills ? "No Skills Declared Yet (Starting at Beginner Level)" : `Declared Skills (${declaredSkills.length}): ${declaredSkills.join(", ")}`}
                </div>
                <div style={{ fontSize: "0.85rem", color: hasNoSkills ? "#C2410C" : "#166534", marginTop: "2px" }}>
                  {hasNoSkills 
                    ? "GoalPilot AI is mapping the foundational competencies and starting skills you should begin learning first. You can add or edit your skills anytime."
                    : "Your declared competencies have been credited against the industry/exam requirements below. You can update them anytime."}
                </div>
              </div>
            </div>

            <Link
              to="/skills"
              className="btn-gp-secondary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.85rem",
                padding: "8px 16px",
                textDecoration: "none",
                background: "#FFFFFF"
              }}
            >
              <FaPlusCircle style={{ color: "#EA580C" }} />
              <span>{hasNoSkills ? "Add Skills" : "Edit Skills"}</span>
            </Link>
          </div>
        )}

        {/* Summary Stats Row */}
        {competencies.length > 0 && (
          <div className="skillgap-stats-grid">
            <div className="gp-card stat-box red-border">
              <div className="stat-title">Critical Gaps</div>
              <div className="stat-value red-txt">{criticalGaps.length}</div>
              <div className="stat-sub">Immediate milestone focus</div>
            </div>

            <div className="gp-card stat-box yellow-border">
              <div className="stat-title">Moderate Gaps</div>
              <div className="stat-value yellow-txt">{moderateGaps.length}</div>
              <div className="stat-sub">Secondary skill building</div>
            </div>

            <div className="gp-card stat-box green-border">
              <div className="stat-title">Proficient / Mastered</div>
              <div className="stat-value green-txt">{masteredSkills.length}</div>
              <div className="stat-sub">Competencies credited</div>
            </div>
          </div>
        )}

        {/* Competencies Table / Stack */}
        {competencies.length > 0 && (
          <div className="skillgap-cards-stack">
            {competencies.map((comp, idx) => {
              const userPct = comp.userProficiency ?? (hasNoSkills ? 0 : 20);
              const reqPct = comp.requiredProficiency ?? 90;
              const gapVal = comp.gap ?? Math.max(0, reqPct - userPct);

              let statusClass = "status-moderate";
              if (comp.priority === "Critical" || comp.status === "Critical Gap") statusClass = "status-critical";
              if (comp.status === "Mastered" || comp.status === "Proficient") statusClass = "status-mastered";

              return (
                <div key={idx} className="gp-card competency-card">
                  <div className="comp-header">
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h3 className="comp-name">{comp.skill}</h3>
                        <span className="comp-category-pill">{comp.category || "Core Competency"}</span>
                      </div>
                      {comp.relatedPhase && (
                        <div style={{ fontSize: "0.8rem", color: "#64748B", marginTop: "4px" }}>
                          Aligned with: <strong>{comp.relatedPhase}</strong>
                        </div>
                      )}
                    </div>

                    <div className="comp-tags-right">
                      <span className={`comp-status-badge ${statusClass}`}>
                        {comp.status || (gapVal > 30 ? "Critical Gap" : "Gap Identified")}
                      </span>
                      <span className="comp-priority-tag">
                        Priority: {comp.priority || "High"}
                      </span>
                    </div>
                  </div>

                  {/* Progress Comparison Bar */}
                  <div className="comp-bar-container">
                    <div className="comp-bar-labels">
                      <span>Your Level: {userPct}%</span>
                      <span>Target Level: {reqPct}% (Gap: {gapVal}%)</span>
                    </div>
                    <div className="comp-bar-track">
                      <div className="comp-bar-user" style={{ width: `${Math.min(userPct, 100)}%` }}></div>
                      <div className="comp-bar-target-marker" style={{ left: `${Math.min(reqPct, 100)}%` }} title={`Target: ${reqPct}%`}></div>
                    </div>
                  </div>

                  {/* Recommended Action */}
                  {comp.recommendedAction && (
                    <div className="comp-action-box">
                      <div className="action-title">
                        <FaArrowRight style={{ fontSize: "12px", color: "#EA580C" }} />
                        <span>Recommended Learning Action:</span>
                      </div>
                      <div className="action-desc">{comp.recommendedAction}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Skeleton State when generating first time */}
        {competencies.length === 0 && isGenerating && (
          <div className="skillgap-cards-stack">
            {[1, 2, 3].map((placeholder) => (
              <div key={placeholder} className="gp-card competency-card" style={{ opacity: 0.6 }}>
                <div style={{ height: "24px", background: "#E2E8F0", borderRadius: "6px", width: "40%", marginBottom: "14px" }} />
                <div style={{ height: "16px", background: "#F1F5F9", borderRadius: "4px", width: "100%", marginBottom: "16px" }} />
                <div style={{ height: "30px", background: "#F8FAFC", borderRadius: "8px" }} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default SkillGapAnalysis;
