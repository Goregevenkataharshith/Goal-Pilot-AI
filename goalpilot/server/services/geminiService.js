// GoalPilot AI - High-Performance Gemini AI Engine
// Optimized for Fast TTFT, Small Context, Streaming, Output Size Limiting & Deduplication

import { GoogleGenAI } from "@google/genai";
import { isPredefinedGoal } from "../../src/data/goalLibrary.js";

// 1. FAST CANDIDATE MODELS (Verified high-speed models with active quota & lowest latency)
const configuredModel = process.env.GEMINI_MODEL;
const CANDIDATE_MODELS = [
  ...(configuredModel ? [configuredModel] : []),
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash",
  "gemini-3-flash-preview"
].filter((m, i, arr) => arr.indexOf(m) === i);

// 2. IN-FLIGHT REQUEST DEDUPLICATION MAP
const inFlightRequests = new Map();

export async function deduplicateRequest(cacheKey, asyncFn) {
  if (inFlightRequests.has(cacheKey)) {
    console.log(`[DEDUPE] Request already in flight for ${cacheKey}, reusing promise.`);
    return await inFlightRequests.get(cacheKey);
  }
  const promise = asyncFn().finally(() => {
    inFlightRequests.delete(cacheKey);
  });
  inFlightRequests.set(cacheKey, promise);
  return await promise;
}

// 3. CONCISE SYSTEM PROMPT FOR FAST DIRECT ANSWERS (Requirement 11 & 15)
const SHORT_CHAT_SYSTEM_INSTRUCTION = `You are GoalPilot AI, a personalized goal coach.
- If the user sends a greeting (like "hi" or "hello"), respond with a friendly 1-2 sentence welcome and ask how you can help them achieve their goal today. Do not write a long list of bullet points for simple greetings.
- For specific questions, provide direct, actionable, concise answers (under 130 words).
- Use the supplied user profile and goal context.
- Do not ask for information already supplied.
- Do not invent user skills.
- Answer only what was asked without unnecessary filler or repetition.`;

function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY environment variable is missing or placeholder.");
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Compact Context Builder (Requirement 2):
 * Sends ONLY: Goal, Education, Skills, and Current Roadmap Phase.
 * Never dumps full books, entire roadmap history, or raw Firebase documents.
 */
export function formatCompactContext(userContext = {}) {
  const primaryGoal = userContext.primaryGoal || userContext.selectedGoal || userContext.goal || userContext.targetRole || "Career Goal";
  const rawSecondary = Array.isArray(userContext.secondaryGoals)
    ? userContext.secondaryGoals.filter(g => g && g !== primaryGoal)
    : (Array.isArray(userContext.selectedGoals) ? userContext.selectedGoals.filter(g => g && g !== primaryGoal) : []);
  const secondaryGoalsStr = rawSecondary.length > 0 ? rawSecondary.join(", ") : "None";

  const rawSkills = Array.isArray(userContext.skills) ? userContext.skills : [];
  const declaredSkills = rawSkills
    .map(s => (typeof s === "object" && s ? s.name || s.skill || s.title : s))
    .filter(s => s && String(s).toLowerCase().trim() !== "no skills yet")
    .slice(0, 6)
    .join(", ");
  const skillsStr = declaredSkills || "Not specified";

  let eduStr = "Undergraduate";
  if (userContext.education) {
    if (typeof userContext.education === "object") {
      const { degree, year, institution } = userContext.education;
      eduStr = [degree, year, institution].filter(Boolean).join(", ") || "Undergraduate";
    } else {
      eduStr = String(userContext.education);
    }
  }

  const phase = userContext.currentPhase || "Phase 1: Foundations & Core Groundwork";
  const progressStr = typeof userContext.overallProgress === "number" ? `${userContext.overallProgress}%` : "0%";
  const completedCount = Array.isArray(userContext.completedMilestones) ? userContext.completedMilestones.length : 0;

  return `Primary Goal:
${primaryGoal}

Secondary Goals:
${secondaryGoalsStr}

Education:
${eduStr}

Skills:
${skillsStr}

Current Roadmap Phase:
${phase}

Overall Progress:
${progressStr} (${completedCount} milestone tasks completed)`;
}

/**
 * Resilient caller with model fallback, timeout, and performance timing logs.
 */
