import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function findActiveModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({ apiKey });

  const testList = [
    "gemini-2.5-pro",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-pro-latest",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.8-flash"
  ];

  console.log("Testing model availability...");
  for (const m of testList) {
    const t0 = Date.now();
    try {
      const res = await Promise.race([
        ai.models.generateContent({ model: m, contents: "Hi, reply 1 word." }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout 4s")), 4000))
      ]);
      console.log(`✅ [${m}] responded in ${(Date.now() - t0)/1000}s:`, res.text.trim());
    } catch (e) {
      const msg = e.message.slice(0, 100);
      console.log(`❌ [${m}] failed in ${(Date.now() - t0)/1000}s:`, msg);
    }
  }
}

findActiveModel();
