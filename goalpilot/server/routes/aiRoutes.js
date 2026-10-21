// GoalPilot AI - Express AI API Routes

import express from "express";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";
import { 
  answerGoalQuestionStream,
  generateGoalChatResponse,
  generateCareerRoadmap,
  generateGoalBooks,
  generateWebResources,
  generateSkillGapAnalysis,
  generateDailyPlan
} from "../services/geminiService.js";

const router = express.Router();

/**
 * POST /api/ai/chat/stream
 * Real-time SSE streaming for conversational AI Assistant.
 */
router.post("/chat/stream", verifyFirebaseToken, async (req, res) => {
  const { message, history = [], userContext = {} } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message content is required." });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const abortController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) {
      console.log("[AI] Client closed response connection, aborting Gemini stream");
      abortController.abort();
    }
  });

  const authUser = req.user;
  const enrichedContext = {
    ...userContext,
    uid: authUser?.uid,
    email: authUser?.email
  };

  try {
    await answerGoalQuestionStream({
      userPrompt: message,
      conversationHistory: history,
      userContext: enrichedContext,
      onChunk: (chunkText) => {
        if (!abortController.signal.aborted) {
          res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
          if (typeof res.flush === "function") {
            res.flush();
          }
        }
      },
      abortSignal: abortController.signal
    });

    if (!abortController.signal.aborted) {
      res.write(`data: [DONE]\n\n`);
      res.end();
    }
  } catch (err) {
    if (!abortController.signal.aborted) {
      console.error("Express /api/ai/chat/stream error:", err.message);
      res.write(`data: ${JSON.stringify({ error: err.message || "Gemini API is unavailable." })}\n\n`);
      res.write(`data: [DONE]\n\n`);
      res.end();
    }
  }
});

/**
 * POST /api/ai/chat
 * Multi-turn, goal-aware AI chat response via server-side Gemini SDK.
 */
router.post("/chat", verifyFirebaseToken, async (req, res) => {
  try {
    const { message, history = [], userContext = {} } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message content is required." });
    }

    const authUser = req.user;
    const enrichedContext = {
      ...userContext,
      uid: authUser.uid,
      email: authUser.email
    };

    const aiResult = await generateGoalChatResponse({
      userPrompt: message,
      conversationHistory: history,
      userContext: enrichedContext
    });

    return res.json({
      success: true,
      reply: aiResult.reply,
      isRedirected: Boolean(aiResult.isRedirected),
      isFallback: Boolean(aiResult.isFallback)
    });

  } catch (err) {
    console.error("Express /api/ai/chat error:", err);
    return res.status(500).json({
      success: false,
      reply: "AI is temporarily unavailable. Please try again."
    });
  }
});

/**
 * POST /api/ai/quick-action
 * Instant tailored goal responses for common user scenarios.
 */
router.post("/quick-action", verifyFirebaseToken, async (req, res) => {
  try {
    const { actionType, userContext = {} } = req.body;
    let promptText = "";

    switch (actionType) {
      case "today_priorities":
        promptText = "What should I do today to make concrete progress towards my goal?";
        break;
      case "easier_plan":
        promptText = "Make my plan easier today while still protecting my main milestone.";
        break;
      case "missed_yesterday":
        promptText = "I missed my study tasks yesterday. How do I recover effectively today without burnout?";
        break;
      case "losing_motivation":
        promptText = "I am feeling overwhelmed and losing motivation. Give me a realistic, goal-focused perspective.";
        break;
      case "one_hour_plan":
        promptText = "I only have 1 hour available today. Create an exact high-yield 60-minute priority plan.";
        break;
      case "where_to_start":
        promptText = "I don't know where to start. Give me the smallest, most impactful first step for my goal.";
        break;
      case "am_i_progressing":
        promptText = "Analyze my current progress and milestones. Am I progressing well towards my goal?";
        break;
      default:
        promptText = "Give me an actionable focus tip for my goal today.";
    }

    const aiResult = await generateGoalChatResponse({
      userPrompt: promptText,
      conversationHistory: [],
      userContext
    });

    return res.json({
      success: true,
      actionType,
      promptText,
      reply: aiResult.reply
    });

  } catch (err) {
    console.error("Express /api/ai/quick-action error:", err);
    return res.status(500).json({
      success: false,
      reply: "AI quick action is temporarily unavailable."
    });
  }
});

/**
 * POST /api/ai/roadmap
 * Generates personalized career roadmap with phases, milestones, and embedded resources.
 */
router.post("/roadmap", verifyFirebaseToken, async (req, res) => {
  try {
    const rawContext = req.body.userContext || req.body || {};
    const primaryGoal = (rawContext.primaryGoal || rawContext.selectedGoal || rawContext.goal || "").trim();

    if (!primaryGoal) {
      return res.status(400).json({
        success: false,
        error: "A valid primary goal is required to generate a roadmap."
      });
    }

    const authUser = req.user;
    const enrichedContext = { ...rawContext, primaryGoal, uid: authUser?.uid || rawContext.uid };

    const result = await generateCareerRoadmap(enrichedContext);
    return res.json(result);
  } catch (err) {
    console.error("Express /api/ai/roadmap error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate AI career roadmap. Please try again."
    });
  }
});

/**
 * POST /api/ai/books
 * Generates authentic, curated book recommendations tailored to user's goal and level.
 */
router.post("/books", verifyFirebaseToken, async (req, res) => {
  try {
    const rawContext = req.body.userContext || req.body || {};
    const authUser = req.user;
    const enrichedContext = { ...rawContext, uid: authUser?.uid || rawContext.uid };

    const result = await generateGoalBooks(enrichedContext);
    return res.json(result);
  } catch (err) {
    console.error("Express /api/ai/books error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate AI book recommendations."
    });
  }
});

/**
 * POST /api/ai/resources
 * Generates specific web resources for a roadmap phase or milestone.
 */
router.post("/resources", verifyFirebaseToken, async (req, res) => {
  try {
    const { milestoneTitle, phaseName, userContext = {} } = req.body;
    const authUser = req.user;
    const enrichedContext = { ...userContext, uid: authUser?.uid || userContext.uid };

    const result = await generateWebResources({
      milestoneTitle,
      phaseName,
      userContext: enrichedContext
    });
    return res.json(result);
  } catch (err) {
    console.error("Express /api/ai/resources error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate phase web resources."
    });
  }
});

/**
 * POST /api/ai/skill-gap
 * Evaluates skill gaps between user's actual declared skills and target goal.
 */
router.post("/skill-gap", verifyFirebaseToken, async (req, res) => {
  try {
    const rawContext = req.body.userContext || req.body || {};
    const authUser = req.user;
    const enrichedContext = { ...rawContext, uid: authUser?.uid || rawContext.uid };

    const result = await generateSkillGapAnalysis(enrichedContext);
    return res.json(result);
  } catch (err) {
    console.error("Express /api/ai/skill-gap error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate AI skill gap analysis."
    });
  }
});

/**
 * POST /api/ai/daily-plan
 * Generates dynamic daily schedule and focus tasks based on active phase.
 */
router.post("/daily-plan", verifyFirebaseToken, async (req, res) => {
  try {
    const rawContext = req.body.userContext || req.body || {};
    const authUser = req.user;
    const enrichedContext = { ...rawContext, uid: authUser?.uid || rawContext.uid };

    const result = await generateDailyPlan(enrichedContext);
    return res.json(result);
  } catch (err) {
    console.error("Express /api/ai/daily-plan error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to generate daily plan."
    });
  }
});

export default router;
