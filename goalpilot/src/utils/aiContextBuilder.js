// GoalPilot AI - Centralized User AI Context Builder

/**
 * Normalizes education into a consistent { degree, institution, year } structure.
 */
export function normalizeEducation(education) {
  if (!education) {
    return { degree: "Undergraduate", institution: "College / University", year: "1st Year" };
  }
  if (typeof education === "object" && education !== null) {
    return {
      degree: education.degree || "Undergraduate",
      institution: education.institution || "College / University",
      year: education.year || "1st Year"
    };
  }
  // If string, parse or fallback
  const str = String(education).trim();
  return {
    degree: str || "Undergraduate",
    institution: "College / University",
    year: "1st Year"
  };
}

/**
 * Safe string formatter for education to prevent React rendering crashes.
 * Never returns an object.
 */
export function formatEducationString(education) {
  if (!education) return "Student";
  if (typeof education === "string") return education;
  if (typeof education === "object" && education !== null) {
    const parts = [education.degree, education.institution, education.year].filter(Boolean);
    return parts.length > 0 ? parts.join(" • ") : "Student";
  }
  return "Student";
}

/**
 * Centralized builder function that gathers complete, authenticated user profile data
 * to send to server-side Gemini AI.
 * 
 * Ensures all AI features (Chat, Roadmap, Books, Resources, Skill Gap, Daily Plan)
 * receive the exact same authentic profile data.
 */
export function buildUserAIContext(user = {}) {
  const primaryGoal = user?.goals?.primary || user?.primaryGoal || user?.selectedGoal || user?.goal || user?.targetRole || (Array.isArray(user?.selectedGoals) && user.selectedGoals[0]) || "";
  const rawSecondary = Array.isArray(user?.goals?.secondary) 
    ? user.goals.secondary 
    : (Array.isArray(user?.selectedGoals) ? user.selectedGoals.filter(g => g && g !== primaryGoal) : []);
  const secondaryGoals = rawSecondary.filter(g => g && g !== primaryGoal);
  const allGoals = Array.from(new Set([primaryGoal, ...secondaryGoals].filter(Boolean)));
  
  const rawSkills = Array.isArray(user?.skills) ? user.skills : [];
  // Ensure "No skills yet" is cleanly represented
  const cleanSkills = rawSkills.filter(s => s && s.toLowerCase() !== "no skills yet" && s.toLowerCase() !== "none");

  const rawInterests = Array.isArray(user?.interests) ? user.interests : [];

  // Extract custom goal metadata if present
  const primaryGoalSlug = String(primaryGoal).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const goalItem = user?.goals?.items?.[primaryGoalSlug] || user?.goals?.items?.[primaryGoal] || {};
  const userGoalItem = Array.isArray(user?.userGoalsData) 
    ? user.userGoalsData.find(g => (g.title || g.name) === primaryGoal) 
    : null;

  const isCustom = Boolean(
    user?.isCustom ||
    user?.type === "custom" ||
    goalItem.isCustom ||
    goalItem.type === "custom" ||
    userGoalItem?.isCustom ||
    user?.customGoalDetails
  );

  const customDetails = user?.customGoalDetails || goalItem.customGoalDetails || goalItem.smartDetails || userGoalItem?.customGoalDetails || userGoalItem?.smartDetails || {};

  const description = user?.description || customDetails.description || goalItem.description || "";
  const currentLevel = user?.currentLevel || customDetails.currentLevel || goalItem.currentLevel || "Beginner";
  const targetDate = user?.targetDate || customDetails.targetDate || goalItem.targetDate || null;
  const dailyAvailableMinutes = user?.dailyAvailableMinutes || customDetails.dailyAvailableMinutes || goalItem.dailyAvailableMinutes || 60;
  const currentProgress = user?.currentProgress || customDetails.currentProgress || goalItem.currentProgress || "Starting out";

  return {
    uid: user?.uid || "",
    name: user?.name || user?.displayName || "Student",
    displayName: user?.displayName || user?.name || "Student",
    email: user?.email || "",
    education: normalizeEducation(user?.education || user?.degree),
    skills: cleanSkills,
    hasNoSkills: cleanSkills.length === 0,
    interests: rawInterests,
    primaryGoal: primaryGoal,
    selectedGoal: primaryGoal,
    goal: primaryGoal,
    goalId: primaryGoal,
    secondaryGoals: secondaryGoals,
    targetRole: primaryGoal,
    isCustom,
    customGoal: primaryGoal,
    customGoalDetails: isCustom ? {
      title: primaryGoal,
      description,
      currentLevel,
      targetDate,
      dailyAvailableMinutes,
      currentProgress
    } : null,
    description,
    currentLevel,
    targetDate,
    dailyAvailableMinutes,
    currentProgress,
    overallProgress: typeof user?.overallProgress === "number" ? user.overallProgress : (user?.currentProgress || 0),
    completedMilestones: Array.isArray(user?.completedMilestones) ? user.completedMilestones : [],
    completedTasks: Array.isArray(user?.completedTasks) ? user.completedTasks : [],
    streakDays: user?.streakDays || 1,
    xp: user?.xp || 0,
    level: user?.level || 1,
    preferences: user?.preferences || {}
  };
}
