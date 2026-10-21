import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function testGenerate() {
  const key = process.env.GEMINI_API_KEY;
  console.log("Calling gemini-2.5-flash via REST API...");
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Respond in 1 sentence: 'GoalPilot AI Gemini 2.5 Flash is fully operational!'" }] }]
      }),
      signal: AbortSignal.timeout(10000)
    });
    console.log("Status:", res.status);
    const data = await res.json();
    if (res.ok) {
      console.log("✅ GEMINI RESPONSE:", data.candidates?.[0]?.content?.parts?.[0]?.text);
    } else {
      console.log("Error:", data.error);
    }
  } catch (e) {
    console.log("Fetch error:", e.message);
  }
}

testGenerate();
