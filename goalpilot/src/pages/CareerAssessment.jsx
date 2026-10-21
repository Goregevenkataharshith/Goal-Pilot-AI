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

function CareerAssessment() {
  const navigate = useNavigate();
  const { user, firebaseUser, updateUserData } = useUser();
  const [saving, setSaving] = useState(false);

  const handleSaveGoals = async (selectedGoals, primaryGoal, userGoalsData, directCustomGoalData = null) => {
    setSaving(true);
    const uid = firebaseUser?.uid || user?.uid;

    try {
      const secondaryGoals = selectedGoals.filter(g => g !== primaryGoal);
      const structuredGoals = normalizeGoalsObject(user?.goals || {}, primaryGoal, selectedGoals, secondaryGoals);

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
        isCustom: Boolean(directCustomGoalData || userGoalsData.some(g => g.isCustom)),
        customGoal: primaryGoal,
        customGoalDetails: directCustomGoalData || userGoalsData.find(g => g.isCustom)?.customGoalDetails || null,
        description: directCustomGoalData?.description || "",
        currentLevel: directCustomGoalData?.currentLevel || "Beginner",
        targetDate: directCustomGoalData?.targetDate || null,
        dailyAvailableMinutes: directCustomGoalData?.dailyAvailableMinutes || 60,
        currentProgress: directCustomGoalData?.currentProgress || "Starting out",
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      const nextGoalVersion = (typeof user?.goalVersion === "number" ? user.goalVersion : 1) + 1;
      profileUpdates.goalVersion = nextGoalVersion;

      // 1. Save Profile Updates
      await updateUserData(profileUpdates);
      if (uid) {
        await saveUserProfileToFirestore(uid, { ...user, ...profileUpdates });

        // Save custom goals to subcollection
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

      navigate("/career-map");
    } catch (err) {
      console.error("CareerAssessment save error:", err);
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
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#6366f1", fontWeight: 700, fontSize: "0.9rem", textTransform: "uppercase" }}>
            <span className="material-symbols-outlined">explore</span>
            <span>Career Assessment & Goal Discovery</span>
          </div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, margin: "6px 0", color: "var(--text-primary)" }}>
            Discover & Select Your Career & Learning Goals
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Explore 300+ goals in education, exams, defence, AI, IT, skills, finance, languages, and fitness.
          </p>
        </div>

        {/* Integrated Goal Selection Engine */}
        <GoalSelectionEngine
          initialSelectedGoals={user?.selectedGoals || (user?.primaryGoal ? [user.primaryGoal] : [])}
          initialPrimaryGoal={user?.primaryGoal || user?.selectedGoal || ""}
          initialUserGoalsData={user?.userGoalsData || []}
          onSaveGoals={handleSaveGoals}
          submitButtonText="Generate Masterplan Roadmap →"
          isSubmitting={saving}
        />

      </main>
    </div>
  );
}

export default CareerAssessment;
