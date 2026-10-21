import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function testOne(m) {
  console.log(`Trying ${m}...`);
  const t0 = Date.now();
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const res = await Promise.race([
      ai.models.generateContent({ model: m, contents: "Say 1 word." }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout 6s")), 6000))
    ]);
    console.log(`✅ ${m} responded in ${(Date.now() - t0) / 1000}s:`, res.text.trim());
    return true;
  } catch (e) {
    console.log(`❌ ${m} failed in ${(Date.now() - t0) / 1000}s:`, e.message);
    return false;
  }
}

async function run() {
  const models = [
    "gemini-2.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-flash-latest",
    "gemini-3.6-flash"
  ];
  for (const m of models) {
    await testOne(m);
  }
}

run();
