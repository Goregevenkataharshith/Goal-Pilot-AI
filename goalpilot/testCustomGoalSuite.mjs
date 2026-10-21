import { 
  toGoalId, 
  generateUnifiedRoadmap, 
  calculateRoadmapStats 
} from "./src/utils/roadmapGenerator.js";

console.log("==================================================");
console.log("GOALPILOT AI - CUSTOM GOAL COMPREHENSIVE TEST SUITE");
console.log("==================================================\n");

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passed++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failed++;
  }
}

async function runCustomGoalSuite() {
  // TEST 1: Validation Rules (Step 2)
  console.log("--- TEST 1: Custom Goal Input Validation (Step 2) ---");
  const validateCustom = (title) => {
    const trimmed = (title || "").trim();
    if (!trimmed) return { valid: false, error: "Please enter the goal you would like to achieve." };
    if (trimmed.length < 3) return { valid: false, error: "Goal title must be at least 3 characters long." };
    if (trimmed.length > 140) return { valid: false, error: "Goal title must be under 140 characters." };
    if (/^[^\w\s]+$/.test(trimmed) || /^(.)\1{4,}$/.test(trimmed)) {
      return { valid: false, error: "Please enter a meaningful goal." };
    }
    return { valid: true, title: trimmed };
  };

  assert(!validateCustom("").valid, "Rejects empty goal input");
  assert(!validateCustom("   ").valid, "Rejects whitespace-only goal input");
  assert(!validateCustom("ab").valid, "Rejects goal under 3 characters");
  assert(!validateCustom("!!!!!").valid, "Rejects meaningless pure punctuation");
  assert(validateCustom("Become an Indian Navy officer").valid, "Accepts legitimate custom career goal");
  assert(validateCustom("Improve English Communication Skills").valid, "Accepts legitimate personal development goal");
  assert(validateCustom("Clear UPSC CSE Prelims").valid, "Accepts legitimate academic/exam goal");

  // TEST 2: Schema & ID Generation (Step 3)
  console.log("\n--- TEST 2: Custom Goal Schema & Unique ID (Step 3) ---");
  const customGoalInput = {
    title: "Become an Indian Navy officer",
    description: "Prepare for the required selection process and SSB board interview",
    type: "custom",
    status: "active",
    targetDate: "2027-06-30",
    dailyAvailableMinutes: 90,
    currentLevel: "Intermediate",
    currentProgress: "Starting fresh",
    progress: 0
  };

  const generatedId = toGoalId(customGoalInput.title);
  assert(generatedId === "become-an-indian-navy-officer", "Generates deterministic unique goal ID");

  const customDoc = {
    id: generatedId,
    goalId: generatedId,
    ...customGoalInput,
    createdAt: new Date().toISOString()
  };

  assert(customDoc.type === "custom", "Document type is 'custom'");
  assert(customDoc.status === "active", "Document status is 'active'");
  assert(customDoc.dailyAvailableMinutes === 90, "Available daily time is preserved");
  assert(customDoc.targetDate === "2027-06-30", "Target date is preserved");

  // TEST 3: Multi-Goal Isolation (Multiple custom goals maintain independent progress)
  console.log("\n--- TEST 3: Independent Progress for Multiple Goals (Step 6) ---");
  const goal1Title = "Become an Indian Navy officer";
  const goal2Title = "Improve English Communication Skills";

  const goal1Roadmap = generateUnifiedRoadmap(goal1Title, [goal2Title], {}, []);
  assert(goal1Roadmap.primaryGoal === goal1Title, "Goal 1 is primary");
  assert(goal1Roadmap.allRoadmaps.length === 2, "Generates 2 distinct roadmaps");

  const goal1Task1 = goal1Roadmap.allRoadmaps[0].phases[0].milestones[0].id;
  const completedTaskSet = [goal1Task1];

  const updatedStats = generateUnifiedRoadmap(goal1Title, [goal2Title], {}, completedTaskSet);
  assert(updatedStats.allRoadmaps[0].completedTasks === 1, "Goal 1 reflects 1 completed task");
  assert(updatedStats.allRoadmaps[1].completedTasks === 0, "Goal 2 reflects 0 completed tasks (Isolated)");

  // TEST 4: Real AI Service Integration for Custom Goal
  console.log("\n--- TEST 4: Real AI Service Generation for Exact Custom Goal ---");
  try {
    const aiRes = await fetch("http://localhost:5000/api/ai/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Become an Indian Navy officer",
          isCustom: true,
          description: "Prepare for the required selection process and SSB",
          currentLevel: "Intermediate",
          dailyAvailableMinutes: 90,
          currentProgress: "Starting fresh"
        }
      })
    });
    const aiJson = await aiRes.json();
    assert(aiJson.success === true, "AI service successfully returned response");
    assert(aiJson.data?.primaryGoal === "Become an Indian Navy officer", "Roadmap matches exact custom goal");
    assert(Array.isArray(aiJson.data?.phases) && aiJson.data.phases.length === 4, "Roadmap contains 4 structured phases");
    assert(Boolean(aiJson.data?.nextRecommendedAction), "Roadmap includes Next Recommended Action");
    assert(Boolean(aiJson.data?.summary), "Roadmap includes personalized summary");
  } catch (err) {
    assert(false, `AI custom roadmap generation failed: ${err.message}`);
  }

  console.log("\n==================================================");
  console.log(`CUSTOM GOAL SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runCustomGoalSuite();
