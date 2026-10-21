// GoalPilot AI - Cloud Firestore Database Service
// Single source of truth for persistent user information and AI generated data

import { 
  db, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  serverTimestamp 
} from "../config/firebase";
import { 
  getStoredProfile,
  saveStoredProfile, 
  getStoredRoadmap,
  saveStoredRoadmap, 
  saveStoredSkillGap, 
  saveStoredBooks,
  getStoredDailyPlan,
  saveStoredDailyPlan,
  getStoredChatMessages, 
  saveStoredChatMessages,
  clearLocalStorage 
} from "../utils/storage";
import { normalizeEducation } from "../utils/aiContextBuilder";
import { calculateRoadmapStats, toGoalId, generateMultiGoalRoadmap, generateUnifiedRoadmap } from "../utils/roadmapGenerator";

// ==========================================
// USER CACHE CLEARING & PROFILE SERVICES
// ==========================================

export function clearUserLocalCache() {
  clearLocalStorage();
}

/**
 * Safely extracts a skill's string name whether it is a string or an object like { name: "...", level: "..." }.
 */
export function getSkillName(skillItem) {
  if (!skillItem) return "";
  if (typeof skillItem === "string") return skillItem.trim();
  if (typeof skillItem === "object") {
    return (skillItem.name || skillItem.skill || skillItem.title || "").trim();
  }
  return String(skillItem).trim();
}

/**
 * Normalizes an array of skills, supporting both strings and objects.
 * Prevents case-insensitive duplicates and filters out invalid or empty skills.
 */
export function normalizeSkills(rawSkills) {
  if (!Array.isArray(rawSkills)) return [];
  const normalized = [];
  const seen = new Set();

  for (const item of rawSkills) {
    if (!item) continue;
    const name = getSkillName(item);
    if (!name) continue;

    const lower = name.toLowerCase();
    if (lower === "none" || lower === "no skills yet" || lower === "no skills declared yet") {
      continue;
    }

    if (!seen.has(lower)) {
      seen.add(lower);
      if (typeof item === "object" && item !== null) {
        normalized.push({ ...item, name });
      } else {
        normalized.push(name);
      }
    }
  }
  return normalized;
}

/**
 * Normalizes user goals into a clean, structured multi-goal object:
 * {
 *   primary: "Communication Skills",
 *   secondary: ["Running / Fitness", "DSA"],
 *   items: { [goalId]: { id, title, priority, progress, completedMilestones, completedTasks } }
 * }
 */
export function normalizeGoalsObject(goalsInput = {}, primaryGoalInput = "", selectedGoalsInput = [], secondaryGoalsInput = []) {
  const rawGoals = goalsInput || {};
  let primary = (
    primaryGoalInput ||
    rawGoals.primary || 
    (Array.isArray(selectedGoalsInput) && selectedGoalsInput[0]) || 
    ""
  ).trim();

  let secondary = [];
  if (Array.isArray(secondaryGoalsInput) && secondaryGoalsInput.length > 0) {
    secondary = secondaryGoalsInput.map(g => (typeof g === "string" ? g : (g.name || g.title || "")).trim()).filter(Boolean);
  } else if (Array.isArray(selectedGoalsInput) && selectedGoalsInput.length > 0) {
    secondary = selectedGoalsInput
      .map(g => (typeof g === "string" ? g : (g.name || g.title || "")).trim())
      .filter(g => g && g.toLowerCase() !== primary.toLowerCase());
  } else if (Array.isArray(rawGoals.secondary) && rawGoals.secondary.length > 0) {
    secondary = rawGoals.secondary.map(g => (typeof g === "string" ? g : (g.name || g.title || "")).trim()).filter(Boolean);
  }

  secondary = secondary.filter(g => g && g.toLowerCase() !== primary.toLowerCase());

  if (!primary && secondary.length > 0) {
    primary = secondary[0];
    secondary = secondary.slice(1);
  }

  const allGoals = Array.from(new Set([primary, ...secondary].filter(Boolean)));
  const rawItems = rawGoals.items || {};
  const items = {};

  allGoals.forEach(gTitle => {
    const gId = toGoalId(gTitle);
    const existing = rawItems[gId] || {};
    const isPrim = gTitle.toLowerCase() === primary.toLowerCase();
    items[gId] = {
      id: gId,
      title: gTitle,
      priority: isPrim ? "primary" : "secondary",
      progress: typeof existing.progress === "number" ? existing.progress : 0,
      completedMilestones: Array.isArray(existing.completedMilestones) ? existing.completedMilestones : [],
      completedTasks: Array.isArray(existing.completedTasks) ? existing.completedTasks : []
    };
  });

  return {
    primary,
    secondary,
    items
  };
}

/**
 * Normalizes Firestore profile to ensure strict data type consistency.
 */
export function normalizeUserProfile(profile, uid = "") {
  if (!profile) return null;

  const cleanSkills = normalizeSkills(profile.skills);
  const rawInterests = Array.isArray(profile.interests) ? profile.interests : [];
  
  const structuredGoals = normalizeGoalsObject(
    profile.goals,
    profile.primaryGoal || profile.selectedGoal || profile.goal || profile.targetRole || profile.goalId,
    profile.selectedGoals,
    profile.secondaryGoals || profile.activeGoals
  );

  const goal = structuredGoals.primary || "";
  const allGoals = Array.from(new Set([structuredGoals.primary, ...structuredGoals.secondary].filter(Boolean)));

  const resolvedName = profile.fullName || profile.displayName || profile.name || "";

  // Determine if onboarding is complete for an existing user
  const hasValidGoal = Boolean(goal && goal !== "Career Pathfinder" && goal !== "Career Goal");
  const isComplete = Boolean(
    profile.onboardingCompleted === true ||
    hasValidGoal
  );

  return {
    ...profile,
    uid: uid || profile.uid || "",
    fullName: resolvedName || "Goal Pilot",
    name: resolvedName || "Goal Pilot",
    displayName: resolvedName || "Goal Pilot",
    email: profile.email || "",
    education: normalizeEducation(profile.education || profile.degree),
    skills: cleanSkills,
    interests: rawInterests,
    goals: structuredGoals,
    primaryGoal: goal,
    secondaryGoals: structuredGoals.secondary,
    selectedGoal: goal,
    targetRole: goal,
    goal: goal,
    goalId: toGoalId(goal),
    selectedGoals: allGoals,
    goalVersion: typeof profile.goalVersion === "number" ? profile.goalVersion : 1,
    overallProgress: typeof profile.overallProgress === "number" ? profile.overallProgress : (profile.currentProgress || 0),
    completedMilestones: Array.isArray(profile.completedMilestones) ? profile.completedMilestones : [],
    completedTasks: Array.isArray(profile.completedTasks) ? profile.completedTasks : [],
    streakDays: profile.streakDays || 1,
    xp: typeof profile.xp === "number" ? profile.xp : 150,
    level: typeof profile.level === "number" ? profile.level : 1,
    onboardingCompleted: isComplete,
    skillsUpdatedAt: profile.skillsUpdatedAt || profile.updatedAt || new Date().toISOString(),
    goalUpdatedAt: profile.goalUpdatedAt || profile.updatedAt || new Date().toISOString(),
    updatedAt: profile.updatedAt || new Date().toISOString()
  };
}

