// Test script for GoalPilot AI Backend Endpoints

async function testEndpoints() {
  const baseUrl = "http://localhost:5000/api/ai";
  console.log("=== TESTING GOALPILOT AI BACKEND ENDPOINTS ===");

  const sampleContext = {
    primaryGoal: "Officer in Indian Air Force",
    secondaryGoals: ["Improve Physical Fitness"],
    education: {
      degree: "B.Tech Computer Science",
      institution: "National Engineering College",
      year: "3rd Year"
    },
    skills: [], // No skills yet
    interests: ["Defence", "Aviation", "Technology"],
    overallProgress: 10
  };

  // 1. Test AI Chat
  console.log("\n1. Testing POST /api/ai/chat (Question: Can you tell me the syllabus and ways of joining?)...");
  try {
    const res = await fetch(`${baseUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Can you tell me the syllabus and ways of joining?",
        history: [],
        userContext: sampleContext
      })
    });
    const data = await res.json();
    console.log("Chat Response status:", res.status);
    console.log("Success:", data.success);
    console.log("Reply sample:", data.reply?.slice(0, 180) + "...");
  } catch (err) {
    console.error("Chat test failed:", err.message);
  }

  // 2. Test Books
  console.log("\n2. Testing POST /api/ai/books...");
  try {
    const res = await fetch(`${baseUrl}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userContext: sampleContext })
    });
    const data = await res.json();
    console.log("Books status:", res.status);
    console.log("Books count:", data.books?.length);
    if (data.books?.length > 0) {
      console.log("First book:", data.books[0].title, "by", data.books[0].author);
    }
  } catch (err) {
    console.error("Books test failed:", err.message);
  }
}

testEndpoints();