async function generateWithResilience({ contents, config, timeoutMs = 12000 }) {
  const ai = getGenAIClient();
  let lastError = null;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const t0 = Date.now();
      try {
        console.log(`[PERF-START] Gemini request to ${model} (attempt ${attempt})...`);
        const effectiveConfig = {
          ...(config || {})
        };
        if (!model.includes("flash-lite") && (model.includes("gemini-3") || model.includes("gemini-2.5-pro"))) {
          effectiveConfig.thinkingConfig = { thinkingBudget: 0 };
        }
        const callPromise = ai.models.generateContent({
          model,
          contents,
          config: effectiveConfig
        });
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout after ${timeoutMs/1000}s for model ${model}`)), timeoutMs)
        );
        const response = await Promise.race([callPromise, timeoutPromise]);
        const elapsed = Date.now() - t0;
        console.log(`[PERF] Gemini request: ${elapsed} ms | Model: ${model}`);

        if (response?.text) {
          return response;
        }
      } catch (err) {
        const elapsed = Date.now() - t0;
        lastError = err;
        console.warn(`[PERF-ERR] Model ${model} attempt ${attempt} failed after ${elapsed} ms:`, err.message?.slice(0, 100));

        const is503 = String(err.message || "").includes("503") || err.status === 503;
        if (attempt === 1 && is503) {
          console.log(`[PERF] Retrying ${model} after 350ms backoff...`);
          await new Promise(r => setTimeout(r, 350));
          continue;
        }
        break; // failover to next candidate model
      }
    }
  }

  throw lastError || new Error("All Gemini models exhausted.");
}

/**
 * Safely extracts and parses JSON from a Gemini response string.
 */
function extractJSON(responseText) {
  if (!responseText) return null;
  let cleaned = responseText.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/i, "");
  }

  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    const firstBracket = cleaned.indexOf("[");
    const lastBracket = cleaned.lastIndexOf("]");

    if (firstBrace !== -1 && lastBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      try {
        return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
      } catch (err) {}
    }

    if (firstBracket !== -1 && lastBracket !== -1) {
      try {
        return JSON.parse(cleaned.substring(firstBracket, lastBracket + 1));
      } catch (err) {}
    }

    console.warn("Failed to extract valid JSON from Gemini output:", firstErr.message);
    return null;
  }
}

// =========================================================================
// SERVICE 1: REAL-TIME STREAMING CHAT (answerGoalQuestionStream)
// =========================================================================

export async function answerGoalQuestionStream({ userPrompt, conversationHistory = [], userContext = {}, onChunk, abortSignal = null }) {
  const compactContext = formatCompactContext(userContext);
  const contents = [];

  // Chat history kept small (last 6 messages max)
  const history = Array.isArray(conversationHistory) ? conversationHistory.slice(-6) : [];
  for (const msg of history) {
    contents.push({
      role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
      parts: [{ text: msg.text || msg.content || "" }]
    });
  }

  // Compact prompt: User Goal, Education, Skills, Current Phase, and Question only
  contents.push({
    role: "user",
    parts: [{ text: `${compactContext}\n\nQuestion:\n"${userPrompt.trim()}"` }]
  });

  const ai = getGenAIClient();
  let firstChunkTime = null;
  const t0 = Date.now();
  let fullReply = "";

  console.log(`[AI] request started at server (${new Date().toISOString()})`);

  for (const model of CANDIDATE_MODELS) {
    if (abortSignal?.aborted) {
      console.log("[AI] stream aborted before dispatch");
      return { reply: fullReply, aborted: true };
    }

    for (let attempt = 1; attempt <= 2; attempt++) {
      if (abortSignal?.aborted) return { reply: fullReply, aborted: true };

      // Per-model failover controller: if a model hangs for > 6s without emitting the first token, abort and failover immediately
      const modelAbortController = new AbortController();
      const forwardAbort = () => modelAbortController.abort();
      abortSignal?.addEventListener("abort", forwardAbort);

      let firstChunkReceived = false;
      const failoverTimer = setTimeout(() => {
        if (!firstChunkReceived) {
          console.warn(`[AI] Model ${model} exceeded 14s without first token. Aborting for failover...`);
          modelAbortController.abort();
        }
      }, 14000);

      try {
        console.log(`[AI] request sent to model: ${model} (attempt ${attempt})`);
        const streamConfig = {
          systemInstruction: SHORT_CHAT_SYSTEM_INSTRUCTION,
          maxOutputTokens: 600,
          temperature: 0.2,
          abortSignal: modelAbortController.signal
        };
        if (!model.includes("flash-lite") && (model.includes("gemini-3") || model.includes("gemini-2.5-pro"))) {
          streamConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const responseStream = await ai.models.generateContentStream({
          model,
          contents,
          config: streamConfig
        });

        for await (const chunk of responseStream) {
          if (abortSignal?.aborted) {
            console.log("[AI] stream cancelled by user (abortSignal)");
            break;
          }
          if (!firstChunkReceived) {
            firstChunkReceived = true;
            firstChunkTime = Date.now();
            clearTimeout(failoverTimer);
            console.log(`[AI] first token received in ${firstChunkTime - t0} ms (${model})`);
          }
          const text = chunk.text || "";
          fullReply += text;
          if (onChunk && text) {
            onChunk(text);
          }
        }

        clearTimeout(failoverTimer);
        abortSignal?.removeEventListener("abort", forwardAbort);

        if (fullReply.trim()) {
          const totalTime = Date.now() - t0;
          console.log(`[AI] response completed in ${totalTime} ms (${model})`);
          return { reply: fullReply, isFallback: false, totalTime, ttft: firstChunkTime ? firstChunkTime - t0 : null };
        }

      } catch (err) {
        clearTimeout(failoverTimer);
        abortSignal?.removeEventListener("abort", forwardAbort);
        console.warn(`[AI] Model ${model} attempt ${attempt} stream error:`, err.message?.slice(0, 100));

        // If user explicitly aborted, do not try other models
        if (abortSignal?.aborted) {
          return { reply: fullReply, aborted: true };
        }

        const is503 = String(err.message || "").includes("503") || err.status === 503;
        if (attempt === 1 && is503) {
          console.log(`[AI] 503 high demand spike on ${model}, retrying in 350ms...`);
          await new Promise(r => setTimeout(r, 350));
          continue;
        }

        break; // failover to next candidate model
      }
    }
  }

  throw new Error("Gemini API is unavailable.");
}

// Non-streaming fallback for chat
export async function answerGoalQuestion({ userPrompt, conversationHistory = [], userContext = {} }) {
  const compactContext = formatCompactContext(userContext);
  const contents = [];

  const history = Array.isArray(conversationHistory) ? conversationHistory.slice(-4) : [];
  for (const msg of history) {
    contents.push({
      role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
      parts: [{ text: msg.text || msg.content || "" }]
    });
  }

  contents.push({
    role: "user",
    parts: [{ text: `${compactContext}\n\nStudent Question: ${userPrompt.trim()}` }]
  });

  const response = await generateWithResilience({
    contents,
    config: {
      systemInstruction: SHORT_CHAT_SYSTEM_INSTRUCTION,
      maxOutputTokens: 600,
      temperature: 0.3
    },
    timeoutMs: 20000
  });

  return {
    reply: response?.text?.trim() || "No response generated.",
    isFallback: false
  };
}

// Backward-compatible alias
export const generateGoalChatResponse = answerGoalQuestion;

// =========================================================================
// SERVICE 2: CAREER MAP ROADMAP (generateCareerRoadmap)
// Generates ONE unified roadmap centered on the PRIMARY GOAL,
// incorporating secondary goals as supporting milestones inside the phases.
// =========================================================================

export async function generateCareerRoadmap(userContext = {}) {
  const primaryGoal = (userContext.primaryGoal || userContext.selectedGoal || userContext.goal || "").trim();
  if (!primaryGoal) {
    throw new Error("A valid primary goal is required to generate a roadmap.");
  }
  const secondaryGoals = Array.isArray(userContext.secondaryGoals)
    ? userContext.secondaryGoals.filter(g => g && g !== primaryGoal)
    : (Array.isArray(userContext.selectedGoals) ? userContext.selectedGoals.filter(g => g && g !== primaryGoal) : []);

  const allGoals = [primaryGoal, ...secondaryGoals];
  const goalId = userContext.goalId || primaryGoal.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "goal";
  const dedupeKey = `roadmap:${userContext.uid || "anon"}:${goalId}:${secondaryGoals.join("|")}`;

  // Custom goal parameters (Requirement 2 & Requirement 3)
  const isCustomGoal = Boolean(
    userContext.type === "custom" || 
    userContext.isCustom || 
    Boolean(userContext.customGoalDetails) ||
    !isPredefinedGoal(primaryGoal)
  );

  const customDesc = userContext.description || userContext.customGoalDetails?.description || "";
  const customLevel = userContext.currentLevel || userContext.customGoalDetails?.currentLevel || "Beginner";
  const customTargetDate = userContext.targetDate || userContext.customGoalDetails?.targetDate || "Flexible";
  const customDailyTime = userContext.dailyAvailableMinutes || userContext.customGoalDetails?.dailyAvailableMinutes || 60;
  const customProgress = userContext.currentProgress || userContext.customGoalDetails?.currentProgress || "Starting out";

  return await deduplicateRequest(dedupeKey, async () => {
    // Development logs (Requirement 8)
    console.log(`[AI-ROADMAP] Goal ID selected: "${goalId}"`);
    console.log(`[AI-ROADMAP] Submitted goal text: "${primaryGoal}" (Custom: ${isCustomGoal})`);
    console.log(`[AI-ROADMAP] Gemini request dispatched for "${primaryGoal}"...`);

    const compactContext = formatCompactContext(userContext);

    const customGoalPromptSection = isCustomGoal
      ? `You are Goal Pilot AI, an intelligent personalized goal-planning assistant.

Create a personalized roadmap based on the user's exact goal.

CUSTOM GOAL:
${primaryGoal}

OPTIONAL DESCRIPTION:
${customDesc || "Achieve complete mastery and structured progression for " + primaryGoal}

CURRENT SKILL LEVEL:
${customLevel}

TARGET COMPLETION DATE:
${customTargetDate}

AVAILABLE DAILY TIME:
${customDailyTime} minutes/day

CURRENT PROGRESS:
${customProgress}

Instructions:

1. Treat the submitted custom goal as the primary objective.
2. Understand what achieving this goal actually requires.
3. Generate goal-specific phases, tasks, and milestones.
4. Adapt tasks to the user's experience and available time.
5. Make tasks actionable, measurable, and logically ordered.
6. Include realistic time estimates.
7. Provide a useful first-day action plan.
8. Include relevant skills and learning resources where appropriate.
9. Do not return a generic roadmap that could apply to any goal.
10. Do not reuse a previous user's roadmap.
11. Do not replace the submitted goal with a predefined goal.
12. Return valid structured JSON that matches the application's roadmap schema.`
      : `You are GoalPilot AI's Elite Career & Skills Architect.
The student has selected the following goals:
- Primary Goal: "${primaryGoal}"
${secondaryGoals.map((g, i) => `- Secondary Goal ${i + 1}: "${g}"`).join("\n")}

CRITICAL INSTRUCTION:
Generate a distinct, comprehensive, domain-tailored preparation roadmap for EACH selected goal:
- Roadmap 1 → "${primaryGoal}" (Primary Goal)
${secondaryGoals.map((g, i) => `- Roadmap ${i + 2} → "${g}" (Secondary Goal)`).join("\n")}

Clearly separate the roadmaps by goal so each goal has its own dedicated 4 phases and actionable milestones.
Do NOT skip secondary goals. Tailor the milestones directly to the required subject matter and progression for each goal.`;

    const prompt = `${compactContext}

${customGoalPromptSection}

Output ONLY valid JSON matching this schema:
{
  "summary": "Strategic preparation pathway summary covering ${primaryGoal}.",
  "nextRecommendedAction": "Specific high-yield first-day action to start today for ${primaryGoal}.",
  "estimatedDuration": "12-16 Weeks",
  "roadmaps": [
    {
      "goalTitle": "${primaryGoal}",
      "priority": "primary",
      "label": "Roadmap 1",
      "summary": "Dedicated preparation roadmap for ${primaryGoal}.",
      "estimatedDuration": "12-16 Weeks",
      "nextRecommendedAction": "Initial step for ${primaryGoal}.",
      "phases": [
        {
          "id": 1,
          "name": "Phase 1: Foundations & Core Groundwork",
          "duration": "4 Weeks",
          "description": "Essential prerequisites and foundation for ${primaryGoal}.",
          "milestones": [
            {
              "id": "p1_m1",
              "title": "Actionable milestone title",
              "estimatedHours": 15,
              "description": "Milestone objective."
            }
          ]
        },
        {
          "id": 2,
          "name": "Phase 2: Core Deepening & Applied Conditioning",
          "duration": "6 Weeks",
          "description": "Deepening core competencies for ${primaryGoal}.",
          "milestones": [
            {
              "id": "p2_m1",
              "title": "Actionable milestone title",
              "estimatedHours": 18,
              "description": "Milestone objective."
            }
          ]
        },
        {
          "id": 3,
          "name": "Phase 3: Applied Execution & Performance Testing",
          "duration": "4 Weeks",
          "description": "Applied drills, projects, and practical simulation for ${primaryGoal}.",
          "milestones": [
            {
              "id": "p3_m1",
              "title": "Actionable milestone title",
              "estimatedHours": 20,
              "description": "Milestone objective."
            }
          ]
        },
        {
          "id": 4,
          "name": "Phase 4: Final Selection Horizon & Board Readiness",
          "duration": "3 Weeks",
          "description": "Final readiness verification and completion for ${primaryGoal}.",
          "milestones": [
            {
              "id": "p4_m1",
              "title": "Actionable milestone title",
              "estimatedHours": 15,
              "description": "Milestone objective."
            }
          ]
        }
      ]
    }
  ]
}`;

    const t0 = Date.now();
    const response = await generateWithResilience({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 4000,
        temperature: 0.25
      },
      timeoutMs: 30000
    });

    const elapsed = Date.now() - t0;
    console.log(`[AI-ROADMAP] AI response received from Gemini in ${elapsed} ms.`);
    const parsed = extractJSON(response?.text);
    console.log(`[PERF] Multi-goal roadmap parsing: ${elapsed} ms`);

    const rawRoadmaps = Array.isArray(parsed?.roadmaps) ? parsed.roadmaps : null;
    let formattedRoadmaps = [];

    if (rawRoadmaps && rawRoadmaps.length > 0) {
      formattedRoadmaps = rawRoadmaps.map((rm, rmIdx) => {
        const goalTitle = rm.goalTitle || (rmIdx === 0 ? primaryGoal : secondaryGoals[rmIdx - 1] || `Goal ${rmIdx + 1}`);
        const goalSlug = (goalTitle || "goal").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const isPrimary = rmIdx === 0 || rm.priority === "primary";

        const phases = (rm.phases || []).map((ph, pIdx) => {
          const stageId = ph.id || pIdx + 1;
          const rawM = Array.isArray(ph.milestones) ? ph.milestones : (Array.isArray(ph.tasks) ? ph.tasks : []);
          const milestones = rawM.map((m, mIdx) => ({
            ...m,
            id: m.id || `${goalSlug}_p${stageId}_m${mIdx + 1}`,
            title: m.title || `Milestone ${mIdx + 1}`,
            supportingGoal: goalTitle,
            estimatedHours: m.estimatedHours || 15,
            description: m.description || ""
          }));

          return {
            ...ph,
            id: stageId,
            name: ph.name || ph.title || `Phase ${stageId}`,
            title: ph.title || ph.name || `Phase ${stageId}`,
            duration: ph.duration || "4 Weeks",
            description: ph.description || "",
            milestones,
            tasks: milestones
          };
        });

        return {
          id: goalSlug,
          goalTitle,
          careerTitle: goalTitle,
          priority: isPrimary ? "primary" : "secondary",
          label: rm.label || `Roadmap ${rmIdx + 1}`,
          summary: rm.summary || `Preparation roadmap for ${goalTitle}.`,
          totalPhases: phases.length,
          phases
        };
      });
    } else if (Array.isArray(parsed?.phases) && parsed.phases.length > 0) {
      // Single roadmap fallback from Gemini
      const primarySlug = (primaryGoal || "goal").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "primary";
      const formattedPhases = parsed.phases.map((phase, pIdx) => {
        const stageId = phase.id || pIdx + 1;
        const rawM = Array.isArray(phase.milestones) ? phase.milestones : (Array.isArray(phase.tasks) ? phase.tasks : []);
        const milestones = rawM.map((m, mIdx) => ({
          ...m,
          id: m.id || `${primarySlug}_p${stageId}_m${mIdx + 1}`,
          title: m.title || `Milestone ${mIdx + 1}`,
          supportingGoal: primaryGoal,
          estimatedHours: m.estimatedHours || 15,
          description: m.description || ""
        }));

        return {
          ...phase,
          id: stageId,
          name: phase.name || phase.title || `Phase ${stageId}`,
          title: phase.title || phase.name || `Phase ${stageId}`,
          duration: phase.duration || "4 Weeks",
          description: phase.description || "",
          milestones,
          tasks: milestones
        };
      });

      formattedRoadmaps = [
        {
          id: primarySlug,
          goalTitle: primaryGoal,
          careerTitle: primaryGoal,
          priority: "primary",
          label: "Roadmap 1",
          summary: parsed.summary || `Preparation roadmap for ${primaryGoal}.`,
          totalPhases: formattedPhases.length,
          phases: formattedPhases
        }
      ];
    }

    if (formattedRoadmaps.length > 0) {
      const primaryRoadmap = formattedRoadmaps[0];
      const goalsMap = {};
      formattedRoadmaps.forEach(rm => {
        goalsMap[rm.id] = rm;
      });

      const toGoalId = (title) => (title || "goal").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

      const finalResult = {
        title: `Career Roadmap: ${primaryGoal}`,
        careerTitle: primaryGoal,
        targetRole: primaryGoal,
        primaryGoal,
        goalId: userContext.goalId || toGoalId(primaryGoal),
        secondaryGoals,
        allGoals,
        summary: parsed?.summary || `Comprehensive preparation pathways for ${primaryGoal}.`,
        nextRecommendedAction: parsed?.nextRecommendedAction || primaryRoadmap?.nextRecommendedAction || "Begin Phase 1 core groundwork and complete your first daily task.",
        estimatedDuration: parsed?.estimatedDuration || primaryRoadmap?.estimatedDuration || "12-16 Weeks",
        totalPhases: primaryRoadmap.phases.length,
        phases: primaryRoadmap.phases, // backwards compatibility
        allRoadmaps: formattedRoadmaps, // Roadmap 1, Roadmap 2, etc.
        goalsRoadmaps: goalsMap,
        goals: goalsMap,
        dailyTasks: Array.isArray(parsed?.dailyTasks) ? parsed.dailyTasks : [],
        weeklyTargets: Array.isArray(parsed?.weeklyTargets) ? parsed.weeklyTargets : [],
        resources: Array.isArray(parsed?.resources) ? parsed.resources : []
      };

      console.log(`[AI-ROADMAP] Validation passed for "${primaryGoal}": ${formattedRoadmaps.length} roadmap(s) with ${finalResult.totalPhases} phases.`);
      return { success: true, data: finalResult, generatedAt: new Date().toISOString() };
    }

    throw new Error("Invalid roadmap JSON returned by Gemini.");
  });
}

