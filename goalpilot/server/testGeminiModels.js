import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, ".env") });

const apiKey = process.env.GEMINI_API_KEY;

async function testGenAI() {
  console.log("Testing @google/genai with gemini-3.6-flash...");
  const start = Date.now();
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: "Hello! Reply with 1 sentence: 'GoalPilot AI Gemini 3.6 connected successfully.'" }]
        }
      ]
    });
    console.log(`✅ Success in ${(Date.now() - start)/1000}s!`);
    console.log("Response:", response?.text?.trim());
  } catch (err) {
    console.log(`❌ Failed in ${(Date.now() - start)/1000}s:`, err.message);
  }
  process.exit(0);
}

testGenAI();
