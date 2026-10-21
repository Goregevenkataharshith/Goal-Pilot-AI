import dotenv from "dotenv";
dotenv.config({ path: "server/.env" });
import { answerGoalQuestionStream } from "./server/services/geminiService.js";

const testQuestions = [
  "What is the syllabus?",
  "What are the ways of joining?",
  "What should I study today?",
  "Which exam is relevant to my goal?",
  "Explain the eligibility.",
  "What should I do if I have no skills?"
];

const mockUserContext = {
  fullName: "Venkata Harshith Gorege",
  primaryGoal: "Become an Officer in Indian Navy",
  education: { degree: "B.Tech CSE", year: "3rd Year" },
  skills: ["Python", "SQL"],
  currentPhase: "Phase 1: Foundation & Basics"
};

async function runBenchmark() {
  console.log("==================================================");
  console.log("GOALPILOT AI ASSISTANT - 6 QUESTION BENCHMARK TEST");
  console.log("Model configured:", process.env.GEMINI_MODEL || "gemini-flash-lite-latest");
  console.log("==================================================\n");

  const results = [];

  for (let i = 0; i < testQuestions.length; i++) {
    const q = testQuestions[i];
    console.log(`\n--------------------------------------------------`);
    console.log(`[TEST ${i + 1}/6]: "${q}"`);
    console.log(`--------------------------------------------------`);

    const t0 = Date.now();
    let ttft = null;
    let chunkCount = 0;
    let fullText = "";

    try {
      const res = await answerGoalQuestionStream({
        userPrompt: q,
        conversationHistory: [],
        userContext: mockUserContext,
        onChunk: (chunk) => {
          if (!ttft) {
            ttft = Date.now() - t0;
            console.log(`[AI] first token received in: ${ttft} ms`);
          }
          chunkCount++;
          fullText += chunk;
        }
      });

      const totalTime = Date.now() - t0;
      console.log(`[AI] response completed in: ${totalTime} ms`);
      console.log(`[AI] total chunks streamed: ${chunkCount}`);
      console.log(`[AI] response snippet: ${fullText.replace(/\n+/g, " ").slice(0, 140)}...`);

      // Verifications
      const askedName = /what.*(call you|your name|who are you)/i.test(fullText);
      const isConcise = fullText.length < 2500;

      results.push({
        question: q,
        ttft,
        totalTime,
        chunkCount,
        noRepeatedNameQuestion: !askedName,
        isConcise,
        streamingVerified: chunkCount > 1
      });
    } catch (err) {
      console.error(`[TEST ${i + 1} ERROR]:`, err.message);
      results.push({
        question: q,
        error: err.message
      });
    }

    // Brief pause between questions to respect rate limits
    await new Promise((r) => setTimeout(r, 1200));
  }

  console.log("\n==================================================");
  console.log("BENCHMARK SUMMARY RESULTS");
  console.log("==================================================");
  console.table(results);
}

runBenchmark();