// =========================================================================
// SERVICE 3: GOAL BOOKS (generateGoalBooks)
// Compact JSON: 6 to 8 verified authoritative reference books
// =========================================================================

export async function generateGoalBooks(userContext = {}) {
  const goal = userContext.primaryGoal || userContext.selectedGoal || "Career Goal";
  const dedupeKey = `books:${userContext.uid || "anon"}:${goal}`;

  return await deduplicateRequest(dedupeKey, async () => {
    const compactContext = formatCompactContext(userContext);
    const prompt = `${compactContext}
Recommend 6 to 8 authentic standard textbooks and authoritative reference books for "${goal}".
Output valid JSON array only:
[
  {
    "id": "b1",
    "title": "Accurate Standard Title",
    "author": "Real Author",
    "category": "Core Reference",
    "difficulty": "Beginner / Intermediate",
    "whyRecommended": "1 clear sentence explaining why this is essential for mastering ${goal}.",
    "goal": "${goal}",
    "phaseSupported": "Phase 1: Foundations"
  }
]`;

    const t0 = Date.now();
    const response = await generateWithResilience({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 1200,
        temperature: 0.2
      },
      timeoutMs: 25000
    });

    const parsed = extractJSON(response?.text);
    const elapsed = Date.now() - t0;
    console.log(`[PERF] Books parsing: ${elapsed} ms`);

    if (Array.isArray(parsed) && parsed.length > 0) {
      return { success: true, books: parsed, generatedAt: new Date().toISOString() };
    }
    throw new Error("Invalid books JSON returned by Gemini.");
  });
}

