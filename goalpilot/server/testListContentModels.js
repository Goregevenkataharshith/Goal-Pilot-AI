import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function listSupportedModels() {
  const key = process.env.GEMINI_API_KEY;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`, {
      signal: AbortSignal.timeout(8000)
    });
    const data = await res.json();
    console.log("=== MODELS SUPPORTING generateContent ===");
    for (const m of data.models || []) {
      if (m.supportedGenerationMethods?.includes("generateContent")) {
        console.log(`- ${m.name} (${m.displayName})`);
      }
    }
  } catch (e) {
    console.error("Error:", e.message);
  }
}

listSupportedModels();
