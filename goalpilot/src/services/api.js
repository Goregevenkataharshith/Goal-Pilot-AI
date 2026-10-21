// GoalPilot AI - Firebase & Express Backend API Service Wrapper

import axios from "axios";
import { 
  getUserProfileFromFirestore, 
  saveUserProfileToFirestore,
  getUserRoadmapFromFirestore,
  saveUserRoadmapToFirestore,
  getChatMessagesFromFirestore,
  saveChatMessageToFirestore
} from "./firebaseService";
import { auth } from "../config/firebase";

const API_BASE_URL = "http://localhost:5000/api";

// Helper to get Auth Header safely
async function getAuthHeader() {
  let token = "";
  if (auth.currentUser) {
    try {
      token = await auth.currentUser.getIdToken();
    } catch (tokenErr) {
      console.warn("Could not get Auth ID token:", tokenErr.message);
    }
  }
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// User Profile & Career Goal APIs
export async function fetchUserProfile() {
  const uid = auth.currentUser?.uid;
  return await getUserProfileFromFirestore(uid);
}

export async function updateCareerGoalInDB(selectedGoal, customGoalText, degree, targetDate) {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  const current = await getUserProfileFromFirestore(uid);
  const goalVal = selectedGoal || customGoalText || current?.primaryGoal || current?.selectedGoal;
  const updated = {
    ...current,
    primaryGoal: goalVal,
    selectedGoal: goalVal,
    targetRole: goalVal,
    degree: degree || current?.degree,
    targetDate: targetDate || current?.targetDate,
    updatedAt: new Date().toISOString()
  };
  return await saveUserProfileToFirestore(uid, updated);
}

// Roadmap APIs
export async function fetchRoadmapFromDB(primaryGoal, secondaryGoals = []) {
  const uid = auth.currentUser?.uid;
  return await getUserRoadmapFromFirestore(uid, primaryGoal, secondaryGoals);
}

export async function saveRoadmapToDB(roadmap, primaryGoal, goalVersion = 1) {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  return await saveUserRoadmapToFirestore(uid, roadmap, primaryGoal, goalVersion);
}

// Chat History APIs
export async function fetchChatHistoryFromDB() {
  const uid = auth.currentUser?.uid;
  return await getChatMessagesFromFirestore(uid);
}

export async function saveChatMessageToDB(msgObj) {
  const uid = auth.currentUser?.uid;
  return await saveChatMessageToFirestore(uid, msgObj);
}

// ==========================================
// CENTRALIZED GEMINI AI BACKEND API CALLS
// ==========================================

export async function streamAIChatMessage(message, history = [], userContext = {}, onChunk = () => {}, abortSignal = null) {
  const t0 = Date.now();
  console.log(`[AI] request started at ${new Date().toISOString()}`);

  const headers = await getAuthHeader();
  console.log("[AI] request sent");

  try {
    const response = await fetch(`${API_BASE_URL}/ai/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers
      },
      body: JSON.stringify({ message, history, userContext }),
      signal: abortSignal
    });

    if (!response.ok || !response.body) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("Gemini API key/configuration problem.");
      }
      if (response.status === 429 || response.status >= 500) {
        throw new Error("Gemini API is unavailable.");
      }
      throw new Error(`Network error (status: ${response.status}).`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";
    let firstTokenReceived = false;
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      // Keep any trailing incomplete line in the buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data: ")) {
          const raw = trimmed.slice(6).trim();
          if (raw === "[DONE]") break;
          try {
            const parsed = JSON.parse(raw);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              if (!firstTokenReceived) {
                firstTokenReceived = true;
                const ttft = Date.now() - t0;
                console.log(`[AI] first token received in ${ttft} ms`);
              }
              accumulated += parsed.text;
              onChunk(accumulated, parsed.text);
            }
          } catch (e) {
            if (e.message && !e.message.includes("Unexpected token")) {
              throw e;
            }
          }
        }
      }
    }

    const totalTime = Date.now() - t0;
    console.log(`[AI] response completed in ${totalTime} ms`);
    console.log("[AI] response parsed");

    if (accumulated.trim()) {
      return { success: true, reply: accumulated, totalTime };
    }
  } catch (err) {
    if (err.name === "AbortError") {
      console.log("[AI] request cancelled by user");
      return { aborted: true };
    }

    console.warn("Streaming chat error:", err.message);
    const msg = (err.message || "").toLowerCase();
    let category = "Network error.";
    if (msg.includes("key") || msg.includes("auth") || msg.includes("config")) {
      category = "Gemini API key/configuration problem.";
    } else if (msg.includes("unavailable") || msg.includes("overloaded") || msg.includes("quota") || msg.includes("429") || msg.includes("503") || msg.includes("exhausted")) {
      category = "Gemini API is unavailable.";
    } else if (msg.includes("timeout") || msg.includes("longer")) {
      category = "AI is taking longer than expected.";
    }
    return { error: true, errorCategory: category, message: err.message };
  }

  return { error: true, errorCategory: "AI is taking longer than expected." };
}

export async function sendAIChatMessage(message, history = [], userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/chat`,
      { message, history, userContext },
      { headers, timeout: 35000 }
    );
    if (response.data && response.data.reply) {
      return response.data;
    }
  } catch (err) {
    console.error("sendAIChatMessage error:", err.message);
  }

  // Graceful goal-oriented fallback if server or model is temporarily unavailable
  const goal = userContext.primaryGoal || userContext.selectedGoal || "your career goal";
  return {
    success: false,
    isFallback: true,
    reply: `I am currently analyzing your preparation pathway for ${goal}. Please check your connection or ask your question again in a moment.`
  };
}

export async function sendAIQuickAction(actionType, userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/quick-action`,
      { actionType, userContext },
      { headers, timeout: 35000 }
    );
    if (response.data && response.data.reply) {
      return response.data;
    }
  } catch (err) {
    console.error("sendAIQuickAction error:", err.message);
  }

  const goal = userContext.primaryGoal || userContext.selectedGoal || "your goal";
  return {
    success: false,
    isFallback: true,
    reply: `Here is your priority focus for ${goal}: Commit to completing your active milestone topic today and log your progress.`
  };
}

export async function fetchAICareerRoadmap(userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/roadmap`,
      { userContext },
      { headers, timeout: 45000 }
    );
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
  } catch (err) {
    console.error("fetchAICareerRoadmap error:", err.message);
    throw err;
  }
  throw new Error("Unable to synthesize AI roadmap from backend.");
}

