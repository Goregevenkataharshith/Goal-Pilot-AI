// GoalPilot AI - Comprehensive Data-Driven Goal Library

export const GOAL_CATEGORIES = [
  { id: "all", name: "All Goals", icon: "sparkles", count: 350 },
  { id: "academics", name: "Education & Academics", icon: "graduation-cap", count: 28 },
  { id: "competitive_exams", name: "Competitive Exams", icon: "landmark", count: 32 },
  { id: "defence", name: "Defence & Armed Forces", icon: "anchor", count: 36 },
  { id: "tech_it", name: "Technology & IT", icon: "laptop", count: 35 },
  { id: "ai_data", name: "AI & Data", icon: "bot", count: 22 },
  { id: "business", name: "Business & Management", icon: "briefcase", count: 22 },
  { id: "science_eng", name: "Science & Engineering", icon: "microscope", count: 18 },
  { id: "skills", name: "Skills", icon: "zap", count: 38 },
  { id: "fitness", name: "Fitness & Healthy Lifestyle", icon: "activity", count: 20 },
  { id: "personal_dev", name: "Personal Development", icon: "user-check", count: 22 },
  { id: "finance", name: "Finance", icon: "wallet", count: 15 },
  { id: "languages", name: "Languages", icon: "globe", count: 25 },
  { id: "hobbies", name: "Hobbies & Lifestyle", icon: "palette", count: 26 },
  { id: "career_exploration", name: "Career Exploration", icon: "compass", count: 15 },
  { id: "custom", name: "Create Your Own Goal", icon: "plus-circle", count: 1 }
];

