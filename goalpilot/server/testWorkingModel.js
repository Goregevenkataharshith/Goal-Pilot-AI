import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function testModel(mName) {
  const key = process.env.GEMINI_API_KEY;
  console.log(`\nTesting ${mName}...`);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/${mName}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello! Reply with 1 short sentence." }] }]
      }),
      signal: AbortSignal.timeout(10000)
    });
    console.log("Status:", res.status);
    const data = await res.json();
    if (res.ok) {
      console.log("✅ Response:", data.candidates?.[0]?.content?.parts?.[0]?.text?.trim());
      return true;
    } else {
      console.log("❌ Error:", data.error?.message);
      return false;
    }
  } catch (e) {
    console.log("❌ Exception:", e.message);
    return false;
  }
}

async function run() {
  await testModel("models/gemini-3.6-flash");
  await testModel("models/gemini-flash-latest");
}

run();