// =========================================================================
// SERVICE 4: WEB RESOURCES (generateWebResources)
// =========================================================================

export async function generateWebResources({ milestoneTitle = "", phaseName = "", userContext = {} }) {
  const goal = userContext.primaryGoal || userContext.selectedGoal || "Career Goal";
  const dedupeKey = `res:${goal}:${milestoneTitle}`;

  return await deduplicateRequest(dedupeKey, async () => {
    const compactContext = formatCompactContext(userContext);
    const prompt = `${compactContext}
Curate 3 verified learning resources for:
Goal: "${goal}" | Phase: "${phaseName}" | Milestone: "${milestoneTitle}".
Output valid JSON array only:
[
  {
    "title": "Resource Name",
    "type": "Official Portal / Documentation / Free Course",
    "url": "https://...",
    "description": "1 sentence description.",
    "relevance": "Why this accelerates this milestone."
  }
]`;

    const response = await generateWithResilience({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 500,
        temperature: 0.2
      },
      timeoutMs: 18000
    });

    const parsed = extractJSON(response?.text);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return { success: true, resources: parsed };
    }
    throw new Error("Invalid web resources JSON returned by Gemini.");
  });
}

// =========================================================================
// SERVICE 5: SKILL GAP ANALYSIS (generateSkillGapAnalysis)
// =========================================================================

