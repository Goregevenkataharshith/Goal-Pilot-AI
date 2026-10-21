import { 
  generateUnifiedRoadmap, 
  buildSingleGoalRoadmap, 
  calculateRoadmapStats, 
  toGoalId 
} from "./src/utils/roadmapGenerator.js";
import { 
  getStoredProfile, 
  saveStoredProfile, 
  getStoredRoadmap, 
  saveStoredRoadmap, 
  getStoredDailyPlan, 
  saveStoredDailyPlan 
} from "./src/utils/storage.js";

console.log("==================================================");
console.log("GOALPILOT AI - COMPREHENSIVE AUTOMATED TEST SUITE");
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

// TEST 1: MULTIPLE GOAL ROADMAP GENERATION (Requirement 5)
console.log("--- TEST 1: Multi-Goal Roadmaps (Requirement 5) ---");
const primaryGoal = "Indian Navy Officer";
const secondaryGoals = ["Improve Communication", "Improve Running"];

const multiGoalResult = generateUnifiedRoadmap(primaryGoal, secondaryGoals, {}, []);

assert(multiGoalResult.primaryGoal === primaryGoal, "Primary goal matches input");
assert(Array.isArray(multiGoalResult.allRoadmaps), "allRoadmaps array is generated");
assert(multiGoalResult.allRoadmaps.length === 3, "Exactly 3 distinct roadmaps generated (1 Primary + 2 Secondary)");

const rm1 = multiGoalResult.allRoadmaps[0];
const rm2 = multiGoalResult.allRoadmaps[1];
const rm3 = multiGoalResult.allRoadmaps[2];

assert(rm1.label === "Roadmap 1" && rm1.goalTitle === "Indian Navy Officer" && rm1.priority === "primary", "Roadmap 1 is Indian Navy Officer (Primary)");
assert(rm2.label === "Roadmap 2" && rm2.goalTitle === "Improve Communication" && rm2.priority === "secondary", "Roadmap 2 is Improve Communication (Secondary)");
assert(rm3.label === "Roadmap 3" && rm3.goalTitle === "Improve Running" && rm3.priority === "secondary", "Roadmap 3 is Improve Running (Secondary)");

assert(rm1.phases.length === 4, "Roadmap 1 has 4 structured phases");
assert(rm2.phases.length === 4, "Roadmap 2 has 4 structured phases");
assert(rm3.phases.length === 4, "Roadmap 3 has 4 structured phases");

// TEST 2: MILESTONE COMPLETION & PROGRESS TRACKING (Requirement 8)
console.log("\n--- TEST 2: Progress Tracking & Calculation (Requirement 8) ---");
const firstMilestoneId = rm1.phases[0].milestones[0].id;
const secondMilestoneId = rm2.phases[0].milestones[0].id;

const completedSet = [firstMilestoneId, secondMilestoneId];
const updatedRoadmap = generateUnifiedRoadmap(primaryGoal, secondaryGoals, {}, completedSet);

assert(updatedRoadmap.completedTasks === 2, "Completed tasks count equals 2");
assert(updatedRoadmap.totalTasks > 0, "Total tasks is greater than 0");
const expectedOverallPct = Math.round((2 / updatedRoadmap.totalTasks) * 100);
assert(updatedRoadmap.overallProgress === expectedOverallPct, `Overall progress calculated correctly (${updatedRoadmap.overallProgress}%)`);

const updatedRm1 = updatedRoadmap.allRoadmaps[0];
assert(updatedRm1.completedTasks === 1, "Roadmap 1 reflects 1 completed task");
const expectedRm1Pct = Math.round((1 / updatedRm1.totalTasks) * 100);
assert(updatedRm1.overallProgress === expectedRm1Pct, `Roadmap 1 progress calculated correctly (${updatedRm1.overallProgress}%)`);

// TEST 3: SINGLE GOAL SPECIALIZED DOMAINS (Requirement 6)
console.log("\n--- TEST 3: Domain Specialization (Defense, Tech, General) ---");
const defenseRoadmap = buildSingleGoalRoadmap("Indian Navy Officer", "primary", []);
const techRoadmap = buildSingleGoalRoadmap("Full Stack Developer", "primary", []);
const genericRoadmap = buildSingleGoalRoadmap("Financial Analyst", "primary", []);

assert(defenseRoadmap.phases.some(p => p.milestones.some(m => m.title.toLowerCase().includes("defence") || m.title.toLowerCase().includes("ssb") || m.title.toLowerCase().includes("exam"))), "Defense roadmap contains SSB/Defence modules");
assert(techRoadmap.phases.some(p => p.milestones.some(m => m.title.toLowerCase().includes("programming") || m.title.toLowerCase().includes("git") || m.title.toLowerCase().includes("architecture"))), "Tech roadmap contains Programming/Git modules");
assert(genericRoadmap.phases.length === 4, "Generic career goal fallback generates 4 valid phases");

// TEST 4: LOCALSTORAGE CACHING & ISOLATION (Requirement 2 & 14)
console.log("\n--- TEST 4: Storage Isolation & Caching (Requirements 2 & 14) ---");
// Simulate window.localStorage in node environment
globalThis.window = {
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] ?? null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; },
    clear() { this._data = {}; }
  }
};

const testUid = "user_navy_123";
const profilePayload = {
  uid: testUid,
  email: "pilot@navy.mil",
  fullName: "Cadet Sharma",
  goals: {
    primary: "Indian Navy Officer",
    secondary: ["Improve Communication", "Improve Running"]
  },
  skills: ["Navigation", "Physics", "Aptitude"],
  overallProgress: 15,
  completedMilestones: [firstMilestoneId]
};

saveStoredProfile(profilePayload);
const retrievedProfile = getStoredProfile(testUid);

assert(retrievedProfile !== null, "Profile successfully saved and retrieved");
assert(retrievedProfile.uid === testUid, "Retrieved profile UID matches");
assert(retrievedProfile.goals.primary === "Indian Navy Officer", "Primary goal retained");
assert(retrievedProfile.skills.length === 3, "All 3 skills retained");
assert(retrievedProfile.overallProgress === 15, "Progress % retained");
assert(retrievedProfile.completedMilestones.includes(firstMilestoneId), "Completed milestone retained");

// Verify cross-user isolation
const otherUserProfile = getStoredProfile("different_user_456");
assert(otherUserProfile === null, "Cross-user data is isolated (different UID returns null)");

console.log("\n==================================================");
console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log("==================================================");

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
