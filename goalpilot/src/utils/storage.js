// GoalPilot AI - Storage Helper Utility (Client-side persistent cache & offline recovery)

const KEYS = {
  USER_PROFILE: "goalpilot_user_profile",
  USER_LEGACY: "goalpilot_user",
  ROADMAP: "goalpilot_roadmap",
  SKILL_GAP: "goalpilot_skill_gap",
  BOOKS: "goalpilot_books",
  DAILY_PLANS: "goalpilot_daily_plans",
  ASSESSMENT_RESULT: "goalpilot_assessment_result",
  SAVED_RESOURCES: "goalpilot_saved_resources",
  BOOKMARKED_OPPS: "goalpilot_bookmarked_opps",
  CHAT_MESSAGES: "goalpilot_chat_messages"
};

const getStorage = () => {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
    if (typeof localStorage !== "undefined") return localStorage;
    if (typeof globalThis !== "undefined" && globalThis.localStorage) return globalThis.localStorage;
  } catch {
    return null;
  }
  return null;
};

export const getStoredProfile = (expectedUid = null) => {
  try {
    const storage = getStorage();
    if (!storage) return null;
    const raw = storage.getItem(KEYS.USER_PROFILE) || storage.getItem(KEYS.USER_LEGACY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (expectedUid && data.uid && data.uid !== expectedUid) {
      // Don't mix data between different users!
      return null;
    }
    return data;
  } catch {
    return null;
  }
};

export const saveStoredProfile = (profile) => {
  if (profile && typeof profile === "object") {
    try {
      const storage = getStorage();
      if (!storage) return;
      const serialized = JSON.stringify(profile);
      storage.setItem(KEYS.USER_PROFILE, serialized);
      storage.setItem(KEYS.USER_LEGACY, serialized);
    } catch (e) {
      console.warn("saveStoredProfile cache error:", e);
    }
  }
};

function toGoalIdKey(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "goal";
}

export const getStoredRoadmap = (expectedUid = null, expectedGoal = null) => {
  try {
    const storage = getStorage();
    if (!storage) return null;

    // 1. If a specific goal is requested, check the goal-scoped cache first
    if (expectedGoal) {
      const goalKey = `goalpilot_roadmap_${toGoalIdKey(expectedGoal)}`;
      const rawGoal = storage.getItem(goalKey);
      if (rawGoal) {
        const goalData = JSON.parse(rawGoal);
        if (!expectedUid || !goalData.uid || goalData.uid === expectedUid) {
          return goalData;
        }
      }
    }

    // 2. Fall back to current active roadmap, validating goal match
    const raw = storage.getItem(KEYS.ROADMAP);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (expectedUid && data.uid && data.uid !== expectedUid) {
      return null;
    }

    // Never return a cached roadmap for a different goal
    if (expectedGoal) {
      const storedGoal = (data.primaryGoal || data.targetRole || data.goalTitle || "").toLowerCase().trim();
      const requestedGoal = String(expectedGoal).toLowerCase().trim();
      if (storedGoal && storedGoal !== requestedGoal) {
        return null;
      }
    }

    return data;
  } catch {
    return null;
  }
};

export const saveStoredRoadmap = (roadmap, uid = null, goalId = null) => {
  if (roadmap && typeof roadmap === "object") {
    try {
      const storage = getStorage();
      if (!storage) return;
      const effectiveGoal = roadmap.primaryGoal || roadmap.targetRole || roadmap.goalTitle || goalId || "";
      const payload = {
        ...roadmap,
        ...(uid ? { uid } : {}),
        primaryGoal: effectiveGoal,
        targetRole: effectiveGoal
      };
      
      // Save as current active roadmap
      storage.setItem(KEYS.ROADMAP, JSON.stringify(payload));

      // Also save to goal-isolated cache entry
      if (effectiveGoal) {
        const goalKey = `goalpilot_roadmap_${toGoalIdKey(effectiveGoal)}`;
        storage.setItem(goalKey, JSON.stringify(payload));
      }
    } catch (e) {
      console.warn("saveStoredRoadmap cache error:", e);
    }
  }
};

export const getStoredDailyPlan = (uid = "", dateStr = "") => {
  try {
    const storage = getStorage();
    if (!storage) return null;
    const raw = storage.getItem(KEYS.DAILY_PLANS);
    if (!raw) return null;
    const map = JSON.parse(raw);
    const key = `${uid || "anon"}_${dateStr || "today"}`;
    return map[key] || null;
  } catch {
    return null;
  }
};

export const saveStoredDailyPlan = (uid = "", dateStr = "", planData = null) => {
  if (!planData) return;
  try {
    const storage = getStorage();
    if (!storage) return;
    const raw = storage.getItem(KEYS.DAILY_PLANS);
    const map = raw ? JSON.parse(raw) : {};
    const key = `${uid || "anon"}_${dateStr || "today"}`;
    map[key] = { ...planData, cachedAt: new Date().toISOString() };
    storage.setItem(KEYS.DAILY_PLANS, JSON.stringify(map));
  } catch (e) {
    console.warn("saveStoredDailyPlan cache error:", e);
  }
};

export const getStoredSkillGap = () => {
  try {
    const storage = getStorage();
    if (!storage) return null;
    const data = storage.getItem(KEYS.SKILL_GAP);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const saveStoredSkillGap = (skillGap) => {
  if (skillGap) {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(KEYS.SKILL_GAP, JSON.stringify(skillGap));
  }
};

export const getStoredBooks = () => {
  try {
    const storage = getStorage();
    if (!storage) return null;
    const data = storage.getItem(KEYS.BOOKS);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const saveStoredBooks = (books) => {
  if (books) {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(KEYS.BOOKS, JSON.stringify(books));
  }
};

export const getStoredChatMessages = () => {
  try {
    const storage = getStorage();
    if (!storage) return [];
    const data = storage.getItem(KEYS.CHAT_MESSAGES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveStoredChatMessages = (messages) => {
  if (Array.isArray(messages)) {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(KEYS.CHAT_MESSAGES, JSON.stringify(messages));
  }
};

export const clearLocalStorage = () => {
  try {
    const storage = getStorage();
    if (!storage) return;
    Object.values(KEYS).forEach((k) => storage.removeItem(k));
    storage.removeItem("goalpilot_user");
    storage.removeItem("goalpilot_user_profile");
    storage.removeItem("goalpilot_tasks");
    storage.removeItem("goalpilot_applications");
    storage.removeItem("goalpilot_logged_in");
  } catch (e) {
    console.warn("clearLocalStorage error:", e);
  }
};