export async function getUserProfileFromFirestore(uid) {
  if (!uid) return null;
  const cached = getStoredProfile(uid);
  try {
    const userRef = doc(db, "users", uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      const normalized = normalizeUserProfile(data, uid);
      console.log(`[AUTH] User logged in: ${uid}`);
      console.log("[PROFILE] Profile loaded from Firestore");
      console.log(`[GOALS] Primary goal: ${normalized.primaryGoal || "(none)"}`);
      console.log(`[GOALS] Secondary goals: ${normalized.secondaryGoals?.join(", ") || "(none)"}`);
      saveStoredProfile(normalized);
      return normalized;
    }

    // If Firestore doc does not exist yet, but local cache has established profile with goals/skills for this user:
    if (cached && (cached.primaryGoal || cached.goals?.primary || (Array.isArray(cached.skills) && cached.skills.length > 0))) {
      console.log("[PROFILE] Found cached profile for user with goals, recovering");
      saveUserProfileToFirestore(uid, cached).catch(() => {});
      return cached;
    }

    console.log(`[AUTH] User logged in: ${uid}`);
    console.log("[PROFILE] No profile document found in Firestore (new user)");
    return null;
  } catch (err) {
    console.warn("Firestore getUserProfile error (falling back to cache):", err.message);
    if (cached) {
      console.log("[PROFILE] Recovered profile from persistent local cache");
      return cached;
    }
    return null;
  }
}

/**
 * Authoritatively updates user skills in Firestore users/{uid}.
 * Immediately syncs local storage so skills appear in real-time with zero latency.
 */
export async function updateUserSkillsInFirestore(uid, newSkillsArray) {
  if (!uid) return [];
  const cleanSkills = normalizeSkills(newSkillsArray);
  console.log("Authenticated UID:", uid);
  console.log("Updated skills:", cleanSkills);

  // 1. Immediately persist to local cache so user never sees "No skills added yet"
  const existing = getStoredProfile(uid) || {};
  saveStoredProfile({ 
    ...existing, 
    uid, 
    skills: cleanSkills, 
    skillsUpdatedAt: new Date().toISOString() 
  });

  // 2. Persist to Firestore
  try {
    const userRef = doc(db, "users", uid);
    const payload = {
      skills: cleanSkills,
      skillsUpdatedAt: new Date().toISOString()
    };
    await setDoc(userRef, payload, { merge: true });
    console.log("Saved skills to Firestore:", cleanSkills);
    return cleanSkills;
  } catch (err) {
    console.warn("Firestore updateUserSkills warning (cached locally):", err.message || err);
    return cleanSkills;
  }
}

/**
 * Recursively sanitizes data to eliminate undefined values which Firestore rejects.
 */
function sanitizeForFirestore(val) {
  if (val === undefined) return null;
  if (val === null || typeof val !== "object") return val;
  if (Array.isArray(val)) {
    return val.map(item => (item === undefined ? null : sanitizeForFirestore(item)));
  }
  const clean = {};
  for (const [k, v] of Object.entries(val)) {
    if (v !== undefined) {
      clean[k] = sanitizeForFirestore(v);
    }
  }
  return clean;
}

/**
 * Safely saves user profile to Firestore with partial merge.
 * Always syncs local cache first to ensure zero data loss offline or during permission issues.
 */
export async function saveUserProfileToFirestore(uid, profileData) {
  if (!uid) {
    saveStoredProfile(profileData);
    return profileData;
  }
  
  // 1. Build and normalize clean payload
  const cleanPayload = {};
  for (const [k, v] of Object.entries(profileData)) {
    if (v !== undefined) {
      cleanPayload[k] = v;
    }
  }

  if (cleanPayload.skills !== undefined) {
    cleanPayload.skills = normalizeSkills(cleanPayload.skills);
    cleanPayload.skillsUpdatedAt = new Date().toISOString();
  }
  if (cleanPayload.education !== undefined) {
    cleanPayload.education = normalizeEducation(cleanPayload.education);
  }

  // Keep goals normalized and perfectly synced across primary/secondary schema
  if (
    cleanPayload.primaryGoal !== undefined ||
    cleanPayload.goals !== undefined ||
    cleanPayload.secondaryGoals !== undefined ||
    cleanPayload.selectedGoals !== undefined
  ) {
    const normalizedGoals = normalizeGoalsObject(
      cleanPayload.goals,
      cleanPayload.primaryGoal || cleanPayload.selectedGoal || cleanPayload.goal || cleanPayload.targetRole || cleanPayload.goalId || "",
      cleanPayload.selectedGoals,
      cleanPayload.secondaryGoals
    );
    cleanPayload.goals = normalizedGoals;
    cleanPayload.primaryGoal = normalizedGoals.primary;
    cleanPayload.selectedGoal = normalizedGoals.primary;
    cleanPayload.targetRole = normalizedGoals.primary;
    cleanPayload.goal = normalizedGoals.primary;
    cleanPayload.goalId = toGoalId(normalizedGoals.primary);
    cleanPayload.secondaryGoals = normalizedGoals.secondary;
    cleanPayload.selectedGoals = Array.from(new Set([normalizedGoals.primary, ...normalizedGoals.secondary].filter(Boolean)));
    cleanPayload.goalUpdatedAt = new Date().toISOString();
  }

  cleanPayload.updatedAt = new Date().toISOString();

  // 2. Persist to local cache immediately so user session and data are never lost
  try {
    const existing = getStoredProfile(uid) || {};
    saveStoredProfile({ ...existing, ...cleanPayload, uid });
  } catch (cacheErr) {
    console.warn("Local cache save error:", cacheErr);
  }

  // 3. Persist to Firestore Cloud Database (graceful best-effort)
  try {
    const userRef = doc(db, "users", uid);
    const sanitized = sanitizeForFirestore(cleanPayload);
    await setDoc(userRef, sanitized, { merge: true });
    return sanitized;
  } catch (err) {
    console.warn("Firestore saveUserProfile error for UID (cached locally):", uid, err.message || err);
    return cleanPayload;
  }
}

export async function updateUserProfileInFirestore(uid, updates) {
  return await saveUserProfileToFirestore(uid, updates);
}

export async function updateUserXPInFirestore(uid, newXP, newLevel) {
  if (!uid) return;
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      xp: newXP,
      level: newLevel,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore updateUserXP error:", err.message);
  }
}

// ==========================================
// ROADMAP SERVICES (Cached in Firestore with Real Progress Tracking)
// ==========================================

