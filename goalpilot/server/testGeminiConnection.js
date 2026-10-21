import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, ".env") });

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-3.6-flash";

console.log("----------------------------------------");
console.log("GOALPILOT AI - SERVER GEMINI 3.6 TEST");
console.log("----------------------------------------");

async function runTest() {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          role: "user",
          parts: [{ text: "Reply with exactly: Gemini connection successful." }]
        }
      ]
    });

    const reply = response?.text?.trim();
    console.log("✅ GEMINI API TEST SUCCESSFUL!");
    console.log("Response text:", reply);
  } catch (err) {
    console.error("❌ GEMINI API TEST FAILED:", err.message);
    process.exit(1);
  }
}

runTest();
