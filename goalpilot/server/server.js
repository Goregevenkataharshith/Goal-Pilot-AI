import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import dbRoutes from "./routes/dbRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/ai", aiRoutes);
app.use("/api", dbRoutes);

app.get("/", (req, res) => {
  res.json({
    status: "GoalPilot AI Backend Express Server Running",
    aiService: "Secure Gemini API Service Active (@google/genai)",
    database: "Firebase Cloud Firestore & Firebase Auth Integrated",
    mode: "Cloud API Service"
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON format in request body" });
  }
  console.error("Unhandled Server Error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 GoalPilot AI Backend Express Server running on http://localhost:${PORT}`);
  console.log(`🤖 Gemini AI Service: Secure Server-Side Integration Active`);
  console.log(`🔥 Database & Authentication: Firebase Cloud Firestore & Auth Active`);
});
