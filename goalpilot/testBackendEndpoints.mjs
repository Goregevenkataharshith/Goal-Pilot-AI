console.log("==================================================");
console.log("TESTING BACKEND API ENDPOINTS (PORT 5000)");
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

async function runTests() {
  // 1. Health check
  try {
    const res = await fetch("http://localhost:5000/");
    const json = await res.json();
    assert(res.status === 200 && json.status.includes("GoalPilot"), "GET / returns 200 OK with server status");
  } catch (e) {
    assert(false, `GET / error: ${e.message}`);
  }

  // 2. Chat endpoint
  try {
    const res = await fetch("http://localhost:5000/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "What are the physical standards for Indian Navy Officer?",
        userContext: {
          primaryGoal: "Indian Navy Officer",
          secondaryGoals: ["Improve Communication", "Improve Running"],
          education: "B.Tech Computer Science",
          skills: ["Aptitude"]
        }
      })
    });
    const json = await res.json();
    assert(res.status === 200 && json.reply, "POST /api/ai/chat returns personalized reply");
  } catch (e) {
    assert(false, `POST /api/ai/chat error: ${e.message}`);
  }

  // 3. Multi-Goal Roadmap endpoint
  try {
    const res = await fetch("http://localhost:5000/api/ai/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Indian Navy Officer",
          secondaryGoals: ["Improve Communication", "Improve Running"],
          education: "B.Tech",
          skills: ["Aptitude", "English"]
        }
      })
    });
    const json = await res.json();
    assert(res.status === 200 && (json.data?.phases || json.data?.allRoadmaps), "POST /api/ai/roadmap generates valid roadmap");
    if (json.data?.allRoadmaps) {
      assert(json.data.allRoadmaps.length > 0, "Roadmap contains allRoadmaps array");
    }
  } catch (e) {
    assert(false, `POST /api/ai/roadmap error: ${e.message}`);
  }

  // 4. Daily Plan endpoint
  try {
    const res = await fetch("http://localhost:5000/api/ai/daily-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Indian Navy Officer",
          secondaryGoals: ["Improve Communication"],
          skills: ["Aptitude"]
        }
      })
    });
    const json = await res.json();
    assert(res.status === 200 && (json.data?.focusSummary || json.focusSummary || json.data?.schedule || json.tasks), "POST /api/ai/daily-plan returns daily focus & plan");
  } catch (e) {
    assert(false, `POST /api/ai/daily-plan error: ${e.message}`);
  }

  // 5. Books endpoint
  try {
    const res = await fetch("http://localhost:5000/api/ai/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userContext: {
          primaryGoal: "Indian Navy Officer"
        }
      })
    });
    const json = await res.json();
    const books = json.books || json.data || [];
    assert(res.status === 200 && Array.isArray(books) && books.length > 0, `POST /api/ai/books returns authentic reference books (found ${books.length})`);
  } catch (e) {
    assert(false, `POST /api/ai/books error: ${e.message}`);
  }

  console.log("\n==================================================");
  console.log(`BACKEND TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");
}

runTests();
