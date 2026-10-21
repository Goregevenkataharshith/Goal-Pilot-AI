import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { 
  saveUserProfileToFirestore, 
  saveUserRoadmapToFirestore, 
  saveCustomGoalToFirestore,
  normalizeGoalsObject 
} from "../services/firebaseService";
import { fetchAICareerRoadmap } from "../services/api";
import { generateMultiGoalRoadmap, toGoalId } from "../utils/roadmapGenerator";
import GoalSelectionEngine from "../components/GoalSelectionEngine";

function ProfileSetup() {
  const navigate = useNavigate();
  const { user, firebaseUser, updateUserData } = useUser();
  const [saving, setSaving] = useState(false);
  const [setupError, setSetupError] = useState("");

  const handleSaveGoals = async (selectedGoals, primaryGoal, userGoalsData, directCustomGoalData = null) => {
    setSaving(true);
    setSetupError("");
    const uid = firebaseUser?.uid || user?.uid;

    try {
      if (!primaryGoal || !primaryGoal.trim()) {
        setSetupError("Please select or enter a valid goal.");
        setSaving(false);
        return;
      }

      const secondaryGoals = selectedGoals.filter(g => g !== primaryGoal);
      const structuredGoals = normalizeGoalsObject(user?.goals || {}, primaryGoal, selectedGoals, secondaryGoals);
      const nextGoalVersion = (typeof user?.goalVersion === "number" ? user.goalVersion : 1) + 1;
      
      const profileUpdates = {
        goals: structuredGoals,
        primaryGoal: primaryGoal,
        secondaryGoals: secondaryGoals,
        selectedGoal: primaryGoal,
        goal: primaryGoal,
        goalId: toGoalId(primaryGoal),
        selectedGoals: selectedGoals,
        userGoalsData: userGoalsData,
        targetRole: primaryGoal,
        goalVersion: nextGoalVersion,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      // 1. Update React state and local storage immediately
      await updateUserData(profileUpdates);

      // 2. Persist user profile to Firestore
      if (uid) {
        await saveUserProfileToFirestore(uid, { ...user, ...profileUpdates });
      }

      // 3. If there are custom goals, persist them to users/{uid}/goals/{goalId}
      if (uid) {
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
      }

      // 4. Navigate directly to Career Map to synthesize/display roadmap
      navigate("/career-map");
    } catch (err) {
      console.warn("ProfileSetup save warning:", err);
      navigate("/career-map");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content" style={{ padding: "32px 24px" }}>
        
        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#4f46e5", fontWeight: 700, fontSize: "0.9rem", textTransform: "uppercase" }}>
            <span className="material-symbols-outlined">track_changes</span>
            <span>Goal Discovery & Pathfinder Setup</span>
          </div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, margin: "6px 0", color: "var(--text-primary)" }}>
            Configure Your Primary & Secondary Goals
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Select from 300+ comprehensive goals across 15 categories, set your primary focus, or type any custom target.
          </p>
        </div>

        {/* Integrated Goal Selection Engine */}
        <GoalSelectionEngine
          initialSelectedGoals={user?.selectedGoals || (user?.primaryGoal ? [user.primaryGoal] : [])}
          initialPrimaryGoal={user?.primaryGoal || user?.selectedGoal || ""}
          initialUserGoalsData={user?.userGoalsData || []}
          onSaveGoals={handleSaveGoals}
          submitButtonText="Save Goals & Regenerate Masterplan →"
          isSubmitting={saving}
        />

      </main>
    </div>
  );
}

export default ProfileSetup;