export async function generateSkillGapAnalysis(userContext = {}) {
  const goal = userContext.primaryGoal || userContext.selectedGoal || "Career Goal";
  const rawSkills = Array.isArray(userContext.skills) ? userContext.skills : [];
  const declaredSkills = rawSkills.filter(s => s && String(s).toLowerCase().trim() !== "no skills yet");
  const hasNoSkills = declaredSkills.length === 0;
  const dedupeKey = `skillgap:${userContext.uid || "anon"}:${goal}:${declaredSkills.join(",")}`;

  return await deduplicateRequest(dedupeKey, async () => {
    const compactContext = formatCompactContext(userContext);
    const prompt = `${compactContext}
Perform a concise Skill Gap Analysis for "${goal}".
Current skills: ${hasNoSkills ? "The user has not declared any current skills." : declaredSkills.join(", ")}
RULES:
1. If no skills declared, state "The user has not declared any current skills." Identify beginner foundational skills to start today.
2. Benchmark 5 key competencies required for "${goal}".
Output valid JSON only:
{
  "goal": "${goal}",
  "startingStatus": "${hasNoSkills ? "Starting from no declared skills" : "Evaluating declared skills"}",
  "overview": "Brief 2-sentence trajectory.",
  "competencies": [
    {
      "skill": "Competency Name",
      "category": "Core / Analytical / Exam / Technical",
      "userProficiency": ${hasNoSkills ? 0 : 25},
      "requiredProficiency": 85,
      "gap": ${hasNoSkills ? 85 : 60},
      "status": "Critical Gap",
      "priority": "Critical",
      "recommendedAction": "Actionable task to build this skill."
    }
  ]
}`;

    const t0 = Date.now();
    const response = await generateWithResilience({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 850,
        temperature: 0.2
      },
      timeoutMs: 35000
    });

    const parsed = extractJSON(response?.text);
    const elapsed = Date.now() - t0;
    console.log(`[PERF] Skill Gap parsing: ${elapsed} ms`);

    if (parsed && Array.isArray(parsed.competencies)) {
      return { success: true, data: parsed, generatedAt: new Date().toISOString() };
    }
    throw new Error("Invalid skill gap JSON returned by Gemini.");
  });
}

