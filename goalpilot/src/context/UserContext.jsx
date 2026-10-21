import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  auth, 
  googleProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  sendPasswordResetEmail, 
  onAuthStateChanged, 
  updateProfile,
  isFirebaseConfigured
} from "../config/firebase";
import { 
  getUserProfileFromFirestore, 
  saveUserProfileToFirestore,
  updateUserProfileInFirestore,
  updateUserXPInFirestore,
  clearUserLocalCache,
  normalizeUserProfile,
  updateRoadmapTaskCompletionInFirestore,
  getSkillName,
  normalizeSkills,
  updateUserSkillsInFirestore,
  normalizeGoalsObject,
  switchPrimaryGoalInFirestore,
  addGoalToFirestore,
  removeGoalFromFirestore,
  saveCustomGoalToFirestore,
  getUserCustomGoalsFromFirestore,
  deleteCustomGoalFromFirestore
} from "../services/firebaseService";
import { getFirebaseErrorMessage } from "../utils/authErrors";
import { normalizeEducation } from "../utils/aiContextBuilder";
import { getStoredProfile, saveStoredProfile } from "../utils/storage";
import { toGoalId } from "../utils/roadmapGenerator";

const UserContext = createContext(null);

function resolveUserName(rawProfile, authUser) {
  if (rawProfile?.fullName && String(rawProfile.fullName).trim()) {
    return String(rawProfile.fullName).trim();
  }
  if (rawProfile?.displayName && String(rawProfile.displayName).trim()) {
    return String(rawProfile.displayName).trim();
  }
  if (rawProfile?.name && String(rawProfile.name).trim()) {
    return String(rawProfile.name).trim();
  }
  if (authUser?.displayName && String(authUser.displayName).trim()) {
    return String(authUser.displayName).trim();
  }
  if (authUser?.email) {
    return authUser.email.split("@")[0];
  }
  return "";
}