export async function fetchAIGoalBooks(userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/books`,
      { userContext },
      { headers, timeout: 40000 }
    );
    if (response.data && response.data.success && Array.isArray(response.data.books)) {
      return response.data.books;
    }
  } catch (err) {
    console.error("fetchAIGoalBooks error:", err.message);
    throw err;
  }
  throw new Error("Unable to generate AI book recommendations.");
}

export async function fetchAIWebResources(milestoneTitle, phaseName, userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/resources`,
      { milestoneTitle, phaseName, userContext },
      { headers, timeout: 35000 }
    );
    if (response.data && response.data.success && Array.isArray(response.data.resources)) {
      return response.data.resources;
    }
  } catch (err) {
    console.error("fetchAIWebResources error:", err.message);
    throw err;
  }
  throw new Error("Unable to generate web resources.");
}

export async function fetchAISkillGap(userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/skill-gap`,
      { userContext },
      { headers, timeout: 40000 }
    );
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
  } catch (err) {
    console.error("fetchAISkillGap error:", err.message);
    throw err;
  }
  throw new Error("Unable to generate AI skill gap analysis.");
}

export async function fetchAIDailyPlan(userContext = {}) {
  const headers = await getAuthHeader();
  try {
    const response = await axios.post(
      `${API_BASE_URL}/ai/daily-plan`,
      { userContext },
      { headers, timeout: 35000 }
    );
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
  } catch (err) {
    console.error("fetchAIDailyPlan error:", err.message);
    throw err;
  }
  throw new Error("Unable to generate daily plan.");
}

export default {
  fetchUserProfile,
  updateCareerGoalInDB,
  fetchRoadmapFromDB,
  saveRoadmapToDB,
  fetchChatHistoryFromDB,
  saveChatMessageToDB,
  sendAIChatMessage,
  sendAIQuickAction,
  fetchAICareerRoadmap,
  fetchAIGoalBooks,
  fetchAIWebResources,
  fetchAISkillGap,
  fetchAIDailyPlan
};