// =========================================================================
// SERVICE 6: DAILY FOCUS PLAN (generateDailyPlan)
// =========================================================================

export async function generateDailyPlan(userContext = {}) {
  const primaryGoal = userContext.primaryGoal || userContext.selectedGoal || userContext.goal || userContext.targetRole || "Career Goal";
  const secondaryGoals = Array.isArray(userContext.secondaryGoals)
    ? userContext.secondaryGoals.filter(g => g && g !== primaryGoal)
    : (Array.isArray(userContext.selectedGoals) ? userContext.selectedGoals.filter(g => g && g !== primaryGoal) : []);
  const allGoals = Array.from(new Set([primaryGoal, ...secondaryGoals]));
  const goal = primaryGoal;

  const compactContext = formatCompactContext(userContext);
  const prompt = `${compactContext}
The user is actively pursuing the following goals:
- Primary Goal: "${primaryGoal}"
${secondaryGoals.length > 0 ? secondaryGoals.map(g => `- Secondary Goal: "${g}"`).join("\n") : ""}

Generate a personalized, high-yield daily study & action plan.
CRITICAL INSTRUCTION: Intelligently select and distribute tasks across ALL of the user's active goals (${allGoals.join(", ")}).
Ensure at least 1 actionable task is allocated for each active goal (both primary and secondary).

Output valid JSON only matching this exact schema:
{
  "focusSummary": "Concise 1-sentence high-impact daily objective summarizing today's focus across goals",
  "tasks": [
    { "title": "Priority Task 1", "goal": "${primaryGoal}", "estimatedMinutes": 45, "priority": "High Priority", "category": "High Priority" }
  ],
  "schedule": [
    { "time": "08:00 AM - 09:30 AM", "activity": "Theory & Core Concept Foundations", "category": "Core Review" },
    { "time": "02:00 PM - 04:00 PM", "activity": "Deep Work Practical Application & Exercises", "category": "Deep Work" },
    { "time": "07:30 PM - 08:30 PM", "activity": "Milestone Review, Flashcards & AI Concept Check", "category": "Wrap-up" }
  ]
}`;

  try {
    const response = await generateWithResilience({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 800,
        temperature: 0.3
      },
      timeoutMs: 25000
    });

    const parsed = extractJSON(response?.text);
    if (parsed && (Array.isArray(parsed.tasks) || Array.isArray(parsed.generatedPlan) || Array.isArray(parsed.checklistTasks))) {
      const rawTasks = parsed.tasks || parsed.generatedPlan || parsed.checklistTasks || [];
      const formattedTasks = rawTasks.map((t, idx) => ({
        id: `ai_task_${Date.now()}_${idx}`,
        taskId: `ai_task_${Date.now()}_${idx}`,
        title: t.title || t.text || `Daily Goal Task ${idx + 1}`,
        text: t.title || t.text || `Daily Goal Task ${idx + 1}`,
        goal: t.goal || (idx < allGoals.length ? allGoals[idx] : primaryGoal),
        estimatedMinutes: t.estimatedMinutes || 30,
        priority: t.priority || (t.category === "Deep Work" ? "Deep Work" : "High Priority"),
        category: t.category || (t.priority === "Deep Work" ? "Deep Work" : "High Priority"),
        due: "Today",
        completed: false
      }));

      const result = {
        focusSummary: parsed.focusSummary || `Daily focus mastery plan for ${primaryGoal}`,
        tasks: formattedTasks,
        checklistTasks: formattedTasks,
        generatedPlan: formattedTasks,
        schedule: Array.isArray(parsed.schedule) && parsed.schedule.length > 0 ? parsed.schedule : [
          { time: "08:00 AM - 09:30 AM", activity: `Foundations of ${primaryGoal}`, category: "Core Concept Review" },
          { time: "02:00 PM - 04:00 PM", activity: "Deep Work Implementation", category: "Deep Work" },
          { time: "07:30 PM - 08:30 PM", activity: "Revision & Progress Check", category: "Wrap-up" }
        ]
      };
      return { success: true, data: result };
    }
  } catch (err) {
    console.warn("[geminiService] Gemini daily-plan error, generating resilient goal fallback:", err.message);
  }

  // Graceful, personalized fallback per Requirement 12
  const fallbackTasks = [
    {
      id: `ai_task_${Date.now()}_0`,
      taskId: `ai_task_${Date.now()}_0`,
      title: `Master core milestone fundamentals for ${primaryGoal}`,
      text: `Master core milestone fundamentals for ${primaryGoal}`,
      goal: primaryGoal,
      estimatedMinutes: 45,
      priority: "High Priority",
      category: "High Priority",
      due: "Today",
      completed: false
    },
    {
      id: `ai_task_${Date.now()}_1`,
      taskId: `ai_task_${Date.now()}_1`,
      title: `Execute deep work practical exercise for ${primaryGoal}`,
      text: `Execute deep work practical exercise for ${primaryGoal}`,
      goal: primaryGoal,
      estimatedMinutes: 60,
      priority: "Deep Work",
      category: "Deep Work",
      due: "Today",
      completed: false
    }
  ];

  if (secondaryGoals.length > 0) {
    secondaryGoals.forEach((secGoal, idx) => {
      fallbackTasks.push({
        id: `ai_task_${Date.now()}_${idx + 2}`,
        taskId: `ai_task_${Date.now()}_${idx + 2}`,
        title: `Targeted 30-min progress session on ${secGoal}`,
        text: `Targeted 30-min progress session on ${secGoal}`,
        goal: secGoal,
        estimatedMinutes: 30,
        priority: "High Priority",
        category: "High Priority",
        due: "Today",
        completed: false
      });
    });
  } else {
    fallbackTasks.push({
      id: `ai_task_${Date.now()}_2`,
      taskId: `ai_task_${Date.now()}_2`,
      title: `Consolidate key concepts & active recall notes`,
      text: `Consolidate key concepts & active recall notes`,
      goal: primaryGoal,
      estimatedMinutes: 30,
      priority: "High Priority",
      category: "High Priority",
      due: "Today",
      completed: false
    });
  }

  const fallbackSchedule = [
    { time: "08:00 AM - 09:30 AM", activity: `Core Concept & Theory Review (${primaryGoal})`, category: "Core Review" },
    { time: "02:00 PM - 04:00 PM", activity: `Practical Exercises & Milestone Deep Work`, category: "Deep Work" },
    { time: "07:30 PM - 08:30 PM", activity: secondaryGoals.length > 0 ? `Secondary Focus: ${secondaryGoals[0]}` : "Revision & Active Recall", category: "Wrap-up" }
  ];

  return {
    success: true,
    data: {
      focusSummary: `Daily focus mastery plan for ${primaryGoal}${secondaryGoals.length > 0 ? ` and ${secondaryGoals.join(', ')}` : ''}`,
      tasks: fallbackTasks,
      checklistTasks: fallbackTasks,
      generatedPlan: fallbackTasks,
      schedule: fallbackSchedule,
      isFallback: true
    }
  };
}


export default {
  answerGoalQuestionStream,
  answerGoalQuestion,
  generateGoalChatResponse,
  generateCareerRoadmap,
  generateGoalBooks,
  generateWebResources,
  generateSkillGapAnalysis,
  generateDailyPlan,
  formatCompactContext
};
