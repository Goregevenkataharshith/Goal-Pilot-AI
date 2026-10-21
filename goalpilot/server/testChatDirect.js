import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { generateGoalChatResponse } from "./services/geminiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function run() {
  console.log("Testing generateGoalChatResponse directly...");
  const t0 = Date.now();
  try {
    const res = await generateGoalChatResponse({
      userPrompt: "Can you tell me the syllabus and ways of joining?",
      conversationHistory: [],
      userContext: {
        primaryGoal: "Officer in Indian Air Force",
        education: { degree: "B.Tech CSE", institution: "NIT", year: "3rd Year" },
        skills: []
      }
    });
    console.log("Completed in", (Date.now() - t0) / 1000, "s");
    console.log("Success! Result preview:\n", res.reply.slice(0, 300));
  } catch (e) {
    console.error("Error after", (Date.now() - t0) / 1000, "s:", e);
  }
}

run();
