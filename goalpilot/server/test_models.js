import dotenv from 'dotenv';
dotenv.config({ path: 'server/.env' });
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

const modelsToTest = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite'
];

const testPrompt = `Goal: Become an Officer in Indian Navy
Education: B.Tech CSE, 3rd Year
Skills: Python, SQL
Question: What is the syllabus?
Answer concisely in 3 bullets.`;

async function testModel(modelName) {
  const t0 = Date.now();
  let ttft = null;
  let fullText = '';
  try {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents: [{ parts: [{ text: testPrompt }] }],
      config: {
        maxOutputTokens: 300,
        temperature: 0.3
      }
    });

    for await (const chunk of stream) {
      if (!ttft) {
        ttft = Date.now() - t0;
      }
      fullText += chunk.text || '';
    }
    const totalTime = Date.now() - t0;
    console.log(`[MODEL SUCCESS] ${modelName} -> TTFT: ${ttft} ms | Total: ${totalTime} ms | Chars: ${fullText.length}`);
    return { model: modelName, ttft, totalTime, ok: true };
  } catch (err) {
    const totalTime = Date.now() - t0;
    console.log(`[MODEL ERROR] ${modelName} -> Error after ${totalTime} ms: ${err.message?.slice(0, 100)}`);
    return { model: modelName, error: err.message, totalTime, ok: false };
  }
}

async function run() {
  console.log('Testing models for TTFT and total response time...');
  for (const m of modelsToTest) {
    await testModel(m);
    // short pause between tests
    await new Promise(r => setTimeout(r, 1000));
  }
}

run();
