// GoalPilot AI - Curated Secondary Goal Suggestion Engine
// Intelligently generates filtered, context-aware secondary goals based on the user's primary goal.

/**
 * Returns a list of suitable secondary goal suggestions tailored to the primary goal.
 * Automatically filters out any goals the user already has selected.
 */
export function getSuggestedSecondaryGoals(primaryGoal = "", existingGoals = []) {
  const pGoalLower = String(primaryGoal || "").toLowerCase().trim();
  const existingSet = new Set(
    (existingGoals || []).map(g => (typeof g === "string" ? g : (g?.title || g?.name || "")).toLowerCase().trim())
  );

  let suggestions = [];

  // 1. Defence / Military / Armed Forces / Police
  if (
    pGoalLower.includes("navy") ||
    pGoalLower.includes("defence") ||
    pGoalLower.includes("defense") ||
    pGoalLower.includes("army") ||
    pGoalLower.includes("air force") ||
    pGoalLower.includes("officer") ||
    pGoalLower.includes("nda") ||
    pGoalLower.includes("cds") ||
    pGoalLower.includes("afcat") ||
    pGoalLower.includes("police") ||
    pGoalLower.includes("armed")
  ) {
    suggestions = [
      "Improve Academic Performance",
      "Improve Communication Skills",
      "Improve English",
      "Improve Physical Fitness",
      "Improve Running",
      "Improve General Knowledge",
      "Improve Current Affairs",
      "Improve Leadership Skills",
      "Improve Time Management",
      "Improve SSB Preparation",
      "Improve Interview Skills",
      "Improve Mental Discipline"
    ];
  }
  // 2. Tech / Software / Data Science / AI / Development / DSA
  else if (
    pGoalLower.includes("software") ||
    pGoalLower.includes("developer") ||
    pGoalLower.includes("engineer") ||
    pGoalLower.includes("code") ||
    pGoalLower.includes("coding") ||
    pGoalLower.includes("data") ||
    pGoalLower.includes("ai") ||
    pGoalLower.includes("machine learning") ||
    pGoalLower.includes("web") ||
    pGoalLower.includes("frontend") ||
    pGoalLower.includes("backend") ||
    pGoalLower.includes("full stack") ||
    pGoalLower.includes("cybersecurity") ||
    pGoalLower.includes("cloud") ||
    pGoalLower.includes("dsa")
  ) {
    suggestions = [
      "Improve Academic Performance",
      "Data Structures & Algorithms (DSA)",
      "Improve Problem Solving",
      "Improve System Design",
      "Improve English & Communication",
      "Build Full Stack Projects",
      "Open Source Contribution",
      "Master Git & DevOps",
      "Improve Time Management",
      "Technical Interview Preparation",
      "Improve Physical Fitness",
      "Improve Mental Discipline"
    ];
  }
  // 3. Civil Services / UPSC / Government / Administration / Public Sector
  else if (
    pGoalLower.includes("upsc") ||
    pGoalLower.includes("civil") ||
    pGoalLower.includes("ias") ||
    pGoalLower.includes("ips") ||
    pGoalLower.includes("government") ||
    pGoalLower.includes("govt") ||
    pGoalLower.includes("ssc") ||
    pGoalLower.includes("psc") ||
    pGoalLower.includes("administrative")
  ) {
    suggestions = [
      "Improve Academic Performance",
      "Daily Current Affairs & Analysis",
      "Improve Answer Writing",
      "General Studies Mastery",
      "Improve Communication & Interview",
      "Improve Time Management",
      "Improve Mental Discipline",
      "Improve Essay Writing",
      "Improve English Language",
      "Ethics & Aptitude Preparation",
      "Improve Physical Fitness",
      "NCERT Foundations"
    ];
  }
  // 4. Business / Management / MBA / Product / Finance / Banking
  else if (
    pGoalLower.includes("management") ||
    pGoalLower.includes("mba") ||
    pGoalLower.includes("product") ||
    pGoalLower.includes("finance") ||
    pGoalLower.includes("banking") ||
    pGoalLower.includes("consulting") ||
    pGoalLower.includes("marketing") ||
    pGoalLower.includes("business")
  ) {
    suggestions = [
      "Improve Academic Performance",
      "Improve Quantitative Aptitude",
      "Improve Communication Skills",
      "Financial Literacy & Analysis",
      "Improve Leadership Skills",
      "Improve Data Interpretation",
      "Case Study & Consulting Prep",
      "Improve Time Management",
      "GD & Personal Interview Prep",
      "Improve English Fluency",
      "Improve Physical Fitness",
      "Professional Networking"
    ];
  }
  // 5. Default / General Core Suggestions
  else {
    suggestions = [
      "Improve Academic Performance",
      "Improve Communication Skills",
      "Improve English",
      "Improve Physical Fitness",
      "Improve Running",
      "Improve Time Management",
      "Improve Focus & Mental Discipline",
      "Improve General Knowledge",
      "Improve Leadership Skills",
      "Improve Public Speaking",
      "Improve Problem Solving",
      "Improve Interview Skills"
    ];
  }

  // Filter out any suggestion that is already selected as a goal
  return suggestions.filter(s => {
    const sLower = s.toLowerCase().trim();
    if (sLower === pGoalLower) return false;
    if (existingSet.has(sLower)) return false;
    return true;
  });
}
