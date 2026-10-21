/**
 * GoalPilot AI - Career Roadmap Generator & Progress Engine
 * Generates structured, actionable preparation roadmaps without fake or hardcoded completion progress.
 */

export function toGoalId(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "goal";
}

/**
 * Calculates dynamic roadmap progress and stage statuses according to specification:
 * - Progress Formula: Math.round((completedTasks / totalTasks) * 100)
 * - Stage Progress: Math.round((stageCompleted / stageTotal) * 100)
 * - Stage Status:
 *     NOT STARTED: 0 tasks completed
 *     IN PROGRESS: At least one task completed but not all tasks completed
 *     COMPLETED: All tasks in that stage completed
 * 
 * @param {Array} phases Array of roadmap phases/stages
 * @param {Array<string>} completedMilestoneIds Array of completed task IDs
 * @returns {object} { totalTasks, completedTasks, overallProgress, phases }
 */
export function calculateRoadmapStats(phases = [], completedMilestoneIds = []) {
  if (!Array.isArray(phases) || phases.length === 0) {
    return { totalTasks: 0, completedTasks: 0, overallProgress: 0, phases: [] };
  }

  const completedSet = new Set(
    (Array.isArray(completedMilestoneIds) ? completedMilestoneIds : []).map(id => String(id).trim())
  );

  let totalTasks = 0;
  let completedTasks = 0;

  const updatedPhases = phases.map((phase, pIdx) => {
    const rawTasks = Array.isArray(phase.milestones) 
      ? phase.milestones 
      : (Array.isArray(phase.tasks) ? phase.tasks : []);
    const stageId = phase.id || `stage_${pIdx + 1}`;

    let stageTotal = 0;
    let stageCompleted = 0;

    const normalizedTasks = rawTasks.map((t, tIdx) => {
      const taskId = t.id || `task_${stageId}_${tIdx + 1}`;
      const isCompleted = Boolean(t.completed === true || completedSet.has(taskId));
      stageTotal++;
      totalTasks++;
      if (isCompleted) {
        stageCompleted++;
        completedTasks++;
      }

      return {
        ...t,
        id: taskId,
        stageId: stageId,
        completed: isCompleted,
        completedAt: t.completedAt || (isCompleted ? new Date().toISOString() : null)
      };
    });

    const stagePct = stageTotal > 0 ? Math.round((stageCompleted / stageTotal) * 100) : 0;
    
    // Status per specification:
    // NOT STARTED: 0 tasks completed
    // IN PROGRESS: At least one task completed but not all tasks completed
    // COMPLETED: All tasks in that stage completed
    let stageStatus = "Not Started";
    if (stageTotal > 0 && stageCompleted === stageTotal) {
      stageStatus = "Completed";
    } else if (stageCompleted > 0) {
      stageStatus = "In Progress";
    }

    return {
      ...phase,
      id: stageId,
      tasks: normalizedTasks,
      milestones: normalizedTasks,
      totalTasks: stageTotal,
      completedTasks: stageCompleted,
      progress: stagePct,
      status: stageStatus
    };
  });

  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    completedTasks,
    overallProgress,
    phases: updatedPhases
  };
}

/**
 * Generates a tailored multi-goal roadmap based on the user's primary goal,
 * secondary goals, and optional SMART goal configurations.
 * 
 * @param {string} primaryGoal - User's main primary goal (e.g. "Become an Indian Navy Officer")
 * @param {Array<string>} secondaryGoals - Optional array of secondary goals
 * @param {object} smartDetailsMap - Optional map of goal title -> smart details
 * @param {Array<string>} existingCompletedIds - Stable task IDs previously completed by user
 * @returns {object} Roadmap object with title, targetRole, totalPhases, overallProgress, secondaryGoals, and phases array
 */
/**
 * Builds a comprehensive, domain-tailored 4-phase preparation roadmap
 * for an individual goal, with stable goal-scoped task IDs.
 */
