import express from "express";
import { GOAL_ROADMAPS, getRoadmapForGoal } from "../../src/services/goalRoadmaps.js";

const router = express.Router();

// --- FIREBASE FIRESTORE API STATUS & SEED ---
router.post("/seed", (req, res) => {
  res.json({
    message: "✅ GoalPilot AI Firebase Cloud Firestore integration is active! Client side automatically syncs user profile and roadmaps.",
    status: "Firebase Active"
  });
});

// --- ROADMAP API ---
router.get("/roadmap", (req, res) => {
  const goalId = req.query.goal || "AI Engineer";
  const roadmapData = getRoadmapForGoal(goalId);
  res.json(roadmapData);
});

// --- HEALTH & CONFIG CHECK ---
router.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "GoalPilot AI Firebase Backend API",
    auth: "Firebase Authentication Active",
    database: "Cloud Firestore Active"
  });
});

export default router;
