import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

async function checkKey(keyName, keyVal) {
  console.log(`\nChecking ${keyName}: ${keyVal ? keyVal.substring(0, 10) : "empty"}...`);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${keyVal}`, {
      signal: AbortSignal.timeout(6000)
    });
    console.log(`Status: ${res.status} ${res.statusText}`);
    const data = await res.json();
    if (res.ok) {
      console.log("Available models count:", data.models?.length);
      console.log("Sample models:", data.models?.slice(0, 5).map(m => m.name));
    } else {
      console.log("Error response:", JSON.stringify(data.error));
    }
  } catch (err) {
    console.log("Fetch failed:", err.message);
  }
}

async function run() {
  await checkKey("server/.env GEMINI_API_KEY", process.env.GEMINI_API_KEY);
  await checkKey("firebase.js API_KEY", "AIzaSyAXXtWEuz8_RSgsO2JqQPTCanKZNa3BBJQ");
}

run();