export function buildSingleGoalRoadmap(goalTitle = "Career Goal", priority = "primary", completedIds = []) {
  const cleanTitle = (typeof goalTitle === "string" ? goalTitle : "Career Goal").trim() || "Career Goal";
  const lower = cleanTitle.toLowerCase();
  const goalId = toGoalId(cleanTitle);

  let phases = [];
  let dailyTasks = [];
  let weeklyTargets = [];
  let resources = [];
  let summary = `A structured preparation roadmap for ${cleanTitle}.`;

  // 1. COMMUNICATION / SPOKEN ENGLISH / SOFT SKILLS
  if (lower.includes("communication") || lower.includes("spoken english") || lower.includes("public speaking") || lower.includes("speech") || lower.includes("soft skills") || lower.includes("presentation")) {
    summary = `Master confident verbal articulation, impromptu speaking, active listening, and executive presentation for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Pronunciation, Vocal Foundations & Active Listening",
        duration: "3 Weeks",
        description: "Develop clear articulation, breath control, and core sentence construction.",
        milestones: [
          { id: `${goalId}_p1m1`, title: "Daily 15-Minute Vocal Warmups & Pronunciation Practice", estimatedHours: 10, description: "Practice phonetic exercises, tongue twisters, and tone resonance." },
          { id: `${goalId}_p1m2`, title: "Learn 100 Key Professional Idioms & Conversation Connectors", estimatedHours: 12, description: "Master transition words and active listening responses." },
          { id: `${goalId}_p1m3`, title: "Record 2-Minute Daily Audio Self-Critiques", estimatedHours: 8, description: "Listen back to detect filler words, pauses, and pacing issues." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Impromptu Speaking & Body Language Dynamics",
        duration: "4 Weeks",
        description: "Learn to think on your feet, eliminate filler words, and use open body language.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Practice 60-Second Table Topics (Impromptu Speaking)", estimatedHours: 14, description: "Speak impromptu on surprise topics using the PREP (Point, Reason, Example, Point) framework." },
          { id: `${goalId}_p2m2`, title: "Master Eye Contact, Posture & Hand Gesture Habits", estimatedHours: 10, description: "Eliminate defensive stances and fidgeting during conversations." },
          { id: `${goalId}_p2m3`, title: "Simulate 5 Everyday Difficult Conversation Scenarios", estimatedHours: 12, description: "Handle constructive disagreement, active listening, and assertiveness." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Public Presentations, Debates & Group Discussions",
        duration: "4 Weeks",
        description: "Structure persuasive slide decks, deliver group pitches, and hold audience attention.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Structure & Deliver a 5-Minute Keynote Presentation", estimatedHours: 16, description: "Use storytelling arcs, engaging hooks, and impactful vocal emphasis." },
          { id: `${goalId}_p3m2`, title: "Participate in 3 Mock Group Discussions & Moderations", estimatedHours: 15, description: "Enter conversations gracefully, summarize key points, and steer discussion." },
          { id: `${goalId}_p3m3`, title: "Handle Q&A Cross-Examination Under Pressure", estimatedHours: 12, description: "Techniques for pausing, clarifying questions, and answering concisely." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Executive Presence & Advanced Persuasion Mastery",
        duration: "3 Weeks",
        description: "Achieve authentic charisma, leadership storytelling, and verified speaking mastery.",
        milestones: [
          { id: `${goalId}_p4m1`, title: "Conduct Live 10-Minute Presentation Before Peer Group", estimatedHours: 15, description: "Receive structured rubric evaluation on clarity, persuasiveness, and presence." },
          { id: `${goalId}_p4m2`, title: "Establish Lifelong Daily Reading & Speaking Habit Routine", estimatedHours: 10, description: "Read editorial aloud for 15 minutes daily to sustain vocabulary and fluidity." }
        ]
      }
    ];
    dailyTasks = [
      { title: "20 minutes spoken english & vocal clarity practice", estimatedMinutes: 20, priority: "High" },
      { title: "Record 2-min audio reflections on today's learning", estimatedMinutes: 15, priority: "Medium" }
    ];
    weeklyTargets = [
      { title: "Deliver 2 impromptu 3-minute presentations without notes" },
      { title: "Participate in 1 group discussion or public speaking exchange" }
    ];
    resources = [
      { title: "Toastmasters International Public Speaking Guides", type: "Official Guide", url: "https://www.toastmasters.org", description: "Structured impromptu and prepared speech frameworks." },
      { title: "The Art of Public Speaking - Dale Carnegie", type: "Core Reference", url: "https://www.google.com/search?q=dale+carnegie+public+speaking", description: "Essential confidence building and speech structuring." }
    ];
  }
  // 2. RUNNING / FITNESS / HEALTH / ATHLETICS
  else if (lower.includes("running") || lower.includes("fitness") || lower.includes("gym") || lower.includes("athletics") || lower.includes("workout") || lower.includes("marathon") || lower.includes("health")) {
    summary = `Build cardiovascular endurance, optimal running biomechanics, strength conditioning, and consistent athletic stamina for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Aerobic Base, Posture & Running Mechanics",
        duration: "3 Weeks",
        description: "Establish baseline aerobic fitness, injury prevention drills, and run-walk intervals.",
        milestones: [
          { id: `${goalId}_p1m1`, title: "Baseline Running Assessment & Proper Footwear Fitting", estimatedHours: 6, description: "Evaluate gait, choose running shoes, and benchmark continuous 1km pace." },
          { id: `${goalId}_p1m2`, title: "Complete 3x Weekly Run-Walk Sessions (30 Min Continuous)", estimatedHours: 15, description: "Build connective tissue and aerobic base without overtraining." },
          { id: `${goalId}_p1m3`, title: "Daily Dynamic Warm-up & Post-Run Mobility Routine", estimatedHours: 8, description: "Hamstring, calf, hip flexor, and ankle mobility exercises to prevent shin splints." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Cadence Building, Interval Runs & 5K Readiness",
        duration: "4 Weeks",
        description: "Increase running cadence to ~170-180 SPM, introduce tempo runs, and hit 5K continuous running.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Weekly Interval Sprint & Hill Repeats Training", estimatedHours: 16, description: "8x 200m interval sprints with recovery jogs for anaerobic power." },
          { id: `${goalId}_p2m2`, title: "Core & Leg Strength Conditioning Routine (Squats, Lunges, Planks)", estimatedHours: 14, description: "2x weekly bodyweight strength sessions supporting running economy." },
          { id: `${goalId}_p2m3`, title: "Achieve Continuous 5K Run Without Walking Breaks", estimatedHours: 12, description: "Paced aerobic run maintaining smooth breathing and form." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Stamina Progression, Strength & 10K Endurance",
        duration: "4 Weeks",
        description: "Progressive long slow distance (LSD) runs and hydration/nutrition strategy.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Weekly Progressive Long Run (7K to 10K)", estimatedHours: 20, description: "Gradual weekly 10% volume increase building capillary density and mental stamina." },
          { id: `${goalId}_p3m2`, title: "Tempo Run at Target Goal Race Pace (20-30 Mins)", estimatedHours: 15, description: "Lactate threshold training to sustain higher running speeds." },
          { id: `${goalId}_p3m3`, title: "Optimize Recovery Nutrition & Sleep Tracking", estimatedHours: 8, description: "Post-run electrolyte replenishment, protein timing, and 8 hours sleep discipline." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Peak Athletic Conditioning & Race Speed Mastery",
        duration: "3 Weeks",
        description: "Tapering, timed time-trial benchmark, and establishing long-term athletic discipline.",
        milestones: [
          { id: `${goalId}_p4m1`, title: "Official Timed Benchmark Run (Target Pace Test)", estimatedHours: 10, description: "Formal personal-record test under race conditions." },
          { id: `${goalId}_p4m2`, title: "Establish Sustained Year-Round Running Schedule", estimatedHours: 8, description: "Lock in weekly 20km maintenance mileage and seasonal fitness targets." }
        ]
      }
    ];
    dailyTasks = [
      { title: "30-40 min targeted run or cross-training session", estimatedMinutes: 40, priority: "High" },
      { title: "Post-workout dynamic stretching & foam rolling", estimatedMinutes: 15, priority: "Medium" }
    ];
    weeklyTargets = [
      { title: "Complete 3 outdoor runs totaling at least 15km" },
      { title: "Complete 2 core and lower-body strength sessions" }
    ];
    resources = [
      { title: "Daniels' Running Formula by Jack Daniels", type: "Textbook", url: "https://www.google.com/search?q=daniels+running+formula", description: "Scientific training paces and aerobic interval guidelines." },
      { title: "Nike Run Club Guided Audio Runs", type: "Training App", url: "https://www.nike.com/nrc-app", description: "Pacing guidance and audio running coaching." }
    ];
  }
  // 3. DSA / CODING / DATA STRUCTURES / ALGORITHMS
  else if (lower.includes("dsa") || lower.includes("data structure") || lower.includes("algorithm") || lower.includes("leetcode") || lower.includes("competitive programming") || lower.includes("problem solving")) {
    summary = `Master algorithmic problem solving, time/space complexity, core linear/non-linear data structures, and dynamic programming for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Arrays, Strings, Hash Maps & Complexity Analysis",
        duration: "3 Weeks",
        description: "Master Big-O analysis, memory layout, two-pointer techniques, and hash map lookups.",
        milestones: [
          { id: `${goalId}_p1m1`, title: "Big-O Time & Space Complexity Deep Dive", estimatedHours: 8, description: "Analyze asymptotic complexity of loops, nested operations, and recursion." },
          { id: `${goalId}_p1m2`, title: "Solve 25 Classic Array & String Two-Pointer Problems", estimatedHours: 20, description: "Two Sum, 3Sum, Container With Most Water, Valid Palindrome, and Trapping Rainwater." },
          { id: `${goalId}_p1m3`, title: "Master Frequency Counters & Sliding Window Patterns", estimatedHours: 16, description: "Longest substring without repeating characters, minimum window substring." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Linked Lists, Stacks, Queues & Binary Search",
        duration: "4 Weeks",
        description: "Pointer manipulation, monotonic stacks, and binary search on answers.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Linked List Reversal, Fast & Slow Pointer Cycles", estimatedHours: 16, description: "Reverse linked list, detect cycle (Floyd's algorithm), merge K sorted lists." },
          { id: `${goalId}_p2m2`, title: "Monotonic Stacks & Queues Applications", estimatedHours: 15, description: "Daily Temperatures, Next Greater Element, Sliding Window Maximum." },
          { id: `${goalId}_p2m3`, title: "Binary Search Variations (Rotated Arrays, Upper/Lower Bound)", estimatedHours: 15, description: "Search in rotated sorted array, find minimum, median of two sorted arrays." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Trees, Binary Search Trees, Graphs & BFS/DFS",
        duration: "5 Weeks",
        description: "Tree traversals, binary search tree properties, graph modeling, and shortest path algorithms.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Tree Traversals (Inorder, Preorder, Postorder, Level Order)", estimatedHours: 20, description: "Lowest Common Ancestor, Validate BST, Maximum Path Sum." },
          { id: `${goalId}_p3m2`, title: "Graph Modeling: DFS, BFS & Connected Components", estimatedHours: 22, description: "Number of Islands, Clone Graph, Word Ladder, Pacific Atlantic Water Flow." },
          { id: `${goalId}_p3m3`, title: "Topological Sort & Union Find (Disjoint Set)", estimatedHours: 18, description: "Course Schedule I & II, Redundant Connection, Number of Provinces." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Dynamic Programming, Greedy & Coding Interview Mocks",
        duration: "4 Weeks",
        description: "1D/2D Dynamic Programming, state transitions, and 45-minute timed interview mocks.",
        milestones: [
          { id: `${goalId}_p4m1`, title: "Classic 1D & 2D Dynamic Programming Mastery", estimatedHours: 25, description: "Climbing Stairs, Coin Change, Longest Increasing Subsequence, 0/1 Knapsack, Edit Distance." },
          { id: `${goalId}_p4m2`, title: "Complete 15 Timed LeetCode Medium/Hard Problem Mocks", estimatedHours: 20, description: "Simulate live interview pressure under 40 minutes per question." }
        ]
      }
    ];
    dailyTasks = [
      { title: "Solve 2 LeetCode problems (1 Medium + 1 Review)", estimatedMinutes: 45, priority: "High" },
      { title: "Review edge cases and space complexity optimizations", estimatedMinutes: 20, priority: "Medium" }
    ];
    weeklyTargets = [
      { title: "Solve 10 curated data structure and algorithm problems" },
      { title: "Participate in 1 weekend timed coding contest (LeetCode / Codeforces)" }
    ];
    resources = [
      { title: "NeetCode 150 Problem Roadmap", type: "Problem Set", url: "https://neetcode.io", description: "Structured categorization of core pattern-based coding problems." },
      { title: "Introduction to Algorithms (CLRS)", type: "Standard Reference", url: "https://www.google.com/search?q=clrs+algorithms", description: "Theoretical rigour and asymptotic analysis." }
    ];
  }
  // 4. DEFENCE / NAVY / ARMY / ARMED FORCES
  else if (lower.includes("navy") || lower.includes("defence") || lower.includes("armed forces") || lower.includes("army") || lower.includes("air force") || lower.includes("ssb") || lower.includes("nda") || lower.includes("cds") || lower.includes("afcat")) {
    summary = `Comprehensive preparation covering entry criteria, written exams (CDS/NDA/AFCAT), SSB Interview Officer Like Qualities (OLQ), and medical fitness for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Eligibility, Entry Strategy & Fundamentals",
        duration: "2 Weeks",
        description: "Verify age criteria, degree branches, educational cutoffs, and physical standard regulations.",
        milestones: [
          { id: `${goalId}_p1m1`, title: `Review Entry Criteria & Academic Eligibility for ${cleanTitle}`, estimatedHours: 6, description: "Verify age criteria, degree branches, educational cutoffs, and physical standards." },
          { id: `${goalId}_p1m2`, title: "Select Entry Route (INET, CDS, NDA, AFCAT, Technical Entry)", estimatedHours: 8, description: "Map out application windows, notification dates, and entrance exam requirements." },
          { id: `${goalId}_p1m3`, title: "Gather Required Academic Documents & Certifications", estimatedHours: 4, description: "Assemble marksheets, certificates, identity proofs, and initial medical assessment sheets." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Academic Written Examination & Core Skills",
        duration: "8 Weeks",
        description: "Cover mathematics, general knowledge, defence current affairs, and mock test papers.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Mathematics & Analytical Reasoning Mastery", estimatedHours: 25, description: "Arithmetic, algebra, trigonometry, spatial reasoning, and data interpretation." },
          { id: `${goalId}_p2m2`, title: "General Knowledge & Defence Current Affairs", estimatedHours: 30, description: "Daily national news, military exercises, defence hardware, and history." },
          { id: `${goalId}_p2m3`, title: "English Comprehension & Technical Mock Tests", estimatedHours: 20, description: "Grammar rules, vocabulary, passage comprehension, and timed sectional tests." },
          { id: `${goalId}_p2m4`, title: "Solve Previous 5-Year Question Papers", estimatedHours: 20, description: "Identify recurring question themes, time management bottlenecks, and weak areas." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: SSB Interview & Officer Like Qualities (OLQ)",
        duration: "6 Weeks",
        description: "Screening tests (PPDT/OIR), psychological battery (TAT/WAT/SRT), GTO tasks, and Personal Interview.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Screening Test Prep (PPDT & OIR Tests)", estimatedHours: 15, description: "Practice Picture Perception & Discussion Test story construction and OIR sets." },
          { id: `${goalId}_p3m2`, title: "Psychological Testing Battery (TAT, WAT, SRT, SDT)", estimatedHours: 20, description: "Thematic Apperception, Word Association, Situation Reaction, and Self-Description." },
          { id: `${goalId}_p3m3`, title: "GTO Tasks & Command Task Simulation", estimatedHours: 18, description: "Group Planning Exercise, Progressive Group Task, Snake Race, and Command Task." },
          { id: `${goalId}_p3m4`, title: "Personal Interview & Board Conference Practice", estimatedHours: 15, description: "Comprehensive Personal Information Questionnaire (PIQ) review." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Physical Fitness, Medical Readiness & Commissioning",
        duration: "Ongoing",
        description: "Running endurance, push-ups, chin-ups, vision standards, and medical compliance.",
        milestones: [
          { id: `${goalId}_p4m1`, title: "Daily Physical Conditioning (Running 1.6km, Push-ups, Endurance)", estimatedHours: 40, description: "Structured cardiovascular endurance, chin-ups, sit-ups, and core body strength regimen." },
          { id: `${goalId}_p4m2`, title: "Comprehensive Medical Readiness Pre-Check", estimatedHours: 10, description: "Vision standards, dental points, ENT evaluation, and body mass index compliance." }
        ]
      }
    ];
    dailyTasks = [
      { title: "Physical conditioning: 2.4km run + push-ups and core strength", estimatedMinutes: 45, priority: "High" },
      { title: "Editorial current affairs reading & defence news updates", estimatedMinutes: 30, priority: "High" }
    ];
    weeklyTargets = [
      { title: "Write and narrate 5 PPDT stories under 4-minute time constraints" },
      { title: "Solve 1 complete past-year entrance examination paper" }
    ];
    resources = [
      { title: "Official Indian Armed Forces Recruitment Portal", type: "Official Portal", url: "https://joinindiannavy.gov.in", description: "Official entry schemes, notifications, and eligibility circulars." },
      { title: "SSB Interview: The Complete Guide by Dr. N.K. Natarajan", type: "Core Textbook", url: "https://www.google.com/search?q=ssb+interview+natarajan", description: "In-depth breakdown of OLQ criteria and testing psychology." }
    ];
  }
  // 5. UPSC / GOVT / CIVIL SERVICES
  else if (lower.includes("upsc") || lower.includes("civil service") || lower.includes("ias") || lower.includes("ips") || lower.includes("ssc") || lower.includes("government") || lower.includes("banking") || lower.includes("bank")) {
    summary = `Systematic syllabus mastery, NCERT foundations, standard references, CSAT, and answer-writing practice for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Exam Pattern & Syllabus Foundation",
        duration: "6 Weeks",
        description: "Deconstruct notification guidelines, marking schemes, negative markings, and cutoff trends.",
        milestones: [
          { id: `${goalId}_p1m1`, title: `Analyze Complete Exam Pattern & Syllabus for ${cleanTitle}`, estimatedHours: 10, description: "Deconstruct notification guidelines, marking schemes, negative markings, and cutoff trends." },
          { id: `${goalId}_p1m2`, title: "NCERT Class 6-12 History, Geography, Polity Basics", estimatedHours: 40, description: "Build fundamental conceptual clarity across social sciences and fundamental concepts." },
          { id: `${goalId}_p1m3`, title: "Daily Newspaper Editorial Analysis & Current Affairs Notes", estimatedHours: 25, description: "Create structured digital notes categorized by syllabus topics and governance themes." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Standard Reference Books & CSAT / Aptitude",
        duration: "10 Weeks",
        description: "Indian Polity, Modern History, Economy, Environment, and CSAT logical reasoning.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Indian Polity & Modern History Reference Books", estimatedHours: 50, description: "Comprehensive study of standard reference works with chapter-wise self tests." },
          { id: `${goalId}_p2m2`, title: "Indian Economy & Environmental Science Modules", estimatedHours: 45, description: "Economic survey, union budget highlights, ecology, and climate conventions." },
          { id: `${goalId}_p2m3`, title: "Quantitative Aptitude, Logical Reasoning & CSAT Practice", estimatedHours: 30, description: "Achieve speed, accuracy, and minimum qualifying threshold confidence." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Answer Writing & Specialty Subject Coverage",
        duration: "12 Weeks",
        description: "Optional / special subject deep coverage and daily answer writing.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Optional / Special Subject Deep Coverage", estimatedHours: 80, description: "Complete advanced syllabus modules for chosen optional subject or specialization." },
          { id: `${goalId}_p3m2`, title: "Daily Answer Writing & Descriptive Test Practice", estimatedHours: 40, description: "Introduction, body arguments, diagrams, and balanced policy conclusion structuring." },
          { id: `${goalId}_p3m3`, title: "Ethics, Integrity & Case Studies Preparation", estimatedHours: 30, description: "Applied moral philosophy, administrative decision-making dilemmas, and case analysis." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Full Length Mock Test Series & Interview Prep",
        duration: "8 Weeks",
        description: "Attempt full-length prelims & mains mock tests, refine paper attempts, and interview prep.",
        milestones: [
          { id: `${goalId}_p4m1`, title: "Attempt 30+ Full Length Prelims & Mains Mock Tests", estimatedHours: 60, description: "Simulate exam room pressure, eliminate negative markings, and refine paper attempts." },
          { id: `${goalId}_p4m2`, title: "Personality Test & Board Mock Interviews", estimatedHours: 20, description: "Detailed Application Form (DAF) defense, current national issues, and panel feedback." }
        ]
      }
    ];
    dailyTasks = [
      { title: "2 hours standard reference reading (Polity / Economy)", estimatedMinutes: 120, priority: "High" },
      { title: "Write 2 structured mains practice answers with diagrams", estimatedMinutes: 40, priority: "High" }
    ];
    weeklyTargets = [
      { title: "Complete 1 full-length sectional mock test under timed exam conditions" },
      { title: "Review weekly current affairs compilation notes" }
    ];
    resources = [
      { title: "Official UPSC Examination Portal", type: "Official Portal", url: "https://upsc.gov.in", description: "Official syllabus notifications and question papers." },
      { title: "Indian Polity by M. Laxmikanth", type: "Core Reference", url: "https://www.google.com/search?q=laxmikanth+polity", description: "Authoritative handbook for constitutional and administrative framework." }
    ];
  }
  // 6. TECH / SOFTWARE / FULL-STACK / WEB / AI
  else if (lower.includes("software") || lower.includes("web") || lower.includes("frontend") || lower.includes("backend") || lower.includes("developer") || lower.includes("python") || lower.includes("java") || lower.includes("ai") || lower.includes("data") || lower.includes("machine learning")) {
    summary = `Modern software engineering curriculum covering programming fundamentals, architecture, databases, modern frameworks, and production capstone projects for ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Programming Fundamentals & Logic Building",
        duration: "4 Weeks",
        description: "Variables, control flow, functions, modular architecture, Git, and developer tooling.",
        milestones: [
          { id: `${goalId}_p1m1`, title: `Master Core Syntax & Paradigm for ${cleanTitle}`, estimatedHours: 15, description: "Variables, control flow, functions, modular architecture, and debugging fundamentals." },
          { id: `${goalId}_p1m2`, title: "Object-Oriented Programming & Functional Fundamentals", estimatedHours: 15, description: "Classes, inheritance, encapsulation, polymorphism, immutability, and clean code." },
          { id: `${goalId}_p1m3`, title: "Git, GitHub & Developer Workspace Environment Setup", estimatedHours: 10, description: "Version control branching, pull requests, resolving merge conflicts, and terminal workflows." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Data Structures, Algorithms & Database Systems",
        duration: "6 Weeks",
        description: "Algorithmic problem solving, database schemas, indexing, and REST APIs.",
        milestones: [
          { id: `${goalId}_p2m1`, title: "Data Structures Mastery (Lists, Trees, Hash Maps, Graphs)", estimatedHours: 25, description: "Time & space complexity analysis (Big-O) and hands-on algorithmic problem solving." },
          { id: `${goalId}_p2m2`, title: "Relational SQL & NoSQL Database Architecture", estimatedHours: 18, description: "Schema normalization, indexing, complex joins, transactions, and performance tuning." },
          { id: `${goalId}_p2m3`, title: "Building RESTful APIs & Backend Architecture", estimatedHours: 20, description: "Request handling, authentication middleware, rate limiting, and response payloads." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Frameworks, Full-Stack Architecture & Cloud",
        duration: "6 Weeks",
        description: "Modern framework mastery, state management, containerization, and continuous delivery.",
        milestones: [
          { id: `${goalId}_p3m1`, title: "Modern Framework Mastery (React / Node / FastAPI)", estimatedHours: 25, description: "Component lifecycles, global state, async handling, and responsive user interfaces." },
          { id: `${goalId}_p3m2`, title: "Authentication, State Management & System Architecture", estimatedHours: 20, description: "JWT tokens, OAuth2, role-based access control, caching, and clean layering." },
          { id: `${goalId}_p3m3`, title: "Cloud Deployment (Docker / AWS / Vercel) & CI/CD Pipelines", estimatedHours: 18, description: "Containerization, environment configuration, automated build tests, and continuous delivery." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Capstone Industry Project & Technical Portfolio",
        duration: "4 Weeks",
        description: "End-to-end production capstone deployment, ATS resume optimization, and mock technical interviews.",
        milestones: [
          { id: `${goalId}_p4m1`, title: `Build & Deploy Benchmark Capstone Project for ${cleanTitle}`, estimatedHours: 35, description: "Full-scale end-to-end production application demonstrating competency." },
          { id: `${goalId}_p4m2`, title: "ATS Resume Optimization, Portfolio & Mock Technical Interviews", estimatedHours: 20, description: "Live coding practice, behavioral STAR questions, and portfolio showcase." }
        ]
      }
    ];
    dailyTasks = [
      { title: `90 minutes hands-on code development for ${cleanTitle}`, estimatedMinutes: 90, priority: "High" },
      { title: "Review architectural best practices and clean code patterns", estimatedMinutes: 30, priority: "Medium" }
    ];
    weeklyTargets = [
      { title: "Commit functional code updates with clean PRs to GitHub repository" },
      { title: "Deploy feature milestone to live preview staging environment" }
    ];
    resources = [
      { title: "MDN Web Docs & Official Framework References", type: "Documentation", url: "https://developer.mozilla.org", description: "Authoritative documentation on web APIs, JavaScript, and architecture." },
      { title: "GitHub Octoverse & Open Source Guides", type: "Developer Portal", url: "https://github.com", description: "Best practices for pull requests, code reviews, and CI/CD." }
    ];
  }
  // 7. GENERIC / CUSTOM GOAL
  else {
    summary = `Personalized step-by-step masterplan for achieving ${cleanTitle}.`;
    phases = [
      {
        id: 1,
        name: "Phase 1: Goal Foundation & Skill Mapping",
        duration: "2 Weeks",
        description: `Establish primary milestone targets, study commitments, and success criteria for ${cleanTitle}.`,
        milestones: [
          { id: `${goalId}_p1m1`, title: `Define Core Execution Blueprint for ${cleanTitle}`, estimatedHours: 6, description: "Establish primary milestone targets, weekly study commitments, and success criteria." },
          { id: `${goalId}_p1m2`, title: "Identify Essential Prerequisite Knowledge & Tools", estimatedHours: 10, description: "Collect primary reference texts, verified tutorials, software toolchains, and study guides." },
          { id: `${goalId}_p1m3`, title: "Set Up Daily Study & Practice Routine", estimatedHours: 4, description: "Allocate daily deep work slots, habit tracking, and distraction-free learning zones." }
        ]
      },
      {
        id: 2,
        name: "Phase 2: Structured Learning & Core Skill Acquisition",
        duration: "6 Weeks",
        description: `Systematic conceptual study and skill acquisition for ${cleanTitle}.`,
        milestones: [
          { id: `${goalId}_p2m1`, title: `Complete Core Learning Modules for ${cleanTitle}`, estimatedHours: 30, description: "Systematic conceptual study through recommended syllabus topics." },
          { id: `${goalId}_p2m2`, title: "Practical Exercises & Knowledge Verification Checks", estimatedHours: 24, description: "Apply concepts through hands-on exercises, quizzes, and self-assessments." },
          { id: `${goalId}_p2m3`, title: "Weekly Progress Review with GoalPilot AI", estimatedHours: 12, description: "Audit completed topics, clarify conceptual doubts, and recalibrate schedule." }
        ]
      },
      {
        id: 3,
        name: "Phase 3: Applied Projects & Real-World Execution",
        duration: "6 Weeks",
        description: `Practical application demonstrating domain competence in ${cleanTitle}.`,
        milestones: [
          { id: `${goalId}_p3m1`, title: `Build Benchmark Execution Project for ${cleanTitle}`, estimatedHours: 35, description: "Practical application demonstrating domain competence and real-world execution." },
          { id: `${goalId}_p3m2`, title: "Refine Performance Based on Analytics & Feedback", estimatedHours: 15, description: "Iterate based on test scores, mock outcomes, and mentor suggestions." }
        ]
      },
      {
        id: 4,
        name: "Phase 4: Mastery Verification & Long-Term Integration",
        duration: "4 Weeks",
        description: `Formal assessment of readiness and verified credential achievement for ${cleanTitle}.`,
        milestones: [
          { id: `${goalId}_p4m1`, title: "Final Competency Evaluation & Skill Certification", estimatedHours: 15, description: "Formal assessment of subject readiness and verified credential achievement." },
          { id: `${goalId}_p4m2`, title: "Establish Sustained Habit Routine & Next Milestone Goals", estimatedHours: 10, description: "Lock in long-term discipline practices and set upcoming career targets." }
        ]
      }
    ];
    dailyTasks = [
      { title: `45 minutes structured practice towards ${cleanTitle}`, estimatedMinutes: 45, priority: "High" },
      { title: "Record key takeaways and daily learning reflection", estimatedMinutes: 15, priority: "Medium" }
    ];
    weeklyTargets = [
      { title: `Complete 1 major milestone module for ${cleanTitle}` }
    ];
    resources = [
      { title: `${cleanTitle} Verified Reference Guide`, type: "Reference", url: `https://www.google.com/search?q=${encodeURIComponent(cleanTitle + " complete guide")}`, description: `Comprehensive study materials for ${cleanTitle}.` }
    ];
  }

  // Calculate real dynamic stats based on completed IDs
  const stats = calculateRoadmapStats(phases, completedIds);

  return {
    id: goalId,
    title: cleanTitle,
    careerTitle: cleanTitle,
    targetRole: cleanTitle,
    primaryGoal: cleanTitle,
    summary,
    priority,
    totalPhases: phases.length,
    phases: stats.phases,
    milestones: stats.phases.flatMap(p => p.milestones || []),
    totalTasks: stats.totalTasks,
    completedTasks: stats.completedTasks,
    overallProgress: stats.overallProgress,
    completedMilestones: completedIds,
    dailyTasks,
    weeklyTargets,
    resources
  };
}

/**
 * Generates ONE unified, cohesive preparation roadmap centered on the PRIMARY GOAL,
 * with secondary goals intelligently integrated as supporting milestones inside the 4 phases.
 * 
 * @param {string} primaryGoal - Main primary goal (e.g. "Indian Navy Officer")
 * @param {Array<string>} secondaryGoals - Array of secondary goals (e.g. ["Improve Academic Performance", "Running/Fitness"])
 * @param {object} existingRoadmap - Optional existing roadmap data to preserve
 * @param {Array<string>} completedMilestones - Array of completed task IDs
 * @returns {object} Unified roadmap object centered on the primary goal
 */
export function generateUnifiedRoadmap(
  primaryGoal = "Career Goal", 
  secondaryGoals = [], 
  existingRoadmap = {}, 
  completedMilestones = []
) {
  const cleanPrimary = (typeof primaryGoal === "string" ? primaryGoal : "Career Goal").trim() || "Career Goal";
  const cleanSecondaries = (Array.isArray(secondaryGoals) ? secondaryGoals : [])
    .map(g => (typeof g === "string" ? g : (g.name || g.title || "")).trim())
    .filter(g => g && g.toLowerCase() !== cleanPrimary.toLowerCase());

  const completedSet = new Set(
    (Array.isArray(completedMilestones) ? completedMilestones : []).map(id => String(id).trim())
  );

  // 1. Build dedicated Roadmap 1 for Primary Goal
  const primaryRoadmap = buildSingleGoalRoadmap(cleanPrimary, "primary", Array.from(completedSet));
  primaryRoadmap.label = "Roadmap 1";
  primaryRoadmap.goalTitle = cleanPrimary;
  primaryRoadmap.priority = "primary";

  // 2. Build dedicated Roadmaps (Roadmap 2, Roadmap 3, etc.) for each Secondary Goal
  const secondaryRoadmaps = cleanSecondaries.map((secGoal, idx) => {
    const secRoadmap = buildSingleGoalRoadmap(secGoal, "secondary", Array.from(completedSet));
    secRoadmap.label = `Roadmap ${idx + 2}`;
    secRoadmap.goalTitle = secGoal;
    secRoadmap.priority = "secondary";
    return secRoadmap;
  });

  const allRoadmaps = [primaryRoadmap, ...secondaryRoadmaps];

  // Calculate combined metrics across all roadmaps
  let totalTasks = 0;
  let completedTasks = 0;
  const goalsRoadmaps = {};

  allRoadmaps.forEach(rm => {
    totalTasks += rm.totalTasks;
    completedTasks += rm.completedTasks;
    goalsRoadmaps[toGoalId(rm.goalTitle)] = rm;
  });

  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const summary = `Structured preparation pathway covering ${cleanPrimary}` + 
    (cleanSecondaries.length > 0 ? `, alongside dedicated roadmaps for ${cleanSecondaries.join(", ")}.` : ".");

  return {
    title: `Career Roadmap: ${cleanPrimary}`,
    careerTitle: cleanPrimary,
    targetRole: cleanPrimary,
    primaryGoal: cleanPrimary,
    secondaryGoals: cleanSecondaries,
    allGoals: [cleanPrimary, ...cleanSecondaries],
    summary,
    totalPhases: primaryRoadmap.phases.length,
    phases: primaryRoadmap.phases, // backwards compatibility
    allRoadmaps, // Clearly separated Roadmap 1 -> Primary, Roadmap 2 -> Secondary 1, Roadmap 3 -> Secondary 2
    goalsRoadmaps,
    totalTasks,
    completedTasks,
    overallProgress,
    completedMilestones: Array.from(completedSet)
  };
}

/**
 * Backwards-compatible aliases for existing callers
 */
export const generateMultiGoalRoadmap = generateUnifiedRoadmap;
export const generateRoadmapForGoal = (primaryGoal, secondaryGoals = [], smartDetailsMap = {}, existingCompletedIds = []) => {
  return generateUnifiedRoadmap(primaryGoal, secondaryGoals, {}, existingCompletedIds);
};

export default generateUnifiedRoadmap;