export function UserProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileStatus, setProfileStatus] = useState("loading"); // 'loading' | 'loaded' | 'missing' | 'error'
  const [authError, setAuthError] = useState(null);

  // User Profile State (Single Source of Truth)
  const [user, setUser] = useState(() => {
    // Synchronously check persistent cache on initial mount
    const cached = getStoredProfile();
    return (cached && (cached.primaryGoal || cached.goals?.primary)) ? cached : null;
  });

  // Authoritative user profile loader: Single source of truth from Firestore users/{uid}
  const loadUserProfile = async (uid, authUser = null) => {
    if (!uid) return null;
    try {
      // 1. Immediately hydrate from cache to prevent flickering / blank screens / false redirects
      const cached = getStoredProfile(uid);
      if (cached && (cached.primaryGoal || cached.goals?.primary || (Array.isArray(cached.skills) && cached.skills.length > 0))) {
        setUser(cached);
        setProfileStatus("loaded");
      }

      // 2. Fetch authoritative document from Firestore
      const normalized = await getUserProfileFromFirestore(uid);
      if (normalized) {
        setUser(normalized);
        setProfileStatus("loaded");
        saveStoredProfile(normalized);
        return normalized;
      } else if (cached && (cached.primaryGoal || cached.goals?.primary)) {
        // Keep cached profile if Firestore doc was not found or timed out
        setUser(cached);
        setProfileStatus("loaded");
        return cached;
      } else {
        // Genuinely new user - profile does not exist yet in Firestore or cache
        const defaultName = authUser?.displayName || authUser?.email?.split("@")[0] || "New Pilot";
        const newUnsavedUser = {
          uid: uid,
          email: authUser?.email || "",
          fullName: defaultName,
          name: defaultName,
          displayName: defaultName,
          education: { degree: "Undergraduate", institution: "", year: "1st Year" },
          skills: [],
          interests: [],
          goals: { primary: "", secondary: [], items: {} },
          primaryGoal: "",
          secondaryGoals: [],
          selectedGoal: "",
          selectedGoals: [],
          targetRole: "",
          goal: "",
          goalId: "",
          onboardingCompleted: false
        };
        setUser(newUnsavedUser);
        setProfileStatus("missing");
        return newUnsavedUser;
      }
    } catch (err) {
      console.error("loadUserProfile error:", err);
      const cached = getStoredProfile(uid);
      if (cached && (cached.primaryGoal || cached.goals?.primary)) {
        setUser(cached);
        setProfileStatus("loaded");
        return cached;
      }
      setProfileStatus("error");
      return null;
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth, 
      async (authUser) => {
        setLoadingAuth(true);
        setProfileLoading(true);
        setProfileStatus("loading");
        setFirebaseUser(authUser);

        if (authUser) {
          try {
            await loadUserProfile(authUser.uid, authUser);
          } catch (err) {
            console.error("Firebase Auth observer load error:", err);
            setProfileStatus("error");
          } finally {
            setProfileLoading(false);
            setLoadingAuth(false);
          }
        } else {
          // User signed out: clear all caches
          clearUserLocalCache();
          setUser(null);
          setProfileStatus("missing");
          setProfileLoading(false);
          setLoadingAuth(false);
        }
      },
      (error) => {
        console.error("Firebase Auth observer error:", error);
        setProfileStatus("error");
        setProfileLoading(false);
        setLoadingAuth(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync profile edits to Firestore under users/{uid} & React state
  const updateUserData = async (newProfileData) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid) return;

    const resolvedName = newProfileData.fullName || newProfileData.displayName || newProfileData.name || user?.fullName || user?.displayName || user?.name || "";

    const updated = {
      ...(user || {}),
      ...newProfileData,
      fullName: resolvedName || user?.fullName || "Goal Pilot",
      displayName: resolvedName || user?.displayName || "Goal Pilot",
      name: resolvedName || user?.name || "Goal Pilot",
      uid: currentUid,
      updatedAt: new Date().toISOString()
    };

    if (newProfileData.education) {
      updated.education = normalizeEducation(newProfileData.education);
    }

    if (newProfileData.skills !== undefined) {
      updated.skills = Array.isArray(newProfileData.skills) ? newProfileData.skills : [];
      updated.skillsUpdatedAt = new Date().toISOString();
    }

    const isPrimaryGoalChanging = (
      newProfileData.primaryGoal !== undefined && 
      user?.primaryGoal && 
      newProfileData.primaryGoal.toLowerCase().trim() !== user.primaryGoal.toLowerCase().trim()
    );

    if (newProfileData.primaryGoal !== undefined) {
      updated.goalUpdatedAt = new Date().toISOString();
      if (isPrimaryGoalChanging && newProfileData.goalVersion === undefined) {
        updated.goalVersion = (typeof user?.goalVersion === "number" ? user.goalVersion : 1) + 1;
      }
    }

    setUser(updated);
    saveStoredProfile(updated);

    await saveUserProfileToFirestore(currentUid, updated);
  };

  // Add a single skill with immediate UI update + Firestore persistence + duplicate prevention
  const addSkill = async (newSkillName) => {
    if (!newSkillName || !String(newSkillName).trim()) return null;
    const trimmed = String(newSkillName).trim();
    const currentUid = firebaseUser?.uid || user?.uid;
    const currentSkills = Array.isArray(user?.skills) ? user.skills : [];

    // Duplicate prevention (case-insensitive check)
    const exists = currentSkills.some(s => getSkillName(s).toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      return currentSkills;
    }

    const updatedSkills = normalizeSkills([...currentSkills, trimmed]);

    // 1. Immediately update local React state and storage
    const updatedUser = {
      ...(user || {}),
      skills: updatedSkills,
      skillsUpdatedAt: new Date().toISOString()
    };
    setUser(updatedUser);
    saveStoredProfile(updatedUser);

    // 2. Persist directly to Firestore under users/{uid}
    if (currentUid) {
      await updateUserSkillsInFirestore(currentUid, updatedSkills);
    }
    return updatedSkills;
  };

  // Remove a single skill with immediate UI update + Firestore persistence
  const removeSkill = async (skillToRemove) => {
    if (!skillToRemove) return null;
    const targetName = getSkillName(skillToRemove).toLowerCase();
    const currentUid = firebaseUser?.uid || user?.uid;
    const currentSkills = Array.isArray(user?.skills) ? user.skills : [];

    const updatedSkills = currentSkills.filter(s => getSkillName(s).toLowerCase() !== targetName);

    // 1. Immediately update local React state and storage
    const updatedUser = {
      ...(user || {}),
      skills: updatedSkills,
      skillsUpdatedAt: new Date().toISOString()
    };
    setUser(updatedUser);
    saveStoredProfile(updatedUser);

    // 2. Persist directly to Firestore under users/{uid}
    if (currentUid) {
      await updateUserSkillsInFirestore(currentUid, updatedSkills);
    }
    return updatedSkills;
  };

  // Authoritatively replace skills array (e.g. reset or batch update)
  const updateUserSkills = async (newSkillsArray) => {
    const cleanSkills = normalizeSkills(newSkillsArray);
    const currentUid = firebaseUser?.uid || user?.uid;

    const updatedUser = {
      ...(user || {}),
      skills: cleanSkills,
      skillsUpdatedAt: new Date().toISOString()
    };
    setUser(updatedUser);
    saveStoredProfile(updatedUser);

    if (currentUid) {
      await updateUserSkillsInFirestore(currentUid, cleanSkills);
    }
    return cleanSkills;
  };

  // Auth Functions
  const signupWithEmail = async (email, password, name) => {
    setAuthError(null);
    setProfileLoading(true);
    setProfileStatus("loading");
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const chosenName = name || email.split("@")[0];
      if (name && res.user) {
        await updateProfile(res.user, { displayName: name });
      }
      const initialUserObj = {
        uid: res.user.uid,
        fullName: chosenName,
        name: chosenName,
        displayName: chosenName,
        email: email,
        education: { degree: "Undergraduate", institution: "", year: "1st Year" },
        skills: [],
        interests: [],
        onboardingCompleted: false,
        createdAt: new Date().toISOString()
      };
      await saveUserProfileToFirestore(res.user.uid, initialUserObj);
      setUser(initialUserObj);
      setFirebaseUser(res.user);
      setProfileStatus("missing"); // brand new user needs onboarding
      return initialUserObj;
    } catch (err) {
      console.error("Signup error:", err);
      const formatted = getFirebaseErrorMessage(err);
      setAuthError(formatted);
      setProfileStatus("error");
      throw new Error(formatted);
    } finally {
      setProfileLoading(false);
    }
  };

  const loginWithEmail = async (email, password) => {
    setAuthError(null);
    setProfileLoading(true);
    setProfileStatus("loading");
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      setFirebaseUser(res.user);
      const loadedProfile = await loadUserProfile(res.user.uid, res.user);
      return loadedProfile;
    } catch (err) {
      console.error("Login error:", err);
      setProfileStatus("error");
      const formatted = getFirebaseErrorMessage(err);
      setAuthError(formatted);
      throw new Error(formatted);
    } finally {
      setProfileLoading(false);
    }
  };

  // Complete a roadmap task and sync progress in real time across the application
  const completeRoadmapTask = async (taskId, isCompleted = true, goalTitle = null) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid || !taskId) return null;

    const stringTaskId = String(taskId).trim();
    const currentCompleted = Array.isArray(user?.completedMilestones) ? [...user.completedMilestones] : [];

    // Avoid duplicate completion (Requirement 27)
    if (isCompleted && currentCompleted.includes(stringTaskId)) {
      return { alreadyCompleted: true, overallProgress: user?.overallProgress || 0 };
    }

    let nextCompleted = [];
    if (isCompleted) {
      nextCompleted = [...currentCompleted, stringTaskId];
    } else {
      nextCompleted = currentCompleted.filter(id => id !== stringTaskId);
    }

    // Call Firebase Service for authoritative update & calculation
    const res = await updateRoadmapTaskCompletionInFirestore(currentUid, stringTaskId, isCompleted, goalTitle);
    const newProgress = res?.overallProgress ?? user?.overallProgress ?? 0;

    // Update local user state immediately
    const updatedUser = {
      ...(user || {}),
      completedMilestones: res?.completedMilestones || nextCompleted,
      completedTasks: res?.completedTasks || user?.completedTasks || [],
      overallProgress: newProgress,
      goals: {
        ...(user?.goals || {}),
        items: res?.goalsItems || user?.goals?.items || {}
      }
    };
    setUser(updatedUser);
    saveStoredProfile(updatedUser);

    if (isCompleted) {
      addXP(100);
    }

    return res;
  };

  const loginWithGoogle = async () => {
    setAuthError(null);
    setProfileLoading(true);
    setProfileStatus("loading");
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res?.user) {
        setFirebaseUser(res.user);
        const loadedProfile = await loadUserProfile(res.user.uid, res.user);
        return loadedProfile;
      }
      return null;
    } catch (err) {
      console.error("Google Auth error:", err);
      setProfileStatus("error");
      const formatted = getFirebaseErrorMessage(err);
      setAuthError(formatted);
      throw new Error(formatted);
    } finally {
      setProfileLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      clearUserLocalCache();
      setFirebaseUser(null);
      setUser(null);
    }
  };

  const resetPassword = async (email) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      console.error("Password Reset error:", err);
      const formatted = getFirebaseErrorMessage(err);
      setAuthError(formatted);
      throw new Error(formatted);
    }
  };

  const setCareerGoal = (goalName, secondaryGoals = []) => {
    const primaryGoal = String(goalName || "").trim();
    const rawSecondary = Array.isArray(secondaryGoals) ? secondaryGoals : [];
    const cleanSecondary = rawSecondary
      .map(g => (typeof g === "string" ? g : (g.title || g.name || "")).trim())
      .filter(g => g && g !== primaryGoal);
    const selectedGoals = Array.from(new Set([primaryGoal, ...cleanSecondary].filter(Boolean)));
    const structuredGoals = normalizeGoalsObject(user?.goals || {}, primaryGoal, selectedGoals, cleanSecondary);
    const currentGoalVersion = typeof user?.goalVersion === "number" ? user.goalVersion : 1;
    const nextGoalVersion = (primaryGoal !== user?.primaryGoal) ? currentGoalVersion + 1 : currentGoalVersion;

    updateUserData({
      goals: structuredGoals,
      primaryGoal: primaryGoal,
      secondaryGoals: cleanSecondary,
      selectedGoal: primaryGoal,
      selectedGoals: selectedGoals,
      targetRole: primaryGoal,
      goal: primaryGoal,
      goalId: toGoalId(primaryGoal),
      goalVersion: nextGoalVersion,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString()
    });
  };

  // Switch a secondary goal to primary; previous primary automatically becomes secondary
  const switchPrimaryGoal = async (newPrimaryTitle) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid || !newPrimaryTitle) return null;

    try {
      const updatedUserPayload = await switchPrimaryGoalInFirestore(currentUid, newPrimaryTitle);
      if (updatedUserPayload) {
        const updated = {
          ...(user || {}),
          ...updatedUserPayload
        };
        setUser(updated);
        saveStoredProfile(updated);
        return updated;
      }
    } catch (err) {
      console.error("switchPrimaryGoal error in UserContext:", err);
    }
    return null;
  };

  // Add a new goal to the user's active goals
  const addGoal = async (goalTitle) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid || !goalTitle) return null;

    try {
      const updatedPayload = await addGoalToFirestore(currentUid, goalTitle);
      if (updatedPayload) {
        const updated = {
          ...(user || {}),
          ...updatedPayload
        };
        setUser(updated);
        saveStoredProfile(updated);
        return updated;
      }
    } catch (err) {
      console.error("addGoal error in UserContext:", err);
    }
    return null;
  };

  // Remove a goal from the user's active goals
  const removeGoal = async (goalTitle) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid || !goalTitle) return null;

    try {
      const updatedPayload = await removeGoalFromFirestore(currentUid, goalTitle);
      if (updatedPayload) {
        const updated = {
          ...(user || {}),
          ...updatedPayload
        };
        setUser(updated);
        saveStoredProfile(updated);
        return updated;
      }
    } catch (err) {
      console.error("removeGoal error in UserContext:", err);
    }
    return null;
  };

  const addXP = (amount) => {
    if (!user) return;
    const newXP = (user.xp || 0) + amount;
    const newLevel = Math.floor(newXP / 300) + 1;
    updateUserData({ xp: newXP, level: newLevel });
    if (firebaseUser?.uid) {
      updateUserXPInFirestore(firebaseUser.uid, newXP, newLevel);
    }
  };

  const completeDailyTask = (taskId) => {
    if (!user) return;
    if (!user.completedTasks?.includes(taskId)) {
      const updatedTasks = [...(user.completedTasks || []), taskId];
      const newXP = (user.xp || 0) + 50;
      const newLevel = Math.floor(newXP / 300) + 1;
      updateUserData({ 
        completedTasks: updatedTasks,
        xp: newXP,
        level: newLevel
      });
    }
  };

  // Create a personalized custom goal in Firestore users/{uid}/goals/{goalId}
  const createCustomGoal = async (customGoalData) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid) {
      throw new Error("You must be logged in to create and save a custom goal.");
    }
    const saved = await saveCustomGoalToFirestore(currentUid, customGoalData);
    if (saved) {
      await loadUserProfile(currentUid, firebaseUser);
    }
    return saved;
  };

  // Delete a custom goal
  const deleteCustomGoal = async (goalId, goalTitle) => {
    const currentUid = firebaseUser?.uid || user?.uid;
    if (!currentUid || !goalId) return false;
    const deleted = await deleteCustomGoalFromFirestore(currentUid, goalId, goalTitle);
    await loadUserProfile(currentUid, firebaseUser);
    return deleted;
  };

  return (
    <UserContext.Provider value={{
      user,
      setUser,
      firebaseUser,
      isAuthenticated: Boolean(firebaseUser),
      loadingAuth,
      profileLoading,
      profileStatus,
      authError,
      setAuthError,
      signupWithEmail,
      loginWithEmail,
      loginWithGoogle,
      logout,
      resetPassword,
      updateUserData,
      updateUserSkills,
      addSkill,
      removeSkill,
      getSkillName,
      normalizeSkills,
      isLoadingSkills: profileLoading,
      setCareerGoal,
      switchPrimaryGoal,
      addGoal,
      removeGoal,
      createCustomGoal,
      deleteCustomGoal,
      goals: user?.goals,
      primaryGoal: user?.goals?.primary || user?.primaryGoal || "",
      secondaryGoals: user?.goals?.secondary || user?.secondaryGoals || [],
      loadUserProfile,
      addXP,
      completeDailyTask,
      completeRoadmapTask,
      isFirebaseConfigured
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

// Unified profile hook alias as requested
export const useUserProfile = useUser;