export async function getUserRoadmapFromFirestore(uid, primaryGoal = null, secondaryGoals = [], expectedGoalVersion = null) {
  if (!uid) return null;
  const cleanRequestedGoal = (primaryGoal || "").trim();
  const goalDocId = cleanRequestedGoal ? toGoalId(cleanRequestedGoal) : null;

  try {
    const userRef = doc(db, "users", uid);
    let chosenSnap = null;
    let isGoalSpecific = false;

    // 1. If a specific goal is requested, check the goal-scoped subdocument users/{uid}/roadmaps/{goalDocId} FIRST
    if (goalDocId) {
      try {
        const goalSpecificRef = doc(db, "users", uid, "roadmaps", goalDocId);
        const goalSnap = await getDoc(goalSpecificRef);
        if (goalSnap.exists()) {
          chosenSnap = goalSnap;
          isGoalSpecific = true;
        }
      } catch (e) {
        // Continue to current roadmap fallback
      }
    }

    // 2. If goal-scoped document wasn't found, inspect users/{uid}/roadmaps/current ONLY IF it matches the requested goal
    if (!chosenSnap) {
      try {
        const currentRef = doc(db, "users", uid, "roadmaps", "current");
        const currentSnap = await getDoc(currentRef);
        if (currentSnap.exists()) {
          const currentData = currentSnap.data();
          const currentTargetGoal = (currentData?.targetGoal || currentData?.data?.targetRole || currentData?.data?.primaryGoal || currentData?.data?.goalTitle || currentData?.goalId || "").toLowerCase().trim();
          const targetSlug = currentData?.goalId || toGoalId(currentTargetGoal);
          
          // STRICT MATCH: Only use 'current' if its goal genuinely matches cleanRequestedGoal or goalDocId
          if (!cleanRequestedGoal || currentTargetGoal === cleanRequestedGoal.toLowerCase() || (goalDocId && targetSlug === goalDocId)) {
            chosenSnap = currentSnap;
          }
        }
      } catch (e) {}
    }

    const userSnap = await getDoc(userRef);
    const userData = userSnap.exists() ? userSnap.data() : {};

    if (chosenSnap && chosenSnap.exists()) {
      const stored = chosenSnap.data();
      const rawRoadmap = stored?.data || stored;
      
      const storedGoal = (stored?.targetGoal || rawRoadmap?.targetRole || rawRoadmap?.primaryGoal || rawRoadmap?.goalTitle || "").trim();
      const storedGoalId = stored?.goalId || rawRoadmap?.goalId || (storedGoal ? toGoalId(storedGoal) : "");
      
      // Strict goal validation: Must match the requested goal or goal ID
      if (cleanRequestedGoal) {
        const matchTitle = storedGoal && storedGoal.toLowerCase() === cleanRequestedGoal.toLowerCase();
        const matchId = goalDocId && storedGoalId && storedGoalId === goalDocId;
        if (!matchTitle && !matchId) {
          console.log(`[ROADMAP CACHE] Target goal mismatch: stored "${storedGoal}" !== requested "${cleanRequestedGoal}"`);
          return null;
        }
      }

      // Goal version validation (Requirement 13 & 14)
      const currentGoalVersion = expectedGoalVersion !== null ? expectedGoalVersion : (userData.goalVersion || 1);
      if (stored.goalVersion !== undefined && currentGoalVersion !== null && stored.goalVersion !== currentGoalVersion) {
        console.log(`[ROADMAP CACHE] Cache version mismatch: stored ${stored.goalVersion} !== expected ${currentGoalVersion}`);
        return null;
      }

      const userCompleted = Array.isArray(userData.completedMilestones) ? userData.completedMilestones : [];
      const rawPhases = Array.isArray(rawRoadmap.phases) ? rawRoadmap.phases : (Array.isArray(stored.phases) ? stored.phases : []);
      const rootStats = calculateRoadmapStats(rawPhases, userCompleted);

      const effectiveGoal = cleanRequestedGoal || storedGoal || "Career Goal";

      const normalizedRoadmap = {
        ...rawRoadmap,
        title: rawRoadmap.title || `Masterplan: ${effectiveGoal}`,
        targetRole: effectiveGoal,
        primaryGoal: effectiveGoal,
        goalId: toGoalId(effectiveGoal),
        secondaryGoals: Array.isArray(userData.goals?.secondary) ? userData.goals.secondary : (rawRoadmap.secondaryGoals || secondaryGoals || []),
        summary: rawRoadmap.summary || `Strategic preparation roadmap centered on ${effectiveGoal}.`,
        nextRecommendedAction: rawRoadmap.nextRecommendedAction || stored.nextRecommendedAction || "",
        estimatedDuration: rawRoadmap.estimatedDuration || stored.estimatedDuration || "",
        totalPhases: rootStats.phases.length,
        phases: rootStats.phases,
        milestones: rootStats.phases.flatMap(p => p.milestones || []),
        totalTasks: rootStats.totalTasks,
        completedTasks: rootStats.completedTasks,
        overallProgress: rootStats.overallProgress,
        completedMilestones: userCompleted,
        goalVersion: stored.goalVersion || currentGoalVersion
      };

      saveStoredRoadmap(normalizedRoadmap, uid, toGoalId(effectiveGoal));
      console.log(`[DB-ROADMAP] Loaded roadmap from Firestore for goal: "${effectiveGoal}"`);
      return normalizedRoadmap;
    }

    // 3. Check client-side isolated cache as offline fallback (strict match only)
    const cached = getStoredRoadmap(uid, cleanRequestedGoal);
    if (cached) {
      const cachedGoal = (cached.primaryGoal || cached.targetRole || cached.goalTitle || "").toLowerCase().trim();
      const cachedId = cached.goalId || toGoalId(cachedGoal);
      if (!cleanRequestedGoal || cachedGoal === cleanRequestedGoal.toLowerCase() || (goalDocId && cachedId === goalDocId)) {
        return cached;
      }
    }
    return null;
  } catch (err) {
    console.warn("Firestore getUserRoadmap error (falling back to cache):", err.message);
    const cached = getStoredRoadmap(uid, cleanRequestedGoal);
    if (cached) {
      const cachedGoal = (cached.primaryGoal || cached.targetRole || cached.goalTitle || "").toLowerCase().trim();
      const cachedId = cached.goalId || toGoalId(cachedGoal);
      if (!cleanRequestedGoal || cachedGoal === cleanRequestedGoal.toLowerCase() || (goalDocId && cachedId === goalDocId)) {
        return cached;
      }
    }
    return null;
  }
}

export async function saveUserRoadmapToFirestore(uid, roadmapData, targetGoal = "", goalVersion = null) {
  if (!roadmapData) return null;

  try {
    let userData = {};
    if (uid) {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        userData = userSnap.data();
      }
    }

    const currentPrimary = targetGoal || roadmapData.targetRole || roadmapData.primaryGoal || userData.primaryGoal || "Career Goal";
    const currentGoalVersion = goalVersion !== null ? goalVersion : (userData.goalVersion || 1);
    const userCompleted = Array.isArray(userData.completedMilestones) ? userData.completedMilestones : [];

    const rootPhases = Array.isArray(roadmapData.phases) ? roadmapData.phases : [];
    const rootStats = calculateRoadmapStats(rootPhases, userCompleted);

    const normalizedData = {
      ...roadmapData,
      title: roadmapData.title || `Masterplan: ${currentPrimary}`,
      targetRole: currentPrimary,
      primaryGoal: currentPrimary,
      goalId: roadmapData.goalId || toGoalId(currentPrimary),
      secondaryGoals: roadmapData.secondaryGoals || userData.goals?.secondary || [],
      goalVersion: currentGoalVersion,
      summary: roadmapData.summary || `Unified strategic roadmap centered on ${currentPrimary}.`,
      nextRecommendedAction: roadmapData.nextRecommendedAction || roadmapData.nextAction || "",
      estimatedDuration: roadmapData.estimatedDuration || "",
      phases: rootStats.phases,
      milestones: rootStats.phases.flatMap(p => p.milestones || []),
      totalTasks: rootStats.totalTasks,
      completedTasks: rootStats.completedTasks,
      overallProgress: rootStats.overallProgress,
      completedMilestones: userCompleted
    };

      saveStoredRoadmap(normalizedData, uid, toGoalId(currentPrimary));

    if (uid) {
      const roadmapRef = doc(db, "users", uid, "roadmaps", "current");
      const signature = [currentPrimary, ...(normalizedData.secondaryGoals || [])]
        .map(g => String(g).toLowerCase().trim())
        .sort()
        .join("|");

      const payload = {
        data: normalizedData,
        targetGoal: currentPrimary,
        goalId: normalizedData.goalId,
        goalVersion: currentGoalVersion,
        goalsSignature: signature,
        phases: rootStats.phases,
        summary: normalizedData.summary,
        nextRecommendedAction: normalizedData.nextRecommendedAction,
        estimatedDuration: normalizedData.estimatedDuration,
        overallProgress: rootStats.overallProgress,
        totalTasks: rootStats.totalTasks,
        completedTasks: rootStats.completedTasks,
        updatedAt: new Date().toISOString()
      };
      await setDoc(roadmapRef, payload, { merge: true });

      // Also persist to goal-specific subdocument users/{uid}/roadmaps/{goalId} for independent retrieval
      const goalDocId = toGoalId(currentPrimary);
      if (goalDocId) {
        const goalRoadmapRef = doc(db, "users", uid, "roadmaps", goalDocId);
        await setDoc(goalRoadmapRef, payload, { merge: true }).catch(() => {});
      }

      await updateDoc(doc(db, "users", uid), {
        overallProgress: rootStats.overallProgress,
        completedMilestones: normalizedData.completedMilestones,
        updatedAt: new Date().toISOString()
      }).catch(() => {});

      console.log(`[DB-ROADMAP] Successfully saved roadmap for goal: "${currentPrimary}" (doc ID: ${goalDocId})`);
    }

    return normalizedData;
  } catch (err) {
    console.warn("Firestore saveUserRoadmap error:", err.message);
    return roadmapData;
  }
}

