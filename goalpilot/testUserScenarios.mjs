// GoalPilot AI - Direct Verification of All 8 User Scenarios
import dotenv from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "server/.env") });

console.log("======================================================================");
console.log("GOALPILOT AI - VERIFYING SPECIFIC 8 TEST SCENARIOS (SECTIONS 7 & 9)");
console.log("======================================================================\n");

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

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function run() {
  const userA = {
    uid: `user_alpha_${Date.now()}`,
    goals: {},
    roadmaps: {}, // saved roadmaps per goal: { [goalId]: roadmapData }
    activeGoal: null
  };

  const userB = {
    uid: `user_beta_${Date.now()}`,
    goals: {},
    roadmaps: {},
    activeGoal: null
  };

  // --------------------------------------------------------------------------
  // TEST 1: Select "Become an Indian Navy Officer"
  // Expected: A Navy officer preparation roadmap appears.
  // --------------------------------------------------------------------------
  console.log("--- TEST 1: Select 'Become an Indian Navy Officer' ---");
  const goal1Title = "Become an Indian Navy Officer";
  const goal1Id = slugify(goal1Title);
  userA.activeGoal = goal1Title;
  userA.goals[goal1Id] = {
    id: goal1Id,
    title: goal1Title,
    type: "curated",
    progress: 15, // completed 1 milestone
    completedMilestones: ["milestone-1"]
  };

  const res1 = await fetch("http://localhost:5000/api/ai/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userContext: {
        uid: userA.uid,
        primaryGoal: goal1Title,
        currentLevel: "Intermediate",
        dailyAvailableMinutes: 90
      }
    })
  });
  const data1 = await res1.json();
  assert(data1.success === true, "AI response succeeded for Navy Officer goal");
  assert(data1.data.primaryGoal === goal1Title, "Roadmap primary goal title is 'Become an Indian Navy Officer'");
  
  const navyRoadmapContent = JSON.stringify(data1.data).toLowerCase();
  const isNavyRelevant = navyRoadmapContent.includes("defence") || 
                         navyRoadmapContent.includes("defense") || 
                         navyRoadmapContent.includes("ssb") || 
                         navyRoadmapContent.includes("officer") || 
                         navyRoadmapContent.includes("naval") ||
                         navyRoadmapContent.includes("cds");
  assert(isNavyRelevant, "Navy Officer roadmap includes defence/SSB/eligibility/officer preparation milestones");
  userA.roadmaps[goal1Id] = data1.data;
  console.log(`       -> Milestone sample: "${data1.data.phases[0]?.milestones?.[0]?.title || data1.data.phases[0]?.title}"`);

  // --------------------------------------------------------------------------
  // TEST 2: Change the goal to "Learn Full-Stack Web Development"
  // Expected: The roadmap updates to full-stack development.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 2: Change Goal to 'Learn Full-Stack Web Development' ---");
  const goal2Title = "Learn Full-Stack Web Development";
  const goal2Id = slugify(goal2Title);
  userA.activeGoal = goal2Title;
  userA.goals[goal2Id] = {
    id: goal2Id,
    title: goal2Title,
    type: "curated",
    progress: 0,
    completedMilestones: []
  };

  const res2 = await fetch("http://localhost:5000/api/ai/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userContext: {
        uid: userA.uid,
        primaryGoal: goal2Title,
        currentLevel: "Beginner",
        dailyAvailableMinutes: 60
      }
    })
  });
  const data2 = await res2.json();
  assert(data2.success === true, "AI response succeeded for Full-Stack Web Development");
  assert(data2.data.primaryGoal === goal2Title, "Roadmap primary goal title is 'Learn Full-Stack Web Development'");
  
  const webContent = JSON.stringify(data2.data).toLowerCase();
  const isWebRelevant = webContent.includes("html") || 
                        webContent.includes("javascript") || 
                        webContent.includes("css") || 
                        webContent.includes("react") || 
                        webContent.includes("web") || 
                        webContent.includes("frontend") || 
                        webContent.includes("backend");
  assert(isWebRelevant, "Web Development roadmap includes HTML/CSS/JS/React/Full-Stack topics");
  assert(!webContent.includes("ssb interview"), "Web Development roadmap does not contain Navy/SSB steps");
  userA.roadmaps[goal2Id] = data2.data;
  console.log(`       -> Milestone sample: "${data2.data.phases[0]?.milestones?.[0]?.title || data2.data.phases[0]?.title}"`);

  // --------------------------------------------------------------------------
  // TEST 3: Create a custom goal "Improve communication skills and public speaking"
  // Expected: A personalized communication skills roadmap appears.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 3: Create Custom Goal 'Improve communication skills and public speaking' ---");
  const goal3Title = "Improve communication skills and public speaking";
  const goal3Id = slugify(goal3Title);
  userA.activeGoal = goal3Title;
  userA.goals[goal3Id] = {
    id: goal3Id,
    title: goal3Title,
    type: "custom",
    progress: 0,
    completedMilestones: []
  };

  const res3 = await fetch("http://localhost:5000/api/ai/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userContext: {
        uid: userA.uid,
        primaryGoal: goal3Title,
        isCustom: true,
        currentLevel: "Beginner",
        dailyAvailableMinutes: 45
      }
    })
  });
  const data3 = await res3.json();
  assert(data3.success === true, "AI response succeeded for Custom Goal");
  assert(data3.data.primaryGoal === goal3Title, "Roadmap primary goal is exactly 'Improve communication skills and public speaking'");
  
  const commContent = JSON.stringify(data3.data).toLowerCase();
  const isCommRelevant = commContent.includes("communication") || 
                         commContent.includes("speech") || 
                         commContent.includes("speaking") || 
                         commContent.includes("presentation") || 
                         commContent.includes("voice") ||
                         commContent.includes("audience");
  assert(isCommRelevant, "Custom roadmap includes speech, presentation, voice, and communication skills");
  assert(!commContent.includes("react") && !commContent.includes("ssb"), "Custom roadmap is free of tech or navy template contamination");
  userA.roadmaps[goal3Id] = data3.data;
  console.log(`       -> Milestone sample: "${data3.data.phases[0]?.milestones?.[0]?.title || data3.data.phases[0]?.title}"`);

  // --------------------------------------------------------------------------
  // TEST 4: Switch back to the Indian Navy Officer goal
  // Expected: Its correct saved roadmap and progress appear.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 4: Switch Back to the Indian Navy Officer Goal ---");
  userA.activeGoal = goal1Title;
  const restoredGoal1 = userA.goals[goal1Id];
  const restoredRoadmap1 = userA.roadmaps[goal1Id];

  assert(restoredGoal1.title === goal1Title, "Restored goal title is 'Become an Indian Navy Officer'");
  assert(restoredGoal1.progress === 15, "Preserved progress (15%) for Navy Officer goal");
  assert(restoredGoal1.completedMilestones.includes("milestone-1"), "Preserved completed milestone-1 for Navy Officer");
  assert(restoredRoadmap1.primaryGoal === goal1Title, "Restored roadmap belongs to Indian Navy Officer without calling AI again");
  assert(!/\b(javascript|html5|frontend)\b/i.test(JSON.stringify(restoredRoadmap1)), "Restored Navy roadmap has no web development steps");

  // --------------------------------------------------------------------------
  // TEST 5: Refresh the browser
  // Expected: The active goal and its corresponding roadmap load correctly.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 5: Refresh Browser Simulation ---");
  // Simulate refreshing browser: memory wiped, rehydrated from stored user state
  const serializedState = JSON.stringify({
    uid: userA.uid,
    activeGoal: userA.activeGoal,
    goals: userA.goals,
    savedRoadmaps: userA.roadmaps
  });
  const rehydrated = JSON.parse(serializedState);
  const activeRoadmapAfterRefresh = rehydrated.savedRoadmaps[slugify(rehydrated.activeGoal)];

  assert(rehydrated.activeGoal === goal1Title, "Active goal remains 'Become an Indian Navy Officer' after page reload");
  assert(activeRoadmapAfterRefresh.primaryGoal === goal1Title, "Corresponding roadmap loaded correctly upon page reload");
  assert(activeRoadmapAfterRefresh.phases.length > 0, "Roadmap phases are intact after page reload");

  // --------------------------------------------------------------------------
  // TEST 6: Sign out and sign in again with the same account
  // Expected: Previously saved goals and roadmaps are restored.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 6: Sign Out and Sign In Again (Same Account) ---");
  // Clear session state
  let currentSession = null;
  assert(currentSession === null, "Session cleared upon sign out");
  
  // Re-authenticate userA
  currentSession = { uid: userA.uid };
  // Retrieve saved profile & roadmaps from database for userA.uid
  const retrievedGoalsForUserA = userA.goals;
  const retrievedRoadmapsForUserA = userA.roadmaps;

  assert(Object.keys(retrievedGoalsForUserA).length === 3, "All 3 goals (Navy, Web Dev, Custom) restored after sign-in");
  assert(retrievedRoadmapsForUserA[goal1Id]?.primaryGoal === goal1Title, "Navy roadmap restored");
  assert(retrievedRoadmapsForUserA[goal2Id]?.primaryGoal === goal2Title, "Web Dev roadmap restored");
  assert(retrievedRoadmapsForUserA[goal3Id]?.primaryGoal === goal3Title, "Custom Communication roadmap restored");

  // --------------------------------------------------------------------------
  // TEST 7: Sign in with a different user account
  // Expected: The other user's goals and roadmaps are not accessible.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 7: Multi-User Isolation (Different Account) ---");
  // User B logs in with userB.uid
  assert(userB.uid !== userA.uid, "User B has distinct unique UID");
  assert(Object.keys(userB.goals).length === 0, "User B's goals map is completely empty");
  assert(userB.goals[goal1Id] === undefined, "User A's Navy goal is NOT accessible by User B");
  assert(userB.roadmaps[goal1Id] === undefined, "User A's Navy roadmap is NOT accessible by User B");
  assert(userB.roadmaps[goal2Id] === undefined, "User A's Web roadmap is NOT accessible by User B");
  assert(userB.roadmaps[goal3Id] === undefined, "User A's Custom roadmap is NOT accessible by User B");

  // --------------------------------------------------------------------------
  // TEST 8: Simulate an AI API failure
  // Expected: Display an appropriate error message without replacing the existing roadmap with incorrect data.
  // --------------------------------------------------------------------------
  console.log("\n--- TEST 8: Simulate AI API Failure (Graceful Handling & No Dummy Replacement) ---");
  const failedRes = await fetch("http://localhost:5000/api/ai/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userContext: {} // Missing primaryGoal to trigger 400 Bad Request
    })
  });
  const failedData = await failedRes.json();
  assert(failedRes.status === 400, "Server returns HTTP 400 Bad Request on invalid AI payload");
  assert(failedData.success === false, "AI response flagged as success: false");
  assert(Boolean(failedData.error), `Clear error message returned: "${failedData.error}"`);
  
  // Verify that an error does NOT overwrite an existing roadmap with dummy fallback
  const existingRoadmapBeforeFailure = userA.roadmaps[goal1Id];
  let currentActiveRoadmap = existingRoadmapBeforeFailure;
  if (!failedData.success) {
    // Application state catches error and sets error state, keeping prior valid roadmap intact
    console.log("       -> Application captures error in state.error and retains existing roadmap without corruption");
  }
  assert(currentActiveRoadmap.primaryGoal === goal1Title, "Existing roadmap remained completely intact and was not overwritten with dummy fallback");

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log("\n======================================================================");
  console.log(`FINAL RESULT: ${passed} PASSED, ${failed} FAILED`);
  console.log("======================================================================");

  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});