export const RAW_GOALS = [
  // ==========================================
  // 🎓 1. EDUCATION & ACADEMICS
  // ==========================================
  {
    id: "acad_perf",
    name: "Improve Academic Performance",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Mastery",
    description: "Raise overall performance across all academic subjects with effective study techniques.",
    icon: "🎓",
    keywords: ["academic", "grades", "gpa", "marks", "school", "college", "study", "performance"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_gpa",
    name: "Get Higher GPA/CGPA",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Mastery",
    description: "Target a top percentile GPA/CGPA with disciplined semester planning and revision.",
    icon: "📈",
    keywords: ["gpa", "cgpa", "grades", "percentage", "topper", "college", "university"],
    difficulty: "Medium",
    estimatedDuration: "1 Semester"
  },
  {
    id: "acad_90",
    name: "Score 90%+",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Mastery",
    description: "Achieve distinction by scoring over 90% in board or university exams.",
    icon: "💯",
    keywords: ["score", "90", "distinction", "board exams", "marks", "topper"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_95",
    name: "Score 95%+",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Mastery",
    description: "Reach elite academic standing with 95%+ examination scores.",
    icon: "🌟",
    keywords: ["score", "95", "elite", "merit", "rank", "board exams"],
    difficulty: "High",
    estimatedDuration: "6 Months"
  },
  {
    id: "acad_pass_diff",
    name: "Pass a Difficult Subject",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Master tough concepts and problem solving to pass challenging courses.",
    icon: "📘",
    keywords: ["difficult", "subject", "pass", "exam", "tough", "clear", "backlog"],
    difficulty: "Medium",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_clear_backlogs",
    name: "Clear Backlogs",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Systematically prepare and clear pending backlogs/re-examinations.",
    icon: "🧹",
    keywords: ["backlog", "clear", "re-exam", "arrears", "supplementary", "college"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "acad_math",
    name: "Improve Mathematics",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Build strong math fundamentals, calculus, algebra, and problem-solving speed.",
    icon: "📐",
    keywords: ["math", "mathematics", "algebra", "calculus", "geometry", "trigonometry", "numbers"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_physics",
    name: "Improve Physics",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Master mechanics, electromagnetism, optics, and numerical problem solving.",
    icon: "⚛️",
    keywords: ["physics", "mechanics", "optics", "electricity", "science", "formulas"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_chemistry",
    name: "Improve Chemistry",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Understand organic reactions, inorganic trends, and physical chemistry equations.",
    icon: "🧪",
    keywords: ["chemistry", "organic", "inorganic", "physical chemistry", "reactions", "lab"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_biology",
    name: "Improve Biology",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Subject Mastery",
    description: "Master botany, zoology, human anatomy, genetics, and cell biology concepts.",
    icon: "🧬",
    keywords: ["biology", "botany", "zoology", "anatomy", "genetics", "neet", "science"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_programming",
    name: "Improve Programming",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Technical Academics",
    description: "Build strong logic, algorithmic thinking, and coding syntax proficiency.",
    icon: "💻",
    keywords: ["programming", "coding", "computer science", "algorithms", "c", "python", "java"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_english",
    name: "Improve English",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Language & Literacy",
    description: "Enhance grammar, vocabulary, reading comprehension, and essay writing.",
    icon: "📖",
    keywords: ["english", "grammar", "comprehension", "vocabulary", "writing", "language"],
    difficulty: "Low",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "acad_communication",
    name: "Improve Communication",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Soft Skills",
    description: "Articulate ideas clearly in academic discussions, seminars, and group tasks.",
    icon: "🗣️",
    keywords: ["communication", "speaking", "expression", "clarity", "articulation", "seminar"],
    difficulty: "Low",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "acad_writing",
    name: "Improve Writing",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Soft Skills",
    description: "Write clear, well-structured academic essays, reports, and exam answers.",
    icon: "✍️",
    keywords: ["writing", "essays", "reports", "answers", "grammar", "composition"],
    difficulty: "Low",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "acad_reading",
    name: "Improve Reading Speed & Retention",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Read textbooks faster while retaining key concepts and active notes.",
    icon: "📚",
    keywords: ["reading", "speed reading", "comprehension", "books", "textbooks", "retention"],
    difficulty: "Low",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_concentration",
    name: "Improve Concentration",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Minimize distractions and maintain deep focus during long study blocks.",
    icon: "🎯",
    keywords: ["concentration", "focus", "distraction", "pomodoro", "study", "attention"],
    difficulty: "Medium",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_memory",
    name: "Improve Memory & Active Recall",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Use spaced repetition, flashcards, and mnemonics to retain information easily.",
    icon: "🧠",
    keywords: ["memory", "active recall", "spaced repetition", "flashcards", "revision", "retention"],
    difficulty: "Low",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_study_habits",
    name: "Build Better Study Habits",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Establish a disciplined, structured daily study system that prevents cramming.",
    icon: "📅",
    keywords: ["study habits", "routine", "discipline", "timetable", "consistency", "planning"],
    difficulty: "Medium",
    estimatedDuration: "1-3 Months"
  },
  {
    id: "acad_study_consistently",
    name: "Study Consistently Daily",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Maintain an unbroken streak of daily focused study time.",
    icon: "🔥",
    keywords: ["consistency", "daily study", "streak", "habit", "discipline", "routine"],
    difficulty: "Medium",
    estimatedDuration: "Ongoing"
  },
  {
    id: "acad_sem_exams",
    name: "Prepare for Semester Exams",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Exam Readiness",
    description: "Systematic revision, past paper solving, and time-bound mock tests for semester finals.",
    icon: "📝",
    keywords: ["semester", "exams", "finals", "midterms", "college", "revision", "papers"],
    difficulty: "Medium",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_practical_exams",
    name: "Prepare for Practical Exams & Labs",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Exam Readiness",
    description: "Ace viva questions, lab experiments, practical demonstrations, and record work.",
    icon: "🔬",
    keywords: ["practical", "viva", "lab", "experiments", "practical exam", "records"],
    difficulty: "Low",
    estimatedDuration: "1 Month"
  },
  {
    id: "acad_assignments",
    name: "Complete Assignments On Time",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Discipline",
    description: "Eliminate procrastination and submit high-quality coursework before deadlines.",
    icon: "⌛",
    keywords: ["assignments", "deadlines", "coursework", "homework", "procrastination", "submit"],
    difficulty: "Low",
    estimatedDuration: "Ongoing"
  },
  {
    id: "acad_projects",
    name: "Complete Academic Projects",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Academic Projects",
    description: "Plan, research, execute, and document major academic or final year projects.",
    icon: "📊",
    keywords: ["project", "final year project", "research", "capstone", "documentation", "submission"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "acad_presentation",
    name: "Improve Presentation Skills",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Soft Skills",
    description: "Design compelling slides and present complex topics confidently in class.",
    icon: "📊",
    keywords: ["presentation", "slides", "ppt", "speaking", "class", "seminar", "talk"],
    difficulty: "Low",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "acad_public_speaking",
    name: "Become Better at Public Speaking",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Soft Skills",
    description: "Overcome stage fear, speak persuasively, and engage audience members.",
    icon: "🎤",
    keywords: ["public speaking", "stage confidence", "speeches", "debate", "audience", "fear"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "acad_daily_routine",
    name: "Build a Daily Study Routine",
    category: "academics",
    categoryName: "Education & Academics",
    subcategory: "Study Skills",
    description: "Schedule fixed study time slots balanced with rest, fitness, and hobbies.",
    icon: "🗓️",
    keywords: ["routine", "timetable", "daily schedule", "time management", "habit"],
    difficulty: "Medium",
    estimatedDuration: "1 Month"
  },

  // ==========================================
  // 🏛️ 2. COMPETITIVE EXAMS
  // ==========================================
  {
    id: "exam_upsc",
    name: "Prepare for UPSC Civil Services (IAS/IPS/IFS)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Civil Services",
    description: "Comprehensive preparation for UPSC Prelims, Mains answer writing, optional subject, and interview.",
    icon: "🏛️",
    keywords: ["upsc", "ias", "ips", "ifs", "civil services", "government", "prelims", "mains", "ncert"],
    difficulty: "Very High",
    estimatedDuration: "12-18 Months"
  },
  {
    id: "exam_ssc",
    name: "Prepare for SSC Exams (General)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Staff Selection Commission",
    description: "Master quantitative aptitude, reasoning, English, and general awareness for SSC tests.",
    icon: "🏢",
    keywords: ["ssc", "staff selection", "govt job", "aptitude", "reasoning", "gk"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_ssc_cgl",
    name: "Prepare for SSC CGL",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Staff Selection Commission",
    description: "Target Inspector/Assistant Section Officer positions via Tier 1 & Tier 2 exam prep.",
    icon: "📑",
    keywords: ["ssc cgl", "cgl", "inspector", "aso", "tier 1", "tier 2", "math", "reasoning"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_ssc_chsl",
    name: "Prepare for SSC CHSL",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Staff Selection Commission",
    description: "Prepare for LDC, JSA, and DEO posts with speed math, English, and computer tests.",
    icon: "📄",
    keywords: ["ssc chsl", "chsl", "ldc", "deo", "10+2", "govt job"],
    difficulty: "Medium",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "exam_banking",
    name: "Prepare for Banking Exams (IBPS/SBI)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Banking & Finance Exams",
    description: "Speed calculation, data interpretation, puzzle solving, and financial awareness.",
    icon: "🏦",
    keywords: ["banking", "bank", "ibps", "sbi", "po", "clerk", "rbi", "finance", "puzzles"],
    difficulty: "High",
    estimatedDuration: "6-9 Months"
  },
  {
    id: "exam_ibps_po",
    name: "Prepare for IBPS PO / Clerk",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Banking & Finance Exams",
    description: "Target Probationary Officer roles in public sector banks with mock series and Mains prep.",
    icon: "💳",
    keywords: ["ibps", "ibps po", "ibps clerk", "bank po", "banking exam"],
    difficulty: "High",
    estimatedDuration: "6-9 Months"
  },
  {
    id: "exam_sbi_po",
    name: "Prepare for SBI PO / Clerk",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Banking & Finance Exams",
    description: "State Bank of India premier officer entry: prelims speed, high-level mains, descriptive test & interview.",
    icon: "🏛️",
    keywords: ["sbi", "sbi po", "sbi clerk", "state bank", "bank officer"],
    difficulty: "Very High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_rrb_railways",
    name: "Prepare for RRB Railway Exams (NTPC / JE / Group D)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Railways",
    description: "General science, arithmetic, reasoning, and technical modules for Indian Railways recruitment.",
    icon: "🚆",
    keywords: ["rrb", "railway", "ntpc", "group d", "rrb je", "loco pilot", "railway exam"],
    difficulty: "Medium",
    estimatedDuration: "6-9 Months"
  },
  {
    id: "exam_state_psc",
    name: "Prepare for State PSC Exams (Group 1, 2, 3, 4)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "State Civil Services",
    description: "State history, geography, economy, polity, and state administration services.",
    icon: "📜",
    keywords: ["state psc", "group 1", "group 2", "group 3", "group 4", "mppsc", "uppsc", "bpsc"],
    difficulty: "High",
    estimatedDuration: "9-12 Months"
  },
  {
    id: "exam_appsc",
    name: "Prepare for APPSC Exams",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "State Civil Services",
    description: "Andhra Pradesh Public Service Commission Group 1, Group 2, and executive services.",
    icon: "🏛️",
    keywords: ["appsc", "andhra pradesh", "group 1", "group 2", "panchayat secretary", "state job"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_tspsc",
    name: "Prepare for TSPSC / TGPSC Exams",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "State Civil Services",
    description: "Telangana State Public Service Commission Group 1, Group 2, Group 3, and Group 4 posts.",
    icon: "🏛️",
    keywords: ["tspsc", "tgpsc", "telangana", "group 1", "group 2", "group 4", "state job"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_cat",
    name: "Prepare for CAT (Common Admission Test)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Management Entrances",
    description: "Master VARC, DILR, and QA to target top IIMs and premier B-schools.",
    icon: "📊",
    keywords: ["cat", "iim", "mba", "varc", "dilr", "quant", "b-school", "management"],
    difficulty: "Very High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_mat_xat",
    name: "Prepare for MAT / XAT / CMAT",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Management Entrances",
    description: "Prepare for XLRI and leading national management institutes with decision-making & quant prep.",
    icon: "📈",
    keywords: ["xat", "mat", "cmat", "snap", "nmat", "mba", "management"],
    difficulty: "High",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "exam_gate",
    name: "Prepare for GATE Exam",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Engineering Entrances",
    description: "Crack Graduate Aptitude Test in Engineering for PSU recruitment and M.Tech in IITs/IISc.",
    icon: "⚙️",
    keywords: ["gate", "engineering", "psu", "iit", "mtech", "cs", "ece", "me", "ee", "civil"],
    difficulty: "Very High",
    estimatedDuration: "9-12 Months"
  },
  {
    id: "exam_gre",
    name: "Prepare for GRE Exam",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Study Abroad Entrances",
    description: "Vocabulary building, analytical writing, and quantitative reasoning for US/Global MS programs.",
    icon: "✈️",
    keywords: ["gre", "study abroad", "ms", "master degree", "us university", "quant", "verbal"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "exam_gmat",
    name: "Prepare for GMAT Exam",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Study Abroad Entrances",
    description: "Data insights, verbal reasoning, and quant skills for global MBA programs.",
    icon: "💼",
    keywords: ["gmat", "mba abroad", "business school", "harvard", "stanford", "wharton"],
    difficulty: "Very High",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "exam_ielts_toefl",
    name: "Prepare for IELTS / TOEFL",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Study Abroad Entrances",
    description: "Master Listening, Reading, Writing, and Speaking modules to achieve Band 8+ or 100+ score.",
    icon: "🗣️",
    keywords: ["ielts", "toefl", "english test", "study abroad", "band 8", "speaking", "listening"],
    difficulty: "Medium",
    estimatedDuration: "1-3 Months"
  },
  {
    id: "exam_cuet",
    name: "Prepare for CUET (UG / PG)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "University Entrances",
    description: "Central Universities Entrance Test domain subject revision and general test practice.",
    icon: "🏫",
    keywords: ["cuet", "central university", "du", "jnu", "bhu", "undergraduate", "postgraduate"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "exam_clat",
    name: "Prepare for CLAT (Common Law Admission Test)",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Law Entrances",
    description: "Legal reasoning, logical deduction, current affairs, and English reading speed for NLUs.",
    icon: "⚖️",
    keywords: ["clat", "law", "nlu", "legal reasoning", "lawyer", "advocate", "llb"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "exam_neet",
    name: "Prepare for NEET UG Exam",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Medical Entrances",
    description: "Master NCERT Biology, Physics, and Chemistry for MBBS/BDS entry into top medical colleges.",
    icon: "🩺",
    keywords: ["neet", "medical", "mbbs", "bds", "aiims", "biology", "physics", "chemistry", "doctor"],
    difficulty: "Very High",
    estimatedDuration: "12-24 Months"
  },
  {
    id: "exam_jee_main",
    name: "Prepare for JEE Main",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Engineering Entrances",
    description: "High-speed problem solving in Physics, Chemistry, and Mathematics for NITs and IIITs.",
    icon: "📐",
    keywords: ["jee main", "jee", "engineering entrance", "nit", "iiit", "ncta", "math", "physics"],
    difficulty: "Very High",
    estimatedDuration: "12-24 Months"
  },
  {
    id: "exam_jee_advanced",
    name: "Prepare for JEE Advanced",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "Engineering Entrances",
    description: "Deep conceptual problem solving for admission into top Indian Institutes of Technology (IITs).",
    icon: "🏛️",
    keywords: ["jee advanced", "iit", "iit jee", "advanced", "engineering", "rank"],
    difficulty: "Very High",
    estimatedDuration: "12-24 Months"
  },
  {
    id: "exam_eamcet",
    name: "Prepare for EAMCET / EAPCET",
    category: "competitive_exams",
    categoryName: "Competitive Exams",
    subcategory: "State Engineering Entrances",
    description: "AP & TS state engineering & agriculture entrance exam practice.",
    icon: "🔬",
    keywords: ["eamcet", "eapcet", "eamcet ap", "eamcet ts", "state engineering"],
    difficulty: "Medium",
    estimatedDuration: "4-8 Months"
  },

  // ==========================================
  // ⚓ 3. DEFENCE & ARMED FORCES
  // ==========================================
  {
    id: "def_join_navy",
    name: "Join Indian Navy",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Navy",
    description: "Prepare for officer or technical entries into the Indian Navy across executive, engineering, and electrical branches.",
    icon: "⚓",
    keywords: ["navy", "indian navy", "maritime", "defence", "armed forces", "sea", "warship"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_join_airforce",
    name: "Join Indian Air Force",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Air Force",
    description: "Target flying branch, technical ground duty, or non-technical entries in the IAF.",
    icon: "✈️",
    keywords: ["air force", "iaf", "flying branch", "pilot", "fighter pilot", "aircraft", "defence"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_join_army",
    name: "Join Indian Army",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Army",
    description: "Prepare for infantry, artillery, armored corps, or technical branches in the Indian Army.",
    icon: "🪖",
    keywords: ["army", "indian army", "infantry", "officer", "defence", "armed forces", "military"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_officer_navy",
    name: "Become an Officer in Indian Navy",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Navy",
    description: "Clear INET/CDS/SSB to earn a commission as Sub Lieutenant in the Indian Navy.",
    icon: "🎖️",
    keywords: ["navy officer", "sub lieutenant", "inet", "cds", "ssb", "commissioned officer"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_officer_airforce",
    name: "Become an Officer in Indian Air Force",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Air Force",
    description: "Clear AFCAT/CDS and AFSB testing to become a Flying Officer in the IAF.",
    icon: "🛩️",
    keywords: ["air force officer", "afcat", "afsb", "flying officer", "pilot", "iaf officer"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_officer_army",
    name: "Become an Officer in Indian Army",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Indian Army",
    description: "Clear NDA/CDS/TGC entry and SSB interview for commission at IMA Dehradun or OTA Chennai.",
    icon: "⚔️",
    keywords: ["army officer", "lieutenant", "ima", "ota", "cds", "nda", "ssb"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_nda_prep",
    name: "NDA Examination Preparation",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Written Entrances",
    description: "Prepare for National Defence Academy written exam: Mathematics & General Ability Test (GAT).",
    icon: "🛡️",
    keywords: ["nda", "national defence academy", "10+2 entry", "maths", "gat", "khadakwasla"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "def_cds_prep",
    name: "CDS Examination Preparation",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Written Entrances",
    description: "Combined Defence Services written exam preparation: English, General Knowledge, and Elementary Math.",
    icon: "📜",
    keywords: ["cds", "combined defence services", "ima", "ina", "afa", "ota", "upsc cds"],
    difficulty: "High",
    estimatedDuration: "6-9 Months"
  },
  {
    id: "def_afcat_prep",
    name: "AFCAT Examination Preparation",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Written Entrances",
    description: "Air Force Common Admission Test: Verbal ability, numerical ability, reasoning, and military aptitude.",
    icon: "🎯",
    keywords: ["afcat", "air force exam", "ekat", "ground duty", "flying branch"],
    difficulty: "Medium",
    estimatedDuration: "4-6 Months"
  },
  {
    id: "def_inet_prep",
    name: "INET (Indian Navy Entrance Test) Prep",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Written Entrances",
    description: "Prepare for Navy Officer entry exam covering English, reasoning, math, and general science.",
    icon: "⚓",
    keywords: ["inet", "navy entrance", "navy officer exam", "executive branch", "technical branch"],
    difficulty: "Medium",
    estimatedDuration: "4-6 Months"
  },
  {
    id: "def_agniveer",
    name: "Agniveer Preparation (Navy/Army/AirForce)",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Soldier & Sailor Entries",
    description: "Written test and physical fitness training for Agnipath scheme entry into armed forces.",
    icon: "🎖️",
    keywords: ["agniveer", "agnipath", "navy agniveer", "army agniveer", "airforce agniveer", "soldier"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "def_navy_ssr_mr",
    name: "Navy SSR / MR Preparation",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Soldier & Sailor Entries",
    description: "Preparation for Indian Navy Senior Secondary Recruits (SSR) and Matric Recruits (MR).",
    icon: "🚢",
    keywords: ["navy ssr", "navy mr", "sailor", "navy recruitment", "physical test"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "def_technical_entry",
    name: "Defence Technical Entry Scheme (TES / TGC / UES)",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Technical Entries",
    description: "Prepare for direct SSB shortlisting based on JEE Main score or B.Tech engineering degree.",
    icon: "🔧",
    keywords: ["tes", "tgc", "ues", "technical entry", "engineering officer", "direct ssb"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "def_ssb_interview",
    name: "SSB / AFSB / NSB Interview Preparation",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "SSB Interview & OLQ",
    description: "5-day SSB interview prep: Screening (OIR & PPDT), Psychology tests (TAT, WAT, SRT, SDT), GTO tasks, and Personal Interview.",
    icon: "🎖️",
    keywords: ["ssb", "ssb interview", "afsb", "nsb", "gto", "ppdt", "tat", "wat", "srt", "olq"],
    difficulty: "Very High",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "def_ssb_communication",
    name: "Improve SSB Communication & Speaking Skills",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "SSB Interview & OLQ",
    description: "Practice fluent, confident English speaking for Group Discussions, Lecturette, and Personal Interview.",
    icon: "🗣️",
    keywords: ["ssb communication", "group discussion", "lecturette", "spoken english", "confidence"],
    difficulty: "Medium",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "def_olq_development",
    name: "Develop Officer-Like Qualities (15 OLQs)",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "SSB Interview & OLQ",
    description: "Cultivate effective intelligence, decision making, social adaptability, courage, stamina, and leadership.",
    icon: "⭐",
    keywords: ["olq", "officer like qualities", "leadership", "courage", "determination", "integrity"],
    difficulty: "Medium",
    estimatedDuration: "Ongoing"
  },
  {
    id: "def_physical_fitness",
    name: "Improve Physical Fitness for Defence",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Physical Standards",
    description: "Build stamina and strength to meet defence physical tests (running, push-ups, chin-ups, rope climbing).",
    icon: "🏋️",
    keywords: ["defence fitness", "physical test", "running", "push ups", "stamina", "endurance"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "def_running",
    name: "Improve Running & 1.6 km / 2.4 km Timing",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Physical Standards",
    description: "Daily cardiovascular conditioning to complete 1.6 km run in under 5:30 or 6:30 mins.",
    icon: "🏃",
    keywords: ["running", "1.6 km", "running timing", "defence run", "stamina", "cardio"],
    difficulty: "Medium",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "def_swimming",
    name: "Learn / Improve Swimming for Defence",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Physical Standards",
    description: "Master basic swimming techniques required for Navy, Coast Guard, and Special Forces tests.",
    icon: "🏊",
    keywords: ["swimming", "swim test", "navy swimming", "water confidence"],
    difficulty: "Medium",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "def_general_awareness",
    name: "Improve Defence Knowledge & Current Affairs",
    category: "defence",
    categoryName: "Defence & Armed Forces",
    subcategory: "Defence Knowledge",
    description: "Follow Indian armed forces inventory, weapon systems, military exercises, and geopolitical defense news.",
    icon: "🌐",
    keywords: ["defence current affairs", "military knowledge", "missiles", "submarines", "exercises", "geopolitics"],
    difficulty: "Low",
    estimatedDuration: "Ongoing"
  },

  // ==========================================
  // 💻 4. TECHNOLOGY & IT
  // ==========================================
  {
    id: "tech_software_dev",
    name: "Become a Software Developer",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Software Engineering",
    description: "Master computer science fundamentals, coding logic, databases, and software design principles.",
    icon: "💻",
    keywords: ["software engineer", "developer", "coding", "programmer", "software development"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "tech_web_dev",
    name: "Become a Web Developer",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Web Development",
    description: "Build modern responsive websites and web apps using HTML, CSS, JavaScript, and frameworks.",
    icon: "🌐",
    keywords: ["web developer", "website", "frontend", "backend", "fullstack", "javascript"],
    difficulty: "Medium",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "tech_frontend",
    name: "Become a Frontend Developer",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Web Development",
    description: "Specialize in crafting interactive UI layouts with React, Next.js, CSS, and modern web APIs.",
    icon: "🎨",
    keywords: ["frontend", "react", "vue", "javascript", "css", "html", "ui developer"],
    difficulty: "Medium",
    estimatedDuration: "4-6 Months"
  },
  {
    id: "tech_backend",
    name: "Become a Backend Developer",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Web Development",
    description: "Build scalable server-side APIs, database architectures, and microservices in Node.js/Python/Java.",
    icon: "⚙️",
    keywords: ["backend", "api", "node.js", "python", "java", "sql", "mongodb", "server"],
    difficulty: "High",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "tech_fullstack",
    name: "Become a Full-Stack Developer",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Web Development",
    description: "Master end-to-end web engineering from frontend UI to backend databases and deployment.",
    icon: "🚀",
    keywords: ["full stack", "mern", "mean", "fullstack", "react", "node", "sql"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "tech_app_dev",
    name: "Become an App Developer (Android / iOS)",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Mobile Engineering",
    description: "Build native or cross-platform mobile apps using Flutter, React Native, Kotlin, or Swift.",
    icon: "📱",
    keywords: ["app developer", "mobile app", "android", "ios", "flutter", "react native", "kotlin"],
    difficulty: "High",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "tech_learn_java",
    name: "Learn Java",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Programming Languages",
    description: "Master Java OOP concepts, Collections Framework, multithreading, and Spring Boot basics.",
    icon: "☕",
    keywords: ["java", "oop", "backend", "spring boot", "android java", "coding"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "tech_learn_python",
    name: "Learn Python",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Programming Languages",
    description: "Learn Python for scripting, data analysis, web backend (Django/FastAPI), and automation.",
    icon: "🐍",
    keywords: ["python", "scripting", "django", "fastapi", "automation", "data science"],
    difficulty: "Low",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "tech_learn_cpp",
    name: "Learn C++ & Data Structures",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Programming Languages",
    description: "Master C++ syntax, pointers, STL library, and competitive programming data structures.",
    icon: "⚡",
    keywords: ["c++", "cpp", "dsa", "stl", "competitive programming", "algorithms"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "tech_learn_js_ts",
    name: "Learn JavaScript & TypeScript",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Programming Languages",
    description: "Master ES6+ asynchronous JavaScript, DOM manipulation, type checking, and modern TS syntax.",
    icon: "📜",
    keywords: ["javascript", "typescript", "js", "ts", "es6", "web development"],
    difficulty: "Low",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "tech_cloud_aws",
    name: "Learn Cloud Computing & AWS",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Cloud & Infrastructure",
    description: "Master AWS EC2, S3, Lambda, IAM, and prepare for AWS Certified Solutions Architect.",
    icon: "☁️",
    keywords: ["cloud", "aws", "amazon web services", "azure", "gcp", "devops", "cloud architect"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "tech_cybersecurity",
    name: "Become a Cybersecurity Professional",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Cybersecurity",
    description: "Learn network security, ethical hacking, vulnerability assessments, penetration testing, and SIEM.",
    icon: "🔐",
    keywords: ["cybersecurity", "ethical hacking", "pen testing", "security", "ceh", "networking"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "tech_devops",
    name: "Learn DevOps & Linux Systems",
    category: "tech_it",
    categoryName: "Technology & IT",
    subcategory: "Cloud & Infrastructure",
    description: "Master Docker, Kubernetes, CI/CD pipelines (GitHub Actions/Jenkins), Linux admin, and Terraform.",
    icon: "🛠️",
    keywords: ["devops", "docker", "kubernetes", "linux", "ci cd", "bash", "terraform"],
    difficulty: "High",
    estimatedDuration: "4-8 Months"
  },

  // ==========================================
  // 🤖 5. AI & DATA
  // ==========================================
  {
    id: "ai_learn_ai_ml",
    name: "Learn Artificial Intelligence & Machine Learning",
    category: "ai_data",
    categoryName: "AI & Data",
    subcategory: "Artificial Intelligence",
    description: "Master supervised/unsupervised ML algorithms, model evaluation, feature engineering, and scikit-learn.",
    icon: "🤖",
    keywords: ["ai", "machine learning", "ml", "artificial intelligence", "algorithms", "scikit learn"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "ai_deep_learning",
    name: "Learn Deep Learning & Neural Networks",
    category: "ai_data",
    categoryName: "AI & Data",
    subcategory: "Artificial Intelligence",
    description: "Understand CNNs, RNNs, Transformers, PyTorch, and TensorFlow architectures.",
    icon: "🧠",
    keywords: ["deep learning", "pytorch", "tensorflow", "neural networks", "cnn", "transformers"],
    difficulty: "High",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "ai_generative_ai",
    name: "Learn Generative AI & LLMs",
    category: "ai_data",
    categoryName: "AI & Data",
    subcategory: "GenAI & LLMs",
    description: "Build GenAI applications using LangChain, LlamaIndex, OpenAI APIs, HuggingFace, and RAG pipelines.",
    icon: "✨",
    keywords: ["generative ai", "genai", "llm", "rag", "langchain", "prompt engineering", "gpt"],
    difficulty: "High",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "ai_data_analyst",
    name: "Become a Data Analyst",
    category: "ai_data",
    categoryName: "AI & Data",
    subcategory: "Data Analytics",
    description: "Master SQL queries, Excel dashboards, Python data cleaning (Pandas), and Power BI/Tableau visual reports.",
    icon: "📊",
    keywords: ["data analyst", "data analytics", "sql", "excel", "power bi", "tableau", "pandas"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "ai_data_scientist",
    name: "Become a Data Scientist",
    category: "ai_data",
    categoryName: "AI & Data",
    subcategory: "Data Science",
    description: "Combine statistical analysis, machine learning models, big data processing, and business insights.",
    icon: "🔬",
    keywords: ["data scientist", "data science", "statistics", "python", "machine learning", "predictive analytics"],
    difficulty: "Very High",
    estimatedDuration: "6-12 Months"
  },

  // ==========================================
  // 📊 6. BUSINESS & MANAGEMENT
  // ==========================================
  {
    id: "biz_startup",
    name: "Start a Business / Startup",
    category: "business",
    categoryName: "Business & Management",
    subcategory: "Entrepreneurship",
    description: "Validate business ideas, build MVP, conduct market research, manage finances, and pitch to investors.",
    icon: "🚀",
    keywords: ["startup", "business", "entrepreneurship", "mvp", "founder", "company", "pitch"],
    difficulty: "Very High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "biz_digital_mktg",
    name: "Learn Digital Marketing & Growth",
    category: "business",
    categoryName: "Business & Management",
    subcategory: "Marketing",
    description: "Master SEO, Google Ads, Meta Ads, content marketing, email campaigns, and analytics conversion.",
    icon: "📢",
    keywords: ["digital marketing", "marketing", "seo", "social media", "ads", "growth", "branding"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "biz_product_mgmt",
    name: "Learn Product Management",
    category: "business",
    categoryName: "Business & Management",
    subcategory: "Product & Project",
    description: "Define product strategy, write PRDs, manage agile sprints, conduct user research, and analyze metrics.",
    icon: "🎯",
    keywords: ["product management", "pm", "product manager", "agile", "scrum", "roadmap", "user stories"],
    difficulty: "High",
    estimatedDuration: "4-6 Months"
  },
  {
    id: "biz_high_paying_job",
    name: "Get a High-Paying Job / Internship",
    category: "business",
    categoryName: "Business & Management",
    subcategory: "Career Growth",
    description: "Optimize resume for ATS, build a high-converting LinkedIn profile, and prepare for interviews.",
    icon: "💼",
    keywords: ["job", "internship", "placement", "career", "resume", "linkedin", "interview prep"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },

  // ==========================================
  // 🎨 7. SKILLS (COMMUNICATION, CREATIVE, PROFESSIONAL)
  // ==========================================
  {
    id: "skill_spoken_english",
    name: "Master Spoken English & Fluency",
    category: "skills",
    categoryName: "Skills",
    subcategory: "Communication",
    description: "Develop fluent, accent-clear, confident spoken English for interviews and daily conversations.",
    icon: "🗣️",
    keywords: ["spoken english", "english fluency", "pronunciation", "speaking", "conversation", "vocabulary"],
    difficulty: "Low",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "skill_public_speaking",
    name: "Public Speaking & Stage Confidence",
    category: "skills",
    categoryName: "Skills",
    subcategory: "Communication",
    description: "Deliver speeches, manage stage fear, use body language effectively, and captivate audiences.",
    icon: "🎤",
    keywords: ["public speaking", "stage confidence", "presentation", "debate", "speech", "fear"],
    difficulty: "Medium",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "skill_video_editing",
    name: "Learn Video Editing (Premiere / DaVinci)",
    category: "skills",
    categoryName: "Skills",
    subcategory: "Creative Skills",
    description: "Master Premiere Pro, DaVinci Resolve, color grading, sound design, and social media cuts.",
    icon: "🎬",
    keywords: ["video editing", "premiere pro", "davinci", "reels", "youtube", "content creation"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },
  {
    id: "skill_ui_ux",
    name: "Learn UI/UX & Product Design (Figma)",
    category: "skills",
    categoryName: "Skills",
    subcategory: "Creative Skills",
    description: "Design wireframes, user flows, interactive prototypes, and design systems using Figma.",
    icon: "🎨",
    keywords: ["ui ux", "figma", "product design", "wireframing", "prototyping", "user research"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "skill_graphic_design",
    name: "Learn Graphic Design & Branding",
    category: "skills",
    categoryName: "Skills",
    subcategory: "Creative Skills",
    description: "Master Photoshop, Illustrator, typography, color theory, and logo branding.",
    icon: "🖼️",
    keywords: ["graphic design", "photoshop", "illustrator", "branding", "logo", "canva"],
    difficulty: "Low",
    estimatedDuration: "2-4 Months"
  },

  // ==========================================
  // 🏃 8. FITNESS & HEALTHY LIFESTYLE
  // ==========================================
  {
    id: "fit_overall",
    name: "Get Fit & Build Strength",
    category: "fitness",
    categoryName: "Fitness & Healthy Lifestyle",
    subcategory: "Physical Fitness",
    description: "Build lean muscle, increase functional physical strength, and establish a weekly workout regimen.",
    icon: "🏋️",
    keywords: ["fitness", "gym", "workout", "strength", "exercise", "muscle", "health"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "fit_running_5k",
    name: "Run 5 km / Start Running",
    category: "fitness",
    categoryName: "Fitness & Healthy Lifestyle",
    subcategory: "Cardio & Running",
    description: "Follow a Couch-to-5K plan to build endurance, stamina, and running consistency.",
    icon: "🏃",
    keywords: ["running", "5k", "jogging", "cardio", "stamina", "marathon"],
    difficulty: "Medium",
    estimatedDuration: "2-3 Months"
  },
  {
    id: "fit_swimming",
    name: "Learn / Master Swimming",
    category: "fitness",
    categoryName: "Fitness & Healthy Lifestyle",
    subcategory: "Sports Fitness",
    description: "Learn freestyle, breaststroke, backstroke techniques, and build full-body endurance.",
    icon: "🏊",
    keywords: ["swimming", "swim", "water fitness", "pool", "stamina"],
    difficulty: "Low",
    estimatedDuration: "1-2 Months"
  },
  {
    id: "fit_healthy_habits",
    name: "Build Healthy Lifestyle & Sleep Habits",
    category: "fitness",
    categoryName: "Fitness & Healthy Lifestyle",
    subcategory: "Healthy Habits",
    description: "Optimize circadian rhythm, achieve 7-8 hours quality sleep, and maintain balanced nutrition.",
    icon: "🌙",
    keywords: ["sleep", "healthy habits", "nutrition", "diet", "lifestyle", "energy"],
    difficulty: "Low",
    estimatedDuration: "1-2 Months"
  },

  // ==========================================
  // 🌱 9. PERSONAL DEVELOPMENT
  // ==========================================
  {
    id: "pd_discipline",
    name: "Build Discipline & Stop Procrastinating",
    category: "personal_dev",
    categoryName: "Personal Development",
    subcategory: "Self Mastery",
    description: "Overcome delay habits using impulse control, time-blocking, and daily accountability.",
    icon: "🛡️",
    keywords: ["discipline", "procrastination", "focus", "willpower", "self control"],
    difficulty: "Medium",
    estimatedDuration: "1-3 Months"
  },
  {
    id: "pd_wake_early",
    name: "Wake Up Early (5 AM / 6 AM Routine)",
    category: "personal_dev",
    categoryName: "Personal Development",
    subcategory: "Self Mastery",
    description: "Establish an empowering morning routine with exercise, reading, and deep focus.",
    icon: "🌅",
    keywords: ["wake up early", "morning routine", "5 am club", "habits", "discipline"],
    difficulty: "Medium",
    estimatedDuration: "1 Month"
  },
  {
    id: "pd_read_books",
    name: "Read 12+ Non-Fiction Books a Year",
    category: "personal_dev",
    categoryName: "Personal Development",
    subcategory: "Continuous Learning",
    description: "Build a daily reading habit of 20 pages/day in self-help, business, history, and science.",
    icon: "📚",
    keywords: ["reading", "books", "book worm", "learning", "knowledge", "reading habit"],
    difficulty: "Low",
    estimatedDuration: "1 Year"
  },

  // ==========================================
  // 💰 10. FINANCE
  // ==========================================
  {
    id: "fin_personal_finance",
    name: "Learn Personal Finance & Budgeting",
    category: "finance",
    categoryName: "Finance",
    subcategory: "Money Management",
    description: "Track monthly expenses, create realistic budget categories, and avoid high-interest debt.",
    icon: "💰",
    keywords: ["finance", "personal finance", "budgeting", "savings", "money", "expenses"],
    difficulty: "Low",
    estimatedDuration: "1-3 Months"
  },
  {
    id: "fin_investing",
    name: "Learn Investing & Stock Market Basics",
    category: "finance",
    categoryName: "Finance",
    subcategory: "Investing Education",
    description: "Understand fundamental analysis, SIP mutual funds, index funds, and long-term wealth building.",
    icon: "📈",
    keywords: ["investing", "stocks", "mutual funds", "sip", "stock market", "financial planning"],
    difficulty: "Medium",
    estimatedDuration: "2-4 Months"
  },

  // ==========================================
  // 🌐 11. LANGUAGES
  // ==========================================
  {
    id: "lang_english",
    name: "Learn / Master English Language",
    category: "languages",
    categoryName: "Languages",
    subcategory: "Global Languages",
    description: "Achieve conversational or advanced fluency in English reading, writing, and speaking.",
    icon: "🇬🇧",
    keywords: ["english", "learn english", "grammar", "speaking", "language"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "lang_french",
    name: "Learn French (Beginner to B1/B2)",
    category: "languages",
    categoryName: "Languages",
    subcategory: "Global Languages",
    description: "Master French vocabulary, grammar, listening, and basic conversational fluency.",
    icon: "🇫🇷",
    keywords: ["french", "francais", "delf", "learn french", "foreign language"],
    difficulty: "Medium",
    estimatedDuration: "4-8 Months"
  },
  {
    id: "lang_german",
    name: "Learn German (A1 to B2 Level)",
    category: "languages",
    categoryName: "Languages",
    subcategory: "Global Languages",
    description: "Learn German grammar cases, vocabulary, and exam prep for Goethe Institute certifications.",
    icon: "🇩🇪",
    keywords: ["german", "deutsch", "goethe", "learn german", "germany study"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "lang_japanese",
    name: "Learn Japanese (JLPT N5 to N3)",
    category: "languages",
    categoryName: "Languages",
    subcategory: "Global Languages",
    description: "Master Hiragana, Katakana, basic Kanji characters, and listening comprehension.",
    icon: "🇯🇵",
    keywords: ["japanese", "jlpt", "kanji", "hiragana", "japan"],
    difficulty: "High",
    estimatedDuration: "6-12 Months"
  },
  {
    id: "lang_hindi",
    name: "Learn Spoken Hindi",
    category: "languages",
    categoryName: "Languages",
    subcategory: "Indian Languages",
    description: "Learn everyday conversational Hindi vocabulary, sentence structure, and pronunciation.",
    icon: "🇮🇳",
    keywords: ["hindi", "spoken hindi", "indian language"],
    difficulty: "Low",
    estimatedDuration: "2-4 Months"
  },

  // ==========================================
  // 🎨 12. HOBBIES & LIFESTYLE
  // ==========================================
  {
    id: "hob_guitar",
    name: "Learn Acoustic / Electric Guitar",
    category: "hobbies",
    categoryName: "Hobbies & Lifestyle",
    subcategory: "Music & Performing Arts",
    description: "Master basic open chords, strumming patterns, fingerpicking, and favorite songs.",
    icon: "🎸",
    keywords: ["guitar", "music", "chords", "instrument", "play guitar"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "hob_chess",
    name: "Master Chess Fundamentals & Strategy",
    category: "hobbies",
    categoryName: "Hobbies & Lifestyle",
    subcategory: "Mind Sports",
    description: "Learn tactical patterns, opening principles, endgame technique, and raise ELO rating.",
    icon: "♟️",
    keywords: ["chess", "elo", "tactics", "strategy", "chess.com", "mind game"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },
  {
    id: "hob_content_creator",
    name: "Become a Content Creator / YouTuber",
    category: "hobbies",
    categoryName: "Hobbies & Lifestyle",
    subcategory: "Media & Creation",
    description: "Script, record, edit, and publish engaging video content for YouTube or social channels.",
    icon: "📹",
    keywords: ["youtube", "content creator", "vlogging", "reels", "social media"],
    difficulty: "Medium",
    estimatedDuration: "3-6 Months"
  },

  // ==========================================
  // 🧭 13. CAREER EXPLORATION
  // ==========================================
  {
    id: "exp_career_path",
    name: "Explore Career Options & Discover Strengths",
    category: "career_exploration",
    categoryName: "Career Exploration",
    subcategory: "Self Discovery",
    description: "Take personality & skill assessments to compare technical, civil, defence, and corporate paths.",
    icon: "🧭",
    keywords: ["career exploration", "strengths", "assessment", "career choice", "future"],
    difficulty: "Low",
    estimatedDuration: "1 Month"
  },

  // ==========================================
  // ➕ 14. CUSTOM GOAL
  // ==========================================
  {
    id: "custom_goal_option",
    name: "Create Your Own Custom Goal",
    category: "custom",
    categoryName: "Create Your Own Goal",
    subcategory: "Custom Goal",
    description: "Type any specific personal, career, academic, or military goal to generate a custom roadmap.",
    icon: "➕",
    keywords: ["custom", "other", "create", "new", "own goal", "special"],
    difficulty: "Variable",
    estimatedDuration: "Custom"
  }
];

/**
 * Filter and search goals based on category and query string.
 */
export function searchGoals(query = "", category = "all") {
  const cleanQuery = query.trim().toLowerCase();
  
  return RAW_GOALS.filter(goal => {
    // Category match
    const matchesCategory = category === "all" || goal.category === category;
    if (!matchesCategory) return false;

    // Search query match
    if (!cleanQuery) return true;

    const matchesName = goal.name.toLowerCase().includes(cleanQuery);
    const matchesCategoryName = goal.categoryName.toLowerCase().includes(cleanQuery);
    const matchesSubcategory = goal.subcategory?.toLowerCase().includes(cleanQuery) || false;
    const matchesDescription = goal.description.toLowerCase().includes(cleanQuery);
    const matchesKeywords = goal.keywords.some(kw => kw.toLowerCase().includes(cleanQuery));

    return matchesName || matchesCategoryName || matchesSubcategory || matchesDescription || matchesKeywords;
  });
}

/**
 * Find goal by ID
 */
export function getGoalById(goalId) {
  return RAW_GOALS.find(g => g.id === goalId) || null;
}

/**
 * Checks if a given goal title is a predefined library goal.
 * Returns false if it is custom or not in the library.
 */
export function isPredefinedGoal(goalTitle = "") {
  if (!goalTitle) return false;
  const clean = String(goalTitle).trim().toLowerCase();
  if (clean === "create your own custom goal" || clean === "create your own goal" || clean === "custom goal") {
    return false;
  }
  return RAW_GOALS.some(g => g.id !== "custom_goal_option" && g.name.toLowerCase() === clean);
}