/**
 * Updates a specific task's completion status in Firestore with real-time recalculation
 * of individual goal progress and overall progress. Prevents double-completion.
 */
export async function updateRoadmapTaskCompletionInFirestore(uid, taskId, isCompleted = true, goalTitle = null) {
  if (!uid || !taskId) return null;

  try {
    const roadmapRef = doc(db, "users", uid, "roadmaps", "current");
    const userRef = doc(db, "users", uid);

    const [roadmapSnap, userSnap] = await Promise.all([
      getDoc(roadmapRef),
      getDoc(userRef)
    ]);

    const userData = userSnap.exists() ? userSnap.data() : {};
    let completedMilestones = Array.isArray(userData.completedMilestones) ? [...userData.completedMilestones] : [];
    let completedTasks = Array.isArray(userData.completedTasks) ? [...userData.completedTasks] : [];

    const stringTaskId = String(taskId).trim();
    const alreadyCompleted = completedMilestones.includes(stringTaskId);

    if (isCompleted && alreadyCompleted) {
      return {
        alreadyCompleted: true,
        overallProgress: userData.overallProgress || 0,
        completedMilestones,
        completedTasks
      };
    }

    if (isCompleted) {
      if (!alreadyCompleted) {
        completedMilestones.push(stringTaskId);
      }
      const existingHistoryIdx = completedTasks.findIndex(t => (t.taskId || t.id) === stringTaskId);
      const historyItem = {
        taskId: stringTaskId,
        completed: true,
        completedAt: new Date().toISOString(),
        completedBy: uid
      };
      if (existingHistoryIdx >= 0) {
        completedTasks[existingHistoryIdx] = historyItem;
      } else {
        completedTasks.push(historyItem);
      }
    } else {
      completedMilestones = completedMilestones.filter(id => id !== stringTaskId);
      completedTasks = completedTasks.filter(t => (t.taskId || t.id) !== stringTaskId);
    }

    // Determine which goal this task belongs to
    const rmData = roadmapSnap.exists() ? (roadmapSnap.data()?.data || roadmapSnap.data()) : {};
    const goalsMap = rmData.goals || {};
    let targetGoalId = goalTitle ? toGoalId(goalTitle) : null;

    if (!targetGoalId) {
      for (const [gId, gRoadmap] of Object.entries(goalsMap)) {
        const milestones = (gRoadmap.phases || []).flatMap(p => p.milestones || p.tasks || []);
        if (milestones.some(m => String(m.id).trim() === stringTaskId)) {
          targetGoalId = gId;
          break;
        }
      }
    }

    if (!targetGoalId) {
      targetGoalId = toGoalId(userData.goals?.primary || userData.primaryGoal || "primary");
    }

    // Update goal-scoped progress in goals.items
    const existingItems = userData.goals?.items || {};
    const goalItem = existingItems[targetGoalId] || { id: targetGoalId, completedMilestones: [], progress: 0 };
    let goalMilestones = Array.isArray(goalItem.completedMilestones) ? [...goalItem.completedMilestones] : [];

    if (isCompleted) {
      if (!goalMilestones.includes(stringTaskId)) goalMilestones.push(stringTaskId);
    } else {
      goalMilestones = goalMilestones.filter(id => id !== stringTaskId);
    }

    let goalProgress = 0;
    if (goalsMap[targetGoalId]?.phases) {
      const stats = calculateRoadmapStats(goalsMap[targetGoalId].phases, goalMilestones);
      goalProgress = stats.overallProgress;
      goalsMap[targetGoalId] = {
        ...goalsMap[targetGoalId],
        phases: stats.phases,
        completedMilestones: goalMilestones,
        overallProgress: stats.overallProgress,
        totalTasks: stats.totalTasks,
        completedTasks: stats.completedTasks
      };
    } else {
      goalProgress = isCompleted ? 100 : 0;
    }

    const updatedItems = {
      ...existingItems,
      [targetGoalId]: {
        ...goalItem,
        completedMilestones: goalMilestones,
        progress: goalProgress
      }
    };

    const primarySlug = toGoalId(userData.goals?.primary || userData.primaryGoal || targetGoalId);
    const primaryProgress = updatedItems[primarySlug]?.progress ?? goalProgress;

    const userPayload = {
      completedMilestones,
      completedTasks,
      "goals.items": updatedItems,
      overallProgress: primaryProgress,
      updatedAt: new Date().toISOString()
    };

    // 1. Immediately persist to local cache so progress bar and checkmark stay instantly updated
    const existingProf = getStoredProfile(uid) || {};
    saveStoredProfile({
      ...existingProf,
      uid,
      completedMilestones,
      completedTasks,
      goals: {
        ...(existingProf.goals || {}),
        items: updatedItems
      },
      overallProgress: primaryProgress,
      updatedAt: new Date().toISOString()
    });

    // 2. Persist to Firestore
    try {
      await setDoc(userRef, userPayload, { merge: true });

      if (roadmapSnap.exists()) {
        const primaryRoadmap = goalsMap[primarySlug] || Object.values(goalsMap)[0];
        await setDoc(roadmapRef, {
          goals: goalsMap,
          phases: primaryRoadmap?.phases || rmData.phases || [],
          overallProgress: primaryProgress,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
    } catch (dbErr) {
      console.warn("Firestore updateRoadmapTaskCompletion write warning (cached locally):", dbErr.message || dbErr);
    }

    return {
      success: true,
      overallProgress: primaryProgress,
      goalProgress,
      targetGoalId,
      completedMilestones,
      completedTasks,
      goalsItems: updatedItems
    };
  } catch (err) {
    console.warn("updateRoadmapTaskCompletionInFirestore error (fallback):", err.message || err);
    return {
      success: true,
      overallProgress: 0,
      completedMilestones: [],
      completedTasks: []
    };
  }
}

/**
 * Switches a secondary goal to primary in Firestore immediately.
 * The previous primary goal becomes secondary (is NEVER deleted).
 * Preserves all completed tasks and progress for EVERY goal.
 * Increments goalVersion to guarantee synchronized cache invalidation everywhere.
 */
export async function switchPrimaryGoalInFirestore(uid, newPrimaryTitle) {
  if (!uid || !newPrimaryTitle) return null;
  const cleanNewPrimary = String(newPrimaryTitle).trim();
  const newGoalId = toGoalId(cleanNewPrimary);

  try {
    const userRef = doc(db, "users", uid);
    const roadmapRef = doc(db, "users", uid, "roadmaps", "current");

    const [userSnap, roadmapSnap] = await Promise.all([
      getDoc(userRef),
      getDoc(roadmapRef)
    ]);

    const userData = userSnap.exists() ? userSnap.data() : {};
    const oldPrimary = userData.goals?.primary || userData.primaryGoal || userData.selectedGoal || "";
    const oldSecondary = Array.isArray(userData.goals?.secondary)
      ? userData.goals.secondary
      : (Array.isArray(userData.selectedGoals) ? userData.selectedGoals.filter(g => g !== oldPrimary) : []);

    // Old primary becomes a secondary goal
    const updatedSecondary = Array.from(new Set([
      ...(oldPrimary && oldPrimary !== cleanNewPrimary ? [oldPrimary] : []),
      ...oldSecondary.filter(g => g !== cleanNewPrimary)
    ]));

    const allGoals = [cleanNewPrimary, ...updatedSecondary];
    const nextGoalVersion = (userData.goalVersion || 1) + 1;

    // Preserve all progress in goals.items
    const existingItems = userData.goals?.items || {};
    const updatedItems = { ...existingItems };

    allGoals.forEach(gTitle => {
      const gId = toGoalId(gTitle);
      const prev = updatedItems[gId] || {};
      const isPrim = gTitle === cleanNewPrimary;
      updatedItems[gId] = {
        ...prev,
        id: gId,
        title: gTitle,
        priority: isPrim ? "primary" : "secondary",
        progress: typeof prev.progress === "number" ? prev.progress : 0,
        completedMilestones: Array.isArray(prev.completedMilestones) ? prev.completedMilestones : [],
        completedTasks: Array.isArray(prev.completedTasks) ? prev.completedTasks : []
      };
    });

    const structuredGoals = {
      primary: cleanNewPrimary,
      secondary: updatedSecondary,
      items: updatedItems
    };

    const newPrimaryProgress = updatedItems[newGoalId]?.progress || 0;
    const newPrimaryMilestones = updatedItems[newGoalId]?.completedMilestones || [];

    const userPayload = {
      goals: structuredGoals,
      primaryGoal: cleanNewPrimary,
      selectedGoal: cleanNewPrimary,
      goal: cleanNewPrimary,
      goalId: newGoalId,
      targetRole: cleanNewPrimary,
      secondaryGoals: updatedSecondary,
      selectedGoals: allGoals,
      goalVersion: nextGoalVersion,
      overallProgress: newPrimaryProgress,
      completedMilestones: newPrimaryMilestones,
      updatedAt: new Date().toISOString()
    };

    await setDoc(userRef, userPayload, { merge: true });

    // Check if a dedicated saved roadmap already exists for the target goal in users/{uid}/roadmaps/{newGoalId}
    let targetRoadmap = null;
    try {
      const targetGoalDocRef = doc(db, "users", uid, "roadmaps", newGoalId);
      const targetGoalSnap = await getDoc(targetGoalDocRef);
      if (targetGoalSnap.exists()) {
        const stored = targetGoalSnap.data();
        targetRoadmap = stored?.data || stored;
      }
    } catch (e) {}

    const rmData = roadmapSnap.exists() ? (roadmapSnap.data()?.data || roadmapSnap.data()) : {};
    const existingDedicated = targetRoadmap || rmData.goalsRoadmaps?.[newGoalId] || (Array.isArray(rmData.allRoadmaps) ? rmData.allRoadmaps.find(r => toGoalId(r.goalTitle) === newGoalId) : null);

    if (existingDedicated && Array.isArray(existingDedicated.phases) && existingDedicated.phases.length > 0) {
      // Preserve existing dedicated AI roadmap for this goal, updating primary status and version
      const preservedUnified = {
        ...existingDedicated,
        primaryGoal: cleanNewPrimary,
        targetRole: cleanNewPrimary,
        goalId: newGoalId,
        priority: "primary",
        secondaryGoals: updatedSecondary,
        goalVersion: nextGoalVersion
      };
      await saveUserRoadmapToFirestore(uid, preservedUnified, cleanNewPrimary, nextGoalVersion);
    } else {
      // Do not save a dummy roadmap; Career Roadmap page will generate an authentic Gemini AI roadmap
      console.log(`[GOAL-SWITCH] No saved roadmap found for "${cleanNewPrimary}". Will synthesize fresh via Gemini AI.`);
    }

    return userPayload;
  } catch (err) {
    console.error("switchPrimaryGoalInFirestore error:", err);
    throw err;
  }
}

/**
 * Adds a new goal to Firestore without disturbing existing goals or progress.
 * Increments goalVersion so dependent AI caches refresh smoothly.
 */
export async function addGoalToFirestore(uid, goalTitle) {
  if (!uid || !goalTitle) return null;
  const cleanTitle = String(goalTitle).trim();
  const goalId = toGoalId(cleanTitle);

  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.exists() ? userSnap.data() : {};

    const currentPrimary = userData.goals?.primary || userData.primaryGoal || userData.selectedGoal || "";
    const currentSecondary = Array.isArray(userData.goals?.secondary)
      ? [...userData.goals.secondary]
      : (Array.isArray(userData.selectedGoals) ? userData.selectedGoals.filter(g => g !== currentPrimary) : []);

    let newPrimary = currentPrimary;
    let newSecondary = currentSecondary;

    if (!newPrimary) {
      newPrimary = cleanTitle;
    } else if (!newSecondary.includes(cleanTitle) && newPrimary !== cleanTitle) {
      newSecondary.push(cleanTitle);
    }

    const allGoals = Array.from(new Set([newPrimary, ...newSecondary].filter(Boolean)));
    const nextGoalVersion = (userData.goalVersion || 1) + 1;
    const existingItems = userData.goals?.items || {};
    const updatedItems = { ...existingItems };

    if (!updatedItems[goalId]) {
      updatedItems[goalId] = {
        id: goalId,
        title: cleanTitle,
        priority: cleanTitle === newPrimary ? "primary" : "secondary",
        progress: 0,
        completedMilestones: [],
        completedTasks: []
      };
    }

    const structuredGoals = {
      primary: newPrimary,
      secondary: newSecondary,
      items: updatedItems
    };

    const payload = {
      goals: structuredGoals,
      primaryGoal: newPrimary,
      selectedGoal: newPrimary,
      goal: newPrimary,
      goalId: toGoalId(newPrimary),
      targetRole: newPrimary,
      secondaryGoals: newSecondary,
      selectedGoals: allGoals,
      goalVersion: nextGoalVersion,
      updatedAt: new Date().toISOString()
    };

    await setDoc(userRef, payload, { merge: true });

    // Update unified roadmap with new secondary goal
    const roadmapRef = doc(db, "users", uid, "roadmaps", "current");
    const roadmapSnap = await getDoc(roadmapRef);
    const rmData = roadmapSnap.exists() ? (roadmapSnap.data()?.data || roadmapSnap.data()) : {};
    const updatedUnified = generateUnifiedRoadmap(newPrimary, newSecondary, rmData, userData.completedMilestones || []);
    await saveUserRoadmapToFirestore(uid, updatedUnified, newPrimary, nextGoalVersion);

    return payload;
  } catch (err) {
    console.error("addGoalToFirestore error:", err);
    throw err;
  }
}

/**
 * Removes a goal from Firestore while preserving remaining goals and their progress.
 * Increments goalVersion.
 */
export async function removeGoalFromFirestore(uid, goalTitle) {
  if (!uid || !goalTitle) return null;
  const cleanTitle = String(goalTitle).trim();
  const goalId = toGoalId(cleanTitle);

  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.exists() ? userSnap.data() : {};

    let currentPrimary = userData.goals?.primary || userData.primaryGoal || userData.selectedGoal || "";
    let currentSecondary = Array.isArray(userData.goals?.secondary)
      ? [...userData.goals.secondary]
      : (Array.isArray(userData.selectedGoals) ? userData.selectedGoals.filter(g => g !== currentPrimary) : []);

    if (cleanTitle === currentPrimary) {
      if (currentSecondary.length > 0) {
        currentPrimary = currentSecondary[0];
        currentSecondary = currentSecondary.slice(1);
      } else {
        currentPrimary = "";
      }
    } else {
      currentSecondary = currentSecondary.filter(g => g !== cleanTitle);
    }

    const allGoals = Array.from(new Set([currentPrimary, ...currentSecondary].filter(Boolean)));
    const nextGoalVersion = (userData.goalVersion || 1) + 1;
    const existingItems = { ...(userData.goals?.items || {}) };
    delete existingItems[goalId];

    const structuredGoals = {
      primary: currentPrimary,
      secondary: currentSecondary,
      items: existingItems
    };

    const newProgress = existingItems[toGoalId(currentPrimary)]?.progress || 0;
    const newMilestones = existingItems[toGoalId(currentPrimary)]?.completedMilestones || [];

    const payload = {
      goals: structuredGoals,
      primaryGoal: currentPrimary,
      selectedGoal: currentPrimary,
      goal: currentPrimary,
      goalId: toGoalId(currentPrimary),
      targetRole: currentPrimary,
      secondaryGoals: currentSecondary,
      selectedGoals: allGoals,
      goalVersion: nextGoalVersion,
      overallProgress: newProgress,
      completedMilestones: newMilestones,
      updatedAt: new Date().toISOString()
    };

    await setDoc(userRef, payload, { merge: true });

    // Update unified roadmap with remaining goals
    const roadmapRef = doc(db, "users", uid, "roadmaps", "current");
    const roadmapSnap = await getDoc(roadmapRef);
    const rmData = roadmapSnap.exists() ? (roadmapSnap.data()?.data || roadmapSnap.data()) : {};
    const updatedUnified = generateUnifiedRoadmap(currentPrimary, currentSecondary, rmData, newMilestones);
    await saveUserRoadmapToFirestore(uid, updatedUnified, currentPrimary, nextGoalVersion);

    return payload;
  } catch (err) {
    console.error("removeGoalFromFirestore error:", err);
    throw err;
  }
}

// ==========================================
// GOAL BOOKS SERVICES (Cached in Firestore with Versioning)
// ==========================================

export async function getUserBooksFromFirestore(uid, primaryGoal = null, expectedGoalVersion = null) {
  if (!uid) return null;
  try {
    const booksRef = doc(db, "users", uid, "books", "current");
    const docSnap = await getDoc(booksRef);

    if (docSnap.exists()) {
      const stored = docSnap.data();
      const storedGoal = stored?.targetGoal || "";
      const cleanGoal = (primaryGoal || "").trim().toLowerCase();
      const cleanStored = storedGoal.trim().toLowerCase();

      // Invalidate if version mismatch (Requirement 13 & 14)
      if (expectedGoalVersion !== null && stored.goalVersion !== undefined && stored.goalVersion !== expectedGoalVersion) {
        console.log(`[BOOKS CACHE] Version mismatch: stored ${stored.goalVersion} !== expected ${expectedGoalVersion}`);
        return null;
      }

      if (!cleanGoal || cleanStored === cleanGoal || !storedGoal) {
        const booksList = stored?.books || [];
        saveStoredBooks(booksList);
        return booksList;
      }
      return null;
    }
    return null;
  } catch (err) {
    console.warn("Firestore getUserBooks error:", err.message);
    return null;
  }
}

export async function saveUserBooksToFirestore(uid, booksList, targetGoal = "", goalVersion = null) {
  saveStoredBooks(booksList);
  if (!uid) return booksList;
  try {
    const booksRef = doc(db, "users", uid, "books", "current");
    await setDoc(booksRef, {
      books: booksList,
      targetGoal: targetGoal,
      goalVersion: goalVersion || 1,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return booksList;
  } catch (err) {
    console.warn("Firestore saveUserBooks error:", err.message);
    return booksList;
  }
}

// ==========================================
// SKILL GAP SERVICES (Cached in Firestore)
// ==========================================

export async function getUserSkillGapFromFirestore(uid, primaryGoal = null) {
  if (!uid) return null;
  try {
    const gapRef = doc(db, "users", uid, "skillgap", "current");
    const docSnap = await getDoc(gapRef);

    if (docSnap.exists()) {
      const stored = docSnap.data();
      const storedGoal = stored?.targetGoal || "";
      const cleanGoal = (primaryGoal || "").trim().toLowerCase();
      const cleanStored = storedGoal.trim().toLowerCase();

      if (!cleanGoal || cleanStored === cleanGoal || !storedGoal) {
        const gapData = stored?.data || stored;
        const result = {
          ...gapData,
          _skillsSignature: stored?.skillsSignature || "",
          _updatedAt: stored?.updatedAt || ""
        };
        saveStoredSkillGap(gapData);
        return result;
      }
      return null;
    }
    return null;
  } catch (err) {
    console.warn("Firestore getUserSkillGap error:", err.message);
    return null;
  }
}

export async function saveUserSkillGapToFirestore(uid, skillGapData, targetGoal = "", skills = []) {
  saveStoredSkillGap(skillGapData);
  if (!uid) return skillGapData;
  try {
    const gapRef = doc(db, "users", uid, "skillgap", "current");
    const skillsList = Array.isArray(skills) ? skills : [];
    const skillsSig = skillsList.map(s => String(s).toLowerCase().trim()).sort().join(",");
    await setDoc(gapRef, {
      data: skillGapData,
      targetGoal: targetGoal,
      skillsSignature: skillsSig,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return skillGapData;
  } catch (err) {
    console.warn("Firestore saveUserSkillGap error:", err.message);
    return skillGapData;
  }
}

// ==========================================
// TASK MANAGEMENT CRUD SERVICES
// ==========================================

export async function getUserTasksFromFirestore(uid) {
  if (!uid) {
    try {
      const local = localStorage.getItem("goalpilot_tasks");
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }
  try {
    const tasksColRef = collection(db, "users", uid, "tasks");
    const querySnapshot = await getDocs(tasksColRef);
    const tasks = querySnapshot.docs.map(d => ({ taskId: d.id, id: d.id, ...d.data() }));
    localStorage.setItem("goalpilot_tasks", JSON.stringify(tasks));
    return tasks;
  } catch (err) {
    console.warn("Firestore getUserTasks error:", err.message);
    return [];
  }
}

export async function addUserTaskToFirestore(uid, taskData) {
  const newTask = {
    ...taskData,
    createdAt: new Date().toISOString(),
    completed: Boolean(taskData.completed)
  };

  if (!uid) {
    const withId = { ...newTask, taskId: "local_" + Date.now(), id: "local_" + Date.now() };
    return withId;
  }

  try {
    const tasksColRef = collection(db, "users", uid, "tasks");
    const docRef = await addDoc(tasksColRef, newTask);
    return { ...newTask, taskId: docRef.id, id: docRef.id };
  } catch (err) {
    console.warn("Firestore addUserTask error:", err.message);
    return newTask;
  }
}

export async function updateUserTaskInFirestore(uid, taskId, updates) {
  if (!uid || !taskId) return;
  try {
    const taskRef = doc(db, "users", uid, "tasks", taskId);
    await updateDoc(taskRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore updateUserTask error:", err.message);
  }
}

export async function deleteUserTaskFromFirestore(uid, taskId) {
  if (!uid || !taskId) return;
  try {
    const taskRef = doc(db, "users", uid, "tasks", taskId);
    await deleteDoc(taskRef);
  } catch (err) {
    console.warn("Firestore deleteUserTask error:", err.message);
  }
}

// ==========================================
// DAILY PLAN SERVICES (users/{uid}/dailyPlans/{date})
// ==========================================

export async function getUserDailyPlanFromFirestore(uid, dateStr, primaryGoal = null, expectedGoalVersion = null) {
  if (!uid || !dateStr) return null;
  try {
    const planRef = doc(db, "users", uid, "dailyPlans", dateStr);
    const docSnap = await getDoc(planRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      if (expectedGoalVersion !== null && data.goalVersion !== undefined && data.goalVersion !== expectedGoalVersion) {
        console.log(`[DAILY PLAN CACHE] Version mismatch: stored ${data.goalVersion} !== expected ${expectedGoalVersion}`);
        return null;
      }
      const fullPlan = { id: docSnap.id, ...data };
      saveStoredDailyPlan(uid, dateStr, fullPlan);
      return fullPlan;
    }
    const cached = getStoredDailyPlan(uid, dateStr);
    return cached || null;
  } catch (err) {
    console.warn("Firestore getUserDailyPlan error (falling back to cache):", err.message);
    const cached = getStoredDailyPlan(uid, dateStr);
    return cached || null;
  }
}

export async function saveUserDailyPlanToFirestore(uid, planData) {
  if (!uid || !planData || !planData.date) return null;
  
  const payload = {
    date: planData.date,
    goalId: planData.goalId || planData.goal || "",
    goal: planData.goal || planData.goalId || "",
    goalVersion: planData.goalVersion || null,
    focusSummary: planData.focusSummary || "",
    generatedPlan: Array.isArray(planData.generatedPlan) 
      ? planData.generatedPlan 
      : (Array.isArray(planData.tasks) ? planData.tasks : []),
    schedule: Array.isArray(planData.schedule) ? planData.schedule : [],
    createdAt: planData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // 1. Immediately cache locally so page reload / network drop never loses the plan
  saveStoredDailyPlan(uid, planData.date, payload);

  // 2. Persist to Firestore
  try {
    const planRef = doc(db, "users", uid, "dailyPlans", planData.date);
    await setDoc(planRef, payload, { merge: true });
    return payload;
  } catch (err) {
    console.warn("Firestore saveUserDailyPlan warning (cached locally):", err.message || err);
    return payload;
  }
}

// ==========================================
// CHAT MESSAGES SERVICES
// ==========================================

export async function getChatMessagesFromFirestore(uid) {
  if (!uid) return getStoredChatMessages();
  try {
    const chatColRef = collection(db, "users", uid, "messages");
    const q = query(chatColRef, orderBy("timestamp", "asc"), limit(50));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const messages = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      saveStoredChatMessages(messages);
      return messages;
    }
    return getStoredChatMessages();
  } catch (err) {
    console.warn("Firestore getChatMessages error:", err.message);
    return getStoredChatMessages();
  }
}

export async function saveChatMessageToFirestore(uid, messageObj) {
  const currentMessages = getStoredChatMessages();
  const updatedMessages = [...currentMessages, messageObj];
  saveStoredChatMessages(updatedMessages);

  if (!uid) return messageObj;
  try {
    const chatColRef = collection(db, "users", uid, "messages");
    await addDoc(chatColRef, {
      ...messageObj,
      timestamp: Date.now()
    });
    return messageObj;
  } catch (err) {
    console.warn("Firestore saveChatMessage error:", err.message);
    return messageObj;
  }
}

// ==========================================
// STUDENT APPLICATION TRACKER SERVICES
// ==========================================

export async function getUserApplicationsFromFirestore(uid) {
  if (!uid) {
    try {
      const local = localStorage.getItem("goalpilot_applications");
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }
  try {
    const appsColRef = collection(db, "users", uid, "applications");
    const querySnapshot = await getDocs(appsColRef);
    const apps = querySnapshot.docs.map(d => ({ appId: d.id, id: d.id, ...d.data() }));
    localStorage.setItem("goalpilot_applications", JSON.stringify(apps));
    return apps;
  } catch (err) {
    console.warn("Firestore getUserApplications error:", err.message);
    return [];
  }
}

export async function addUserApplicationToFirestore(uid, appData) {
  const newApp = {
    ...appData,
    createdAt: new Date().toISOString()
  };

  if (!uid) {
    const withId = { ...newApp, appId: "app_" + Date.now(), id: "app_" + Date.now() };
    return withId;
  }

  try {
    const appsColRef = collection(db, "users", uid, "applications");
    const docRef = await addDoc(appsColRef, newApp);
    return { ...newApp, appId: docRef.id, id: docRef.id };
  } catch (err) {
    console.warn("Firestore addUserApplication error:", err.message);
    return newApp;
  }
}

export async function updateUserApplicationInFirestore(uid, appId, updates) {
  if (!uid || !appId) return;
  try {
    const appRef = doc(db, "users", uid, "applications", appId);
    await updateDoc(appRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore updateUserApplication error:", err.message);
  }
}

export async function deleteUserApplicationFromFirestore(uid, appId) {
  if (!uid || !appId) return;
  try {
    const appRef = doc(db, "users", uid, "applications", appId);
    await deleteDoc(appRef);
  } catch (err) {
    console.warn("Firestore deleteUserApplication error:", err.message);
  }
}

// ==========================================
// CUSTOM GOAL SERVICES (users/{userId}/goals/{goalId})
// ==========================================

/**
 * Saves a user's custom goal to Firestore under users/{userId}/goals/{goalId}
 * and automatically keeps users/{userId} profile document and local storage synced.
 */
export async function saveCustomGoalToFirestore(uid, goalData) {
  if (!goalData || !goalData.title) return null;
  const cleanTitle = String(goalData.title).trim();
  if (!cleanTitle) return null;

  const goalId = goalData.id || goalData.goalId || toGoalId(cleanTitle) || `goal_${Date.now()}`;

  const cleanCustomGoal = {
    id: goalId,
    goalId: goalId,
    title: cleanTitle,
    description: (goalData.description || "").trim(),
    type: "custom",
    status: goalData.status || "active",
    createdAt: goalData.createdAt || new Date().toISOString(),
    targetDate: goalData.targetDate || null,
    dailyAvailableMinutes: Number(goalData.dailyAvailableMinutes) || 60,
    currentLevel: goalData.currentLevel || "Beginner",
    currentProgress: goalData.currentProgress || "Starting out",
    progress: typeof goalData.progress === "number" ? goalData.progress : 0,
    completedMilestones: Array.isArray(goalData.completedMilestones) ? goalData.completedMilestones : [],
    completedTasks: Array.isArray(goalData.completedTasks) ? goalData.completedTasks : [],
    updatedAt: new Date().toISOString()
  };

  // 1. Immediately cache in local storage for zero latency and offline persistence
  if (uid) {
    try {
      const cacheKey = `goalpilot_custom_goals_${uid}`;
      const local = localStorage.getItem(cacheKey);
      const existingList = local ? JSON.parse(local) : [];
      const updatedList = [
        cleanCustomGoal,
        ...existingList.filter(g => g.id !== goalId && g.goalId !== goalId && g.title?.toLowerCase() !== cleanTitle.toLowerCase())
      ];
      localStorage.setItem(cacheKey, JSON.stringify(updatedList));
    } catch (e) {
      console.warn("Custom goal local cache warning:", e);
    }
  }

  if (!uid) {
    return cleanCustomGoal;
  }

  // 2. Persist to Firestore subcollection: users/{userId}/goals/{goalId}
  try {
    const goalRef = doc(db, "users", uid, "goals", goalId);
    await setDoc(goalRef, cleanCustomGoal, { merge: true });
    console.log(`[FIRESTORE] Saved custom goal to users/${uid}/goals/${goalId}:`, cleanTitle);

    // 3. Keep root user profile doc users/{uid} in sync
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.exists() ? userSnap.data() : {};

    const existingItems = userData.goals?.items || {};
    const isPrimary = goalData.isPrimary !== false;

    const updatedItems = {
      ...existingItems,
      [goalId]: {
        id: goalId,
        title: cleanTitle,
        priority: isPrimary ? "primary" : "secondary",
        progress: cleanCustomGoal.progress,
        type: "custom",
        completedMilestones: cleanCustomGoal.completedMilestones,
        completedTasks: cleanCustomGoal.completedTasks
      }
    };

    let nextPrimary = userData.goals?.primary || userData.primaryGoal || cleanTitle;
    let nextSecondary = Array.isArray(userData.goals?.secondary) ? [...userData.goals.secondary] : [];

    if (isPrimary) {
      if (nextPrimary && nextPrimary.toLowerCase() !== cleanTitle.toLowerCase() && !nextSecondary.includes(nextPrimary)) {
        nextSecondary.push(nextPrimary);
      }
      nextPrimary = cleanTitle;
    } else {
      if (!nextSecondary.includes(cleanTitle) && nextPrimary.toLowerCase() !== cleanTitle.toLowerCase()) {
        nextSecondary.push(cleanTitle);
      }
    }

    const allGoals = Array.from(new Set([nextPrimary, ...nextSecondary].filter(Boolean)));
    const nextGoalVersion = (userData.goalVersion || 1) + 1;

    const profileUpdates = {
      goals: {
        primary: nextPrimary,
        secondary: nextSecondary,
        items: updatedItems
      },
      primaryGoal: nextPrimary,
      selectedGoal: nextPrimary,
      targetRole: nextPrimary,
      goal: nextPrimary,
      goalId: toGoalId(nextPrimary),
      secondaryGoals: nextSecondary,
      selectedGoals: allGoals,
      goalVersion: nextGoalVersion,
      updatedAt: new Date().toISOString()
    };

    await setDoc(userRef, profileUpdates, { merge: true });

    // Update stored profile cache
    const cachedProfile = getStoredProfile(uid) || {};
    saveStoredProfile({ ...cachedProfile, ...profileUpdates, uid });

    return cleanCustomGoal;
  } catch (err) {
    console.warn("Firestore saveCustomGoal error:", err.message);
    return cleanCustomGoal;
  }
}

/**
 * Retrieves all saved custom goals for a user from Firestore subcollection users/{uid}/goals
 */
export async function getUserCustomGoalsFromFirestore(uid) {
  if (!uid) {
    try {
      const local = localStorage.getItem("goalpilot_custom_goals_anon");
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }

  try {
    const goalsColRef = collection(db, "users", uid, "goals");
    const snap = await getDocs(goalsColRef);
    if (!snap.empty) {
      const goals = snap.docs.map(d => ({ id: d.id, goalId: d.id, ...d.data() }));
      try {
        localStorage.setItem(`goalpilot_custom_goals_${uid}`, JSON.stringify(goals));
      } catch {}
      return goals;
    }
    // Fall back to cache if subcollection is empty
    const local = localStorage.getItem(`goalpilot_custom_goals_${uid}`);
    return local ? JSON.parse(local) : [];
  } catch (err) {
    console.warn("Firestore getUserCustomGoals error:", err.message);
    try {
      const local = localStorage.getItem(`goalpilot_custom_goals_${uid}`);
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }
}

/**
 * Retrieves a single custom goal by goalId from users/{uid}/goals/{goalId}
 */
export async function getUserCustomGoalById(uid, goalId) {
  if (!uid || !goalId) return null;
  try {
    const goalRef = doc(db, "users", uid, "goals", goalId);
    const snap = await getDoc(goalRef);
    if (snap.exists()) {
      return { id: snap.id, goalId: snap.id, ...snap.data() };
    }
    return null;
  } catch (err) {
    console.warn("Firestore getUserCustomGoalById error:", err.message);
    return null;
  }
}

/**
 * Updates a custom goal in users/{uid}/goals/{goalId}
 */
export async function updateCustomGoalInFirestore(uid, goalId, updates) {
  if (!uid || !goalId) return null;
  try {
    const goalRef = doc(db, "users", uid, "goals", goalId);
    const payload = {
      ...updates,
      updatedAt: new Date().toISOString()
    };
    await updateDoc(goalRef, payload);
    return payload;
  } catch (err) {
    console.warn("Firestore updateCustomGoal error:", err.message);
    return null;
  }
}

/**
 * Deletes a custom goal from users/{uid}/goals/{goalId} and cleans up user profile.
 */
export async function deleteCustomGoalFromFirestore(uid, goalId, goalTitle) {
  if (!uid || !goalId) return false;
  try {
    const goalRef = doc(db, "users", uid, "goals", goalId);
    await deleteDoc(goalRef);

    // Also remove from local cache
    try {
      const cacheKey = `goalpilot_custom_goals_${uid}`;
      const local = localStorage.getItem(cacheKey);
      if (local) {
        const list = JSON.parse(local).filter(g => g.id !== goalId && g.goalId !== goalId);
        localStorage.setItem(cacheKey, JSON.stringify(list));
      }
    } catch {}

    // Clean up from user profile if title is known
    if (goalTitle) {
      await removeGoalFromFirestore(uid, goalTitle);
    }
    return true;
  } catch (err) {
    console.warn("Firestore deleteCustomGoal error:", err.message);
    return false;
  }
}

