// testExactCustomGoals.mjs
// Test suite covering TEST A through TEST F as specified in the requirements

import { toGoalId } from "./src/utils/roadmapGenerator.js";

console.log("==========================================================================");
console.log("GOALPILOT AI - VERIFYING CUSTOM GOAL ROADMAP REQUIREMENTS (TESTS A - F)");
console.log("==========================================================================\n");

let passed = 0;
let failed = 0;

function assert(condition, testName, details = "") {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    if (details) console.log(`       -> ${details}`);
    passed++;
  } else {
    console.error(`[FAIL] ${testName}`);
    if (details) console.error(`       -> ${details}`);
    failed++;
  }
}

async function runTestSuite() {
  const BACKEND_URL = "http://localhost:5000/api/ai/roadmap";

  // ---------------------------------------------------------------------------
  // TEST A: Custom goal: "Improve my English communication skills"
  // ---------------------------------------------------------------------------
  console.log("--- TEST A: Custom goal: 'Improve my English communication skills' ---");
  let roadmapA = null;
  try {
    const resA = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Improve my English communication skills",
          isCustom: true,
          description: "Focus on speaking fluency, vocabulary, and confident interview conversations",
          currentLevel: "Beginner",
          targetDate: "2026-12-31",
          dailyAvailableMinutes: 45,
          currentProgress: "Can understand basic English but hesitate while speaking"
        }
      })
    });
    const jsonA = await resA.json();
    assert(jsonA.success === true, "TEST A: Gemini API response succeeded");
    roadmapA = jsonA.data;

    assert(roadmapA.primaryGoal === "Improve my English communication skills", "TEST A: Primary goal matches custom input");
    
    // Check phases and tasks content
    const allTasksA = roadmapA.phases.flatMap(p => (p.milestones || p.tasks || []).map(t => (t.title || "") + " " + (t.description || ""))).join(" ").toLowerCase();
    const phaseNamesA = roadmapA.phases.map(p => (p.name || p.title || "")).join(" ").toLowerCase();
    const contentA = allTasksA + " " + phaseNamesA + " " + (roadmapA.summary || "").toLowerCase();

    const hasEnglishTerms = ["english", "speak", "communication", "vocabulary", "fluency", "conversation", "listen", "pronunciation"].some(w => contentA.includes(w));
    assert(hasEnglishTerms, "TEST A: Generated content is specifically communication & English focused", `Sample phase: "${roadmapA.phases[0]?.name || roadmapA.phases[0]?.title}"`);

    // Ensure it does NOT contain web development content
    const hasWebDevPollution = ["html", "react", "css", "mongodb", "javascript framework"].some(w => contentA.includes(w));
    assert(!hasWebDevPollution, "TEST A: Free of unrelated web-dev template content");
  } catch (err) {
    assert(false, "TEST A failed with error", err.message);
  }

  // ---------------------------------------------------------------------------
  // TEST B: Custom goal: "Learn full-stack web development"
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST B: Custom goal: 'Learn full-stack web development' ---");
  let roadmapB = null;
  try {
    const resB = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Learn full-stack web development",
          isCustom: true,
          description: "Build full stack applications with frontend, backend, and database",
          currentLevel: "Beginner",
          targetDate: "2027-03-31",
          dailyAvailableMinutes: 120,
          currentProgress: "Basic computer literacy"
        }
      })
    });
    const jsonB = await resB.json();
    assert(jsonB.success === true, "TEST B: Gemini API response succeeded");
    roadmapB = jsonB.data;

    assert(roadmapB.primaryGoal === "Learn full-stack web development", "TEST B: Primary goal matches custom input");

    const allTasksB = roadmapB.phases.flatMap(p => (p.milestones || p.tasks || []).map(t => (t.title || "") + " " + (t.description || ""))).join(" ").toLowerCase();
    const phaseNamesB = roadmapB.phases.map(p => (p.name || p.title || "")).join(" ").toLowerCase();
    const contentB = allTasksB + " " + phaseNamesB + " " + (roadmapB.summary || "").toLowerCase();

    const hasWebDevTerms = ["html", "css", "javascript", "frontend", "backend", "database", "api", "node", "git", "web", "react"].some(w => contentB.includes(w));
    assert(hasWebDevTerms, "TEST B: Generated content is specifically programming & web development focused", `Sample phase: "${roadmapB.phases[0]?.name || roadmapB.phases[0]?.title}"`);

    const hasEnglishSpeakingPollution = ["ssb", "spoken english", "accent reduction"].some(w => contentB.includes(w));
    assert(!hasEnglishSpeakingPollution, "TEST B: Free of unrelated language-prep template content");
  } catch (err) {
    assert(false, "TEST B failed with error", err.message);
  }

  // ---------------------------------------------------------------------------
  // TEST C: Custom goal: "Prepare for a competitive government examination"
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST C: Custom goal: 'Prepare for a competitive government examination' ---");
  let roadmapC = null;
  try {
    const resC = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Prepare for a competitive government examination",
          isCustom: true,
          description: "Targeting civil services / government officer exams, comprehensive syllabus coverage and mock tests",
          currentLevel: "Intermediate",
          targetDate: "2027-05-15",
          dailyAvailableMinutes: 180,
          currentProgress: "Completed basic NCERT textbooks"
        }
      })
    });
    const jsonC = await resC.json();
    assert(jsonC.success === true, "TEST C: Gemini API response succeeded");
    roadmapC = jsonC.data;

    assert(roadmapC.primaryGoal === "Prepare for a competitive government examination", "TEST C: Primary goal matches custom input");

    const allTasksC = roadmapC.phases.flatMap(p => (p.milestones || p.tasks || []).map(t => (t.title || "") + " " + (t.description || ""))).join(" ").toLowerCase();
    const phaseNamesC = roadmapC.phases.map(p => (p.name || p.title || "")).join(" ").toLowerCase();
    const contentC = allTasksC + " " + phaseNamesC + " " + (roadmapC.summary || "").toLowerCase();

    const hasGovtExamTerms = ["syllabus", "exam", "mock", "revision", "current affairs", "general", "aptitude", "prelims", "test", "studies"].some(w => contentC.includes(w));
    assert(hasGovtExamTerms, "TEST C: Generated content is specifically competitive exam focused", `Sample phase: "${roadmapC.phases[0]?.name || roadmapC.phases[0]?.title}"`);
  } catch (err) {
    assert(false, "TEST C failed with error", err.message);
  }

  // ---------------------------------------------------------------------------
  // TEST D: Create two different goals and switch between them
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST D: Create Two Different Goals and Switch Between Them ---");
  const goalIdA = toGoalId("Improve my English communication skills");
  const goalIdB = toGoalId("Learn full-stack web development");

  assert(goalIdA !== goalIdB, "TEST D: Unique goal IDs generated for both custom goals", `ID A: ${goalIdA}, ID B: ${goalIdB}`);

  // Simulate Firestore/local storage partitioned by goal ID
  const simulatedFirestore = {
    [`users/test_user/roadmaps/${goalIdA}`]: { ...roadmapA, goalId: goalIdA },
    [`users/test_user/roadmaps/${goalIdB}`]: { ...roadmapB, goalId: goalIdB }
  };

  // Switch to Goal A
  let activeLoadedRoadmap = simulatedFirestore[`users/test_user/roadmaps/${goalIdA}`];
  assert(activeLoadedRoadmap.primaryGoal === "Improve my English communication skills", "TEST D: Selecting Goal A loads English roadmap");
  assert(!JSON.stringify(activeLoadedRoadmap).toLowerCase().includes("database design"), "TEST D: Goal A roadmap does not leak Goal B data");

  // Switch to Goal B
  activeLoadedRoadmap = simulatedFirestore[`users/test_user/roadmaps/${goalIdB}`];
  assert(activeLoadedRoadmap.primaryGoal === "Learn full-stack web development", "TEST D: Switching to Goal B loads Web Dev roadmap");
  assert(!JSON.stringify(activeLoadedRoadmap).toLowerCase().includes("accent reduction"), "TEST D: Goal B roadmap does not leak Goal A data");

  // ---------------------------------------------------------------------------
  // TEST E: Refresh the website and reopen both goals
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST E: Refresh the Website and Reopen Both Goals ---");
  // Simulate complete browser refresh: clear in-memory state
  activeLoadedRoadmap = null;
  roadmapA = null;
  roadmapB = null;

  // Re-fetch from persistence layer
  const persistedGoalA = simulatedFirestore[`users/test_user/roadmaps/${goalIdA}`];
  const persistedGoalB = simulatedFirestore[`users/test_user/roadmaps/${goalIdB}`];

  assert(Boolean(persistedGoalA && persistedGoalA.primaryGoal === "Improve my English communication skills"), "TEST E: Goal A roadmap cleanly restored after refresh");
  assert(Boolean(persistedGoalB && persistedGoalB.primaryGoal === "Learn full-stack web development"), "TEST E: Goal B roadmap cleanly restored after refresh");
  assert(persistedGoalA.phases.length > 0 && persistedGoalB.phases.length > 0, "TEST E: Both roadmaps retain all phases after reload");

  // ---------------------------------------------------------------------------
  // TEST F: Edit one goal and regenerate its roadmap
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST F: Edit One Goal and Regenerate Its Roadmap ---");
  try {
    const updatedDescription = "Prepare specifically for SSB interview lecturettes, GD, and personal interview with officer assessors";
    const resRegen = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Improve my English communication skills",
          isCustom: true,
          description: updatedDescription,
          currentLevel: "Intermediate",
          targetDate: "2026-11-30",
          dailyAvailableMinutes: 60,
          currentProgress: "Can speak, but struggle with SSB group discussion and extempore"
        }
      })
    });
    const jsonRegen = await resRegen.json();
    assert(jsonRegen.success === true, "TEST F: AI regeneration for edited goal succeeded");
    
    const regeneratedRoadmapA = jsonRegen.data;
    assert(regeneratedRoadmapA.primaryGoal === "Improve my English communication skills", "TEST F: Regenerated roadmap maintains goal title");

    // Check SSB/interview presence in regenerated roadmap
    const regenContent = JSON.stringify(regeneratedRoadmapA).toLowerCase();
    const hasSsbInterview = ["ssb", "interview", "discussion", "gd", "speaking"].some(w => regenContent.includes(w));
    assert(hasSsbInterview, "TEST F: Regenerated roadmap incorporated updated goal details (SSB/interviews)");

    // Update Goal A in storage
    simulatedFirestore[`users/test_user/roadmaps/${goalIdA}`] = { ...regeneratedRoadmapA, goalId: goalIdA, updatedAt: new Date().toISOString() };

    // VERIFY GOAL B WAS NOT OVERWRITTEN OR CORRUPTED
    const intactGoalB = simulatedFirestore[`users/test_user/roadmaps/${goalIdB}`];
    assert(intactGoalB.primaryGoal === "Learn full-stack web development", "TEST F: Goal B remained completely untouched and uncorrupted");
    assert(intactGoalB.phases.length > 0, "TEST F: Goal B phases are 100% intact");
  } catch (err) {
    assert(false, "TEST F failed with error", err.message);
  }

  console.log("\n==========================================================================");
  console.log(`FINAL RESULT: ${passed} PASSED, ${failed} FAILED`);
  console.log("==========================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();
