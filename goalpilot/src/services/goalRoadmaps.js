// GoalPilot AI - Comprehensive Goal-Specific Roadmap Generator Service

export const GOAL_ROADMAPS = {
  "IAS": {
    goalId: "IAS",
    title: "IAS (Indian Administrative Service) Master Roadmap",
    category: "Civil Services",
    icon: "🏛️",
    targetExam: "UPSC Civil Services Examination (CSE)",
    eligibility: {
      degree: "Graduation Degree in any discipline from a recognized University",
      ageLimit: "21 to 32 Years (General) with relaxation for reserved categories",
      attempts: "6 Attempts (General), 9 (OBC), Unlimited (SC/ST)",
      keyQualities: "Analytical thinking, Administrative leadership, Integrity, Policy comprehension"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: NCERT Foundation & Newspaper Routine",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ias_p1_m1", title: "NCERT History & Polity (Class 6 to 12)", completed: true, estimatedHours: 120 },
          { id: "ias_p1_m2", title: "NCERT Geography & Economy Foundations", completed: true, estimatedHours: 100 },
          { id: "ias_p1_m3", title: "Daily Hindu / Indian Express Editorial & Notes Routine", completed: true, estimatedHours: 90 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Standard Reference Books & Optional Subject",
        duration: "Months 4 - 8",
        status: "In Progress",
        progress: 65,
        milestones: [
          { id: "ias_p2_m1", title: "Indian Polity by M. Laxmikanth (Complete Mastery)", completed: true, estimatedHours: 140 },
          { id: "ias_p2_m2", title: "Modern Indian History by Spectrum (Rajiv Ahir)", completed: true, estimatedHours: 90 },
          { id: "ias_p2_m3", title: "Optional Subject Selection & Paper-1 Completion", completed: false, estimatedHours: 180 },
          { id: "ias_p2_m4", title: "Indian Economy by Ramesh Singh & Economic Survey", completed: false, estimatedHours: 110 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Mains Answer Writing & CSAT Practice",
        duration: "Months 9 - 11",
        status: "Upcoming",
        progress: 20,
        milestones: [
          { id: "ias_p3_m1", title: "Ethics, Integrity & Aptitude (GS Paper 4) Case Studies", completed: false, estimatedHours: 100 },
          { id: "ias_p3_m2", title: "Daily Mains Answer Writing (2 Answers/Day)", completed: false, estimatedHours: 120 },
          { id: "ias_p3_m3", title: "CSAT Paper-2 Quantitative Aptitude & Comprehension", completed: false, estimatedHours: 60 }
        ]
      },
      {
        phaseNum: 4,
        title: "Phase 4: Prelims Mock Test Series & Personality Test",
        duration: "Months 12+",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "ias_p4_m1", title: "Attempt 35+ Full Length Prelims Mock Tests", completed: false, estimatedHours: 140 },
          { id: "ias_p4_m2", title: "DAF (Detailed Application Form) & Mock Personality Interviews", completed: false, estimatedHours: 50 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Indian Polity", author: "M. Laxmikanth", subject: "Polity & Constitution" },
      { title: "A Brief History of Modern India", author: "Spectrum (Rajiv Ahir)", subject: "Modern History" },
      { title: "Certificate Physical & Human Geography", author: "G.C. Leong", subject: "Geography" },
      { title: "Indian Economy", author: "Ramesh Singh / Nitin Singhania", subject: "Economy" },
      { title: "Lexicon for Ethics, Integrity & Aptitude", author: "Chronicle / Subba Rao", subject: "Ethics (GS4)" }
    ],
    syllabus: [
      { paper: "Prelims GS Paper 1", topics: "Current Events, History of India, World Geography, Indian Polity, Economic Development, General Science, Environmental Ecology" },
      { paper: "Prelims CSAT Paper 2", topics: "Comprehension, Interpersonal Skills, Logical Reasoning, Decision Making, Basic Numeracy (Class X level)" },
      { paper: "Mains GS 1", topics: "Indian Culture, Modern History, Freedom Struggle, World Geography, Society" },
      { paper: "Mains GS 2", topics: "Governance, Constitution, Polity, Social Justice, International Relations" },
      { paper: "Mains GS 3", topics: "Technology, Economic Development, Bio-diversity, Environment, Security & Disaster Management" },
      { paper: "Mains GS 4", topics: "Ethics, Integrity, Aptitude, Emotional Intelligence, Case Studies" }
    ],
    dailyPlan: [
      { time: "06:00 AM - 08:00 AM", activity: "Current Affairs Reading (The Hindu / Indian Express) & Editorial Analysis" },
      { time: "09:00 AM - 12:00 PM", activity: "GS Core Subject Slot 1 (Polity / History / Geography / Economy)" },
      { time: "02:00 PM - 05:00 PM", activity: "Optional Subject Preparation & Notes Making" },
      { time: "06:00 PM - 07:30 PM", activity: "Mains Answer Writing Practice (2 Questions Daily)" },
      { time: "08:30 PM - 10:00 PM", activity: "CSAT Practice & Revision of Day's Notes" }
    ]
  },

  "IPS": {
    goalId: "IPS",
    title: "IPS (Indian Police Service) Master Roadmap",
    category: "Civil Services",
    icon: "🛡️",
    targetExam: "UPSC Civil Services Examination (CSE) + Physical Fitness Standards",
    eligibility: {
      degree: "Bachelor's Degree in any discipline",
      ageLimit: "21 to 32 Years (General category)",
      physicalStandards: "Height: 165 cm (Male), 150 cm (Female). Chest expansion 5 cm. Eye vision standards.",
      keyQualities: "Courage, Physical Endurance, Crisis Management, Law Enforcement Leadership"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Civil Services Foundation & Physical Routine",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ips_p1_m1", title: "NCERT Foundation & Constitution Study", completed: true, estimatedHours: 120 },
          { id: "ips_p1_m2", title: "Physical Fitness & Running Schedule (5 km / Day)", completed: true, estimatedHours: 60 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Internal Security, Law & GS Subjects",
        duration: "Months 4 - 8",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "ips_p2_m1", title: "M. Laxmikanth Polity & Law Enforcement Systems", completed: true, estimatedHours: 130 },
          { id: "ips_p2_m2", title: "Internal Security & Cyber Crime Challenges in India", completed: false, estimatedHours: 80 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Mains & Optional Mastery",
        duration: "Months 9 - 11",
        status: "Upcoming",
        progress: 15,
        milestones: [
          { id: "ips_p3_m1", title: "Optional Subject (e.g. Criminology, Public Admin, Sociology)", completed: false, estimatedHours: 160 },
          { id: "ips_p3_m2", title: "Mains Test Series & Answer Precision", completed: false, estimatedHours: 100 }
        ]
      },
      {
        phaseNum: 4,
        title: "Phase 4: Prelims Mocks & Physical Board Medical Test",
        duration: "Months 12+",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "ips_p4_m1", title: "Attempt 30+ Prelims Full Length Tests", completed: false, estimatedHours: 120 },
          { id: "ips_p4_m2", title: "IPS Medical Board Medical Verification Prep", completed: false, estimatedHours: 30 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Indian Polity", author: "M. Laxmikanth", subject: "Polity" },
      { title: "Challenges to Internal Security of India", author: "Ashok Kumar (IPS)", subject: "Internal Security (GS3)" },
      { title: "Modern History of India", author: "Spectrum", subject: "History" },
      { title: "Ethics, Integrity and Aptitude", author: "Subba Rao", subject: "Ethics (GS4)" }
    ],
    dailyPlan: [
      { time: "05:30 AM - 07:00 AM", activity: "Physical Workout, Running & Endurance Training" },
      { time: "07:30 AM - 09:00 AM", activity: "Current Affairs & Editorial Reading" },
      { time: "10:00 AM - 01:00 PM", activity: "GS Core Subjects (Polity / Security / History)" },
      { time: "03:00 PM - 06:00 PM", activity: "Optional Subject Study & Answer Writing" },
      { time: "08:00 PM - 09:30 PM", activity: "CSAT & Previous Years UPSC Questions Revision" }
    ]
  },

  "IFS": {
    goalId: "IFS",
    title: "IFS (Indian Foreign Service) Diplomatic Master Roadmap",
    category: "Civil Services",
    icon: "🌐",
    targetExam: "UPSC Civil Services Examination (CSE)",
    eligibility: {
      degree: "Bachelor's Degree in any discipline",
      ageLimit: "21 to 32 Years (General)",
      keyQualities: "Foreign Policy, International Relations, Cultural Diplomacy, Languages"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: UPSC Foundation & World History",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ifs_p1_m1", title: "World History & International Organizations", completed: true, estimatedHours: 110 },
          { id: "ifs_p1_m2", title: "NCERT Polity, Geography & Diplomatic History", completed: true, estimatedHours: 90 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: International Relations (GS Paper 2) & Foreign Policy",
        duration: "Months 4 - 8",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "ifs_p2_m1", title: "India's Foreign Policy by Rajiv Sikri", completed: true, estimatedHours: 130 },
          { id: "ifs_p2_m2", title: "Bilateral Agreements & Geopolitical Summits", completed: false, estimatedHours: 90 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Challenge and Strategy: Rethinking India's Foreign Policy", author: "Rajiv Sikri", subject: "Diplomacy" },
      { title: "Does the Elephant Dance?", author: "David M. Malone", subject: "International Relations" }
    ],
    dailyPlan: [
      { time: "07:00 AM - 09:00 AM", activity: "Global Current Affairs & Diplomatic News" },
      { time: "10:00 AM - 01:00 PM", activity: "GS Paper 2 International Relations Study" },
      { time: "03:00 PM - 06:00 PM", activity: "Foreign Language & Essay Writing" }
    ]
  },

  "Indian Air Force": {
    goalId: "Indian Air Force",
    title: "Indian Air Force (IAF) Flying / Technical Officer Roadmap",
    category: "Defense Forces",
    icon: "✈️",
    targetExam: "AFCAT (Air Force Common Admission Test) / CDS Entry",
    eligibility: {
      degree: "B.E / B.Tech or Graduation with Physics & Mathematics in 10+2",
      ageLimit: "20 to 24 Years for Flying Branch, up to 26 for Ground Duty/Technical",
      physicalStandards: "Strict height (min 162.5 cm for flying), vision (6/6), leg length criteria, and PABT/CPSS test.",
      keyQualities: "Spatial Reasoning, Quick Reflexes, Officer Like Qualities (OLQ), Leadership"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: AFCAT Written Exam Mastery & Speed Math",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "iaf_p1_m1", title: "Verbal Ability & English Comprehension Practice", completed: true, estimatedHours: 50 },
          { id: "iaf_p1_m2", title: "Numerical Ability & Reasoning Spatial Ability Tests", completed: true, estimatedHours: 70 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: EKT (Engineering Knowledge Test) for Technical Branch",
        duration: "Months 4 - 5",
        status: "In Progress",
        progress: 70,
        milestones: [
          { id: "iaf_p2_m1", title: "Core Engineering Concepts (Mechanical/Electrical/CS)", completed: true, estimatedHours: 80 },
          { id: "iaf_p2_m2", title: "General Awareness & Air Force Aviation Knowledge", completed: false, estimatedHours: 40 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: AFSB (Air Force Selection Board) 5-Day Interview",
        duration: "Months 6 - 8",
        status: "Upcoming",
        progress: 25,
        milestones: [
          { id: "iaf_p3_m1", title: "Screening Test (OIR & PPDT Image Narration)", completed: false, estimatedHours: 40 },
          { id: "iaf_p3_m2", title: "Psychological Tests (TAT, WAT, SRT, SDT)", completed: false, estimatedHours: 60 },
          { id: "iaf_p3_m3", title: "GTO Tasks (Group Discussion, Obstacle Course, Command Task)", completed: false, estimatedHours: 50 }
        ]
      },
      {
        phaseNum: 4,
        title: "Phase 4: CPSS (Computerized Pilot Selection System) & Medicals",
        duration: "Months 9+",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "iaf_p4_m1", title: "CPSS Pilot Aptitude Simulator Preparation", completed: false, estimatedHours: 30 },
          { id: "iaf_p4_m2", title: "Air Force Central Medical Establishment (AFCME) Examination", completed: false, estimatedHours: 20 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "AFCAT Self Study Guide", author: "Arihant Experts", subject: "AFCAT Written" },
      { title: "SSB Interview: The Complete Guide", author: "Dr. N.K. Natarajan", subject: "AFSB Interview" },
      { title: "SSB OIR & PPDT Practice Guide", author: "SSBCrack", subject: "Screening Test" }
    ],
    dailyPlan: [
      { time: "05:30 AM - 07:00 AM", activity: "Physical Running, Obstacles & Pushups Workout" },
      { time: "08:30 AM - 11:00 AM", activity: "Numerical Ability & Spatial Reasoning Drills" },
      { time: "01:30 PM - 04:00 PM", activity: "EKT Core Technical Engineering Concepts" },
      { time: "05:00 PM - 06:30 PM", activity: "Psychological Test Practice (WAT / SRT / Picture Story)" },
      { time: "08:00 PM - 09:30 PM", activity: "Current Affairs & Lecturette Preparation" }
    ]
  },

  "Indian Navy": {
    goalId: "Indian Navy",
    title: "Indian Navy Executive / Technical Officer Roadmap",
    category: "Defense Forces",
    icon: "⚓",
    targetExam: "INET (Indian Navy Entrance Test) / CDS Entry",
    eligibility: {
      degree: "B.E / B.Tech or Graduation with 60% aggregate",
      ageLimit: "19 to 24 Years depending on branch entry",
      physicalStandards: "Naval eye standards, height criteria, swimming requirement",
      keyQualities: "Maritime Leadership, Resilience, Technical Command"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: INET Written Exam Preparation",
        duration: "Months 1 - 3",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "navy_p1_m1", title: "Mathematics & Reasoning Mastery", completed: true, estimatedHours: 80 },
          { id: "navy_p1_m2", title: "General Knowledge & Naval Maritime Awareness", completed: false, estimatedHours: 60 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: SSB Interview & GTO Preparation",
        duration: "Months 4 - 6",
        status: "Upcoming",
        progress: 10,
        milestones: [
          { id: "navy_p2_m1", title: "Psychological Battery & Personal Interview Questions", completed: false, estimatedHours: 70 },
          { id: "navy_p2_m2", title: "Group Testing Officer (GTO) Tasks & Physical Stamina", completed: false, estimatedHours: 50 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "INET Officer Entry Guide", author: "Arihant Experts", subject: "INET Exam" },
      { title: "SSB Interview Secrets", author: "Commander Natarajan", subject: "SSB" }
    ],
    dailyPlan: [
      { time: "06:00 AM - 07:30 AM", activity: "Morning Running & Swimming Training" },
      { time: "09:00 AM - 12:00 PM", activity: "INET Math & Technical Core Subjects" },
      { time: "02:00 PM - 05:00 PM", activity: "SSB Psychology & Current Affairs" }
    ]
  },

  "Indian Army": {
    goalId: "Indian Army",
    title: "Indian Army Commissioned Officer Roadmap",
    category: "Defense Forces",
    icon: "🪖",
    targetExam: "CDS (Combined Defence Services) / NDA / TGC Entry",
    eligibility: {
      degree: "Graduation Degree for CDS / B.E/B.Tech for TGC / 12th for NDA",
      ageLimit: "19 to 24 Years for IMA / OTA entry",
      physicalStandards: "Height 157.5 cm (Male), 152 cm (Female), Endurance test",
      keyQualities: "Valour, Tactical Command, Officer Like Qualities (OLQ)"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: CDS Written Exam Preparation",
        duration: "Months 1 - 4",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "army_p1_m1", title: "English & General Knowledge (CDS Syllabus)", completed: true, estimatedHours: 100 },
          { id: "army_p1_m2", title: "Elementary Mathematics (IMA/INA entry)", completed: true, estimatedHours: 90 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: SSB 5-Day Selection Board Training",
        duration: "Months 5 - 7",
        status: "In Progress",
        progress: 50,
        milestones: [
          { id: "army_p2_m1", title: "Screening PPDT & Story Writing", completed: true, estimatedHours: 40 },
          { id: "army_p2_m2", title: "Group Testing Tasks & Individual Obstacles", completed: false, estimatedHours: 60 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Pathfinder CDS Examination", author: "Arihant Experts", subject: "CDS Exam" },
      { title: "How to Crack SSB Interviews", author: "Major NK Natarajan", subject: "SSB Interview" }
    ],
    dailyPlan: [
      { time: "05:00 AM - 06:30 AM", activity: "Physical Fitness, Running & Cross-fit Workout" },
      { time: "08:30 AM - 11:30 AM", activity: "CDS General Knowledge & History/Polity" },
      { time: "02:00 PM - 05:00 PM", activity: "SSB Lecturette & Current International News" }
    ]
  },

  "AI Engineer": {
    goalId: "AI Engineer",
    title: "AI & Machine Learning Engineer Master Roadmap",
    category: "Technology",
    icon: "🤖",
    targetExam: "Industry Hiring & AI Portfolio Demonstration",
    eligibility: {
      degree: "B.Tech / B.E in CS/IT/ECE/AI or relevant STEM background",
      skills: "Python, Math (Linear Algebra, Calculus), PyTorch, MLOps, LLMs, RAG",
      keyQualities: "Problem Solving, Neural Network Design, Pipeline Optimization"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Math Foundations & Advanced Python",
        duration: "Months 1 - 2",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ai_p1_m1", title: "Python Advanced OOP & Data Structures", completed: true, estimatedHours: 40 },
          { id: "ai_p1_m2", title: "Linear Algebra & Calculus for Machine Learning", completed: true, estimatedHours: 35 },
          { id: "ai_p1_m3", title: "NumPy, Pandas & Data Preprocessing", completed: true, estimatedHours: 30 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Supervised & Unsupervised Machine Learning",
        duration: "Months 3 - 4",
        status: "In Progress",
        progress: 75,
        milestones: [
          { id: "ai_p2_m1", title: "Regression, Classification & Decision Trees", completed: true, estimatedHours: 45 },
          { id: "ai_p2_m2", title: "Scikit-Learn Evaluation Metrics & Hyperparameter Tuning", completed: true, estimatedHours: 30 },
          { id: "ai_p2_m3", title: "Feature Engineering & Dimensionality Reduction (PCA)", completed: false, estimatedHours: 25 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Deep Learning, Neural Networks & PyTorch",
        duration: "Months 5 - 7",
        status: "Upcoming",
        progress: 20,
        milestones: [
          { id: "ai_p3_m1", title: "PyTorch Neural Networks Architecture", completed: true, estimatedHours: 50 },
          { id: "ai_p3_m2", title: "CNNs for Computer Vision & Object Detection", completed: false, estimatedHours: 40 },
          { id: "ai_p3_m3", title: "Transformers, Attention Mechanisms & LLM Fine-Tuning", completed: false, estimatedHours: 60 }
        ]
      },
      {
        phaseNum: 4,
        title: "Phase 4: MLOps, Vector DBs & Generative AI Agents",
        duration: "Months 8+",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "ai_p4_m1", title: "RAG Architecture with Pinecone & LangChain", completed: false, estimatedHours: 45 },
          { id: "ai_p4_m2", title: "FastAPI Backend & Docker Containerization", completed: false, estimatedHours: 35 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow", author: "Aurélien Géron", subject: "ML & DL" },
      { title: "Deep Learning with PyTorch", author: "Eli Stevens & Luca Antiga", subject: "PyTorch" },
      { title: "Designing Machine Learning Systems", author: "Chip Huyen", subject: "MLOps" }
    ],
    dailyPlan: [
      { time: "07:00 AM - 09:00 AM", activity: "Math & Theory Concept Review (Deep Learning Papers)" },
      { time: "10:00 AM - 01:00 PM", activity: "Hands-on PyTorch Coding & Model Training" },
      { time: "03:00 PM - 05:30 PM", activity: "Data Structures & LeetCode Problem Solving" },
      { time: "08:00 PM - 09:30 PM", activity: "AI Project Integration (RAG / FastAPI Agent)" }
    ]
  },

  "Software Engineer": {
    goalId: "Software Engineer",
    title: "Full-Stack Software Engineer Master Roadmap",
    category: "Technology",
    icon: "💻",
    targetExam: "Tech Company Interviews & System Design",
    eligibility: {
      degree: "B.Tech / B.E / B.Sc in CS or Self-Taught Developer",
      skills: "React, Node.js, Express, Databases (SQL/NoSQL), Git, System Design",
      keyQualities: "Code Quality, Architecture, Scalability"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Data Structures & Algorithms Mastery",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "se_p1_m1", title: "Arrays, Strings, Linked Lists & Trees", completed: true, estimatedHours: 60 },
          { id: "se_p1_m2", title: "Dynamic Programming & Graph Algorithms", completed: true, estimatedHours: 70 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Modern Frontend & React 19 Ecosystem",
        duration: "Months 4 - 5",
        status: "In Progress",
        progress: 80,
        milestones: [
          { id: "se_p2_m1", title: "React Components, State & Custom Hooks", completed: true, estimatedHours: 50 },
          { id: "se_p2_m2", title: "Tailwind CSS & Glassmorphism Responsive Design", completed: true, estimatedHours: 35 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Node.js Backend & Cloud Databases",
        duration: "Months 6 - 7",
        status: "Upcoming",
        progress: 30,
        milestones: [
          { id: "se_p3_m1", title: "Express RESTful APIs & MongoDB Schemas", completed: true, estimatedHours: 45 },
          { id: "se_p3_m2", title: "System Design Fundamentals (Caching, Load Balancing)", completed: false, estimatedHours: 40 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", subject: "DSA" },
      { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", subject: "System Design" }
    ],
    dailyPlan: [
      { time: "08:00 AM - 10:00 AM", activity: "LeetCode Data Structures Problem Solving" },
      { time: "11:00 AM - 02:00 PM", activity: "React & Node.js Full-Stack Application Coding" },
      { time: "04:00 PM - 06:00 PM", activity: "System Design Study & Architecture Reading" }
    ]
  },

  "Data Scientist": {
    goalId: "Data Scientist",
    title: "Data Scientist & Analytics Architect Roadmap",
    category: "Technology",
    icon: "📊",
    targetExam: "Data Analytics & ML Technical Hiring",
    eligibility: {
      degree: "B.Tech / B.Sc / M.Sc in Statistics, Math, CS or Data Science",
      skills: "Python, SQL, R, Tableau, Machine Learning, Statistical Inference",
      keyQualities: "Data Storytelling, Statistical Rigor, Hypothesis Testing"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Statistics & Advanced SQL Mastery",
        duration: "Months 1 - 2",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ds_p1_m1", title: "Probability Distributions, Hypothesis Testing & A/B Testing", completed: true, estimatedHours: 50 },
          { id: "ds_p1_m2", title: "Advanced SQL Queries, Window Functions & CTEs", completed: true, estimatedHours: 40 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Data Wrangling & Predictive Analytics",
        duration: "Months 3 - 5",
        status: "In Progress",
        progress: 70,
        milestones: [
          { id: "ds_p2_m1", title: "Pandas Data Cleaning & Exploratory Data Analysis (EDA)", completed: true, estimatedHours: 55 },
          { id: "ds_p2_m2", title: "Scikit-Learn Machine Learning & Time-Series Forecasting", completed: false, estimatedHours: 60 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Practical Statistics for Data Scientists", author: "Peter Bruce & Andrew Bruce", subject: "Statistics" },
      { title: "Python for Data Analysis", author: "Wes McKinney", subject: "Pandas & Data Wrangling" }
    ],
    dailyPlan: [
      { time: "08:00 AM - 10:00 AM", activity: "Statistical Concepts & A/B Testing Problems" },
      { time: "11:00 AM - 01:30 PM", activity: "Exploratory Data Analysis with Python & Pandas" },
      { time: "03:00 PM - 05:30 PM", activity: "SQL Queries & Tableau Dashboard Building" }
    ]
  },

  "Cybersecurity Specialist": {
    goalId: "Cybersecurity Specialist",
    title: "Cybersecurity & Ethical Hacking Master Roadmap",
    category: "Technology",
    icon: "🔐",
    targetExam: "CEH / CompTIA Security+ / OSCP Certification",
    eligibility: {
      degree: "B.Tech / B.Sc in CS, IT or Cyber Security",
      skills: "Networking (TCP/IP), Linux Shell, Cryptography, Penetration Testing",
      keyQualities: "Vulnerability Scanning, Incident Response, Ethical Mindset"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Computer Networking & Linux Security",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "sec_p1_m1", title: "TCP/IP Protocol Suite, Wireshark & Packet Analysis", completed: true, estimatedHours: 60 },
          { id: "sec_p1_m2", title: "Linux Administration & Bash Automation Scripts", completed: true, estimatedHours: 50 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Ethical Hacking & Web Vulnerabilities",
        duration: "Months 4 - 6",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "sec_p2_m1", title: "OWASP Top 10 Security Risks & Burp Suite Penetration", completed: true, estimatedHours: 70 },
          { id: "sec_p2_m2", title: "Metasploit, Nmap & Network Reconnaissance", completed: false, estimatedHours: 65 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "The Web Application Hacker's Handbook", author: "Dafydd Stuttard", subject: "App Security" },
      { title: "CompTIA Security+ Study Guide", author: "Mike Chapple", subject: "Security Basics" }
    ],
    dailyPlan: [
      { time: "07:30 AM - 09:30 AM", activity: "Networking Protocols & Wireshark Analysis" },
      { time: "11:00 AM - 02:00 PM", activity: "TryHackMe / HackTheBox Penetration Practice" },
      { time: "04:00 PM - 06:30 PM", activity: "Python Automation for Security Auditing" }
    ]
  },

  "Doctor": {
    goalId: "Doctor",
    title: "Doctor (MBBS / Medical Specialization) Roadmap",
    category: "Healthcare",
    icon: "🩺",
    targetExam: "NEET UG / NEET PG / NEXT Examination",
    eligibility: {
      degree: "10+2 with Physics, Chemistry & Biology (NEET UG) -> MBBS Degree",
      ageLimit: "Minimum 17 years",
      keyQualities: "Clinical Precision, Empathy, Lifelong Medical Study"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: PCB Mastery (Physics, Chemistry, Biology)",
        duration: "Months 1 - 6",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "doc_p1_m1", title: "NCERT Biology Line-by-Line Mastery", completed: true, estimatedHours: 150 },
          { id: "doc_p1_m2", title: "Organic & Inorganic Chemistry Drills", completed: true, estimatedHours: 120 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Anatomy, Physiology & Pathology (MBBS Core)",
        duration: "Months 7 - 12",
        status: "In Progress",
        progress: 50,
        milestones: [
          { id: "doc_p2_m1", title: "Human Anatomy & Histology Dissection Study", completed: true, estimatedHours: 180 },
          { id: "doc_p2_m2", title: "Pharmacology & Clinical Pathology", completed: false, estimatedHours: 160 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "NCERT Biology Class 11 & 12", author: "NCERT", subject: "Biology" },
      { title: "BD Chaurasia's Human Anatomy", author: "BD Chaurasia", subject: "Anatomy" }
    ],
    dailyPlan: [
      { time: "06:30 AM - 09:30 AM", activity: "Biology / Pathology Diagrammatic Study" },
      { time: "11:00 AM - 02:00 PM", activity: "Clinical Case Studies & Organic Chemistry" },
      { time: "04:00 PM - 07:00 PM", activity: "NEET / NEXT Mock Question Solving" }
    ]
  },

  "CA": {
    goalId: "CA",
    title: "Chartered Accountant (CA) Master Roadmap",
    category: "Finance & Accounting",
    icon: "📈",
    targetExam: "ICAI CA Foundation -> Intermediate -> Final Exam",
    eligibility: {
      degree: "10+2 for Foundation or Graduation for Direct Entry",
      practicalTraining: "3 Years Articleship Training under Practicing CA",
      keyQualities: "Auditing Rigor, Tax Compliance, Financial Accounting"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: CA Foundation (Principles of Accounting & Law)",
        duration: "Months 1 - 4",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ca_p1_m1", title: "Accounting Principles & Business Laws", completed: true, estimatedHours: 100 },
          { id: "ca_p1_m2", title: "Business Mathematics, Logical Reasoning & Statistics", completed: true, estimatedHours: 90 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: CA Intermediate (Group 1 & Group 2)",
        duration: "Months 5 - 12",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "ca_p2_m1", title: "Advanced Accounting & Taxation (Direct/Indirect)", completed: true, estimatedHours: 160 },
          { id: "ca_p2_m2", title: "Auditing & Code of Ethics", completed: false, estimatedHours: 120 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "ICAI Study Modules", author: "ICAI", subject: "All Papers" },
      { title: "Taxmann's Direct Taxes", author: "Dr. Vinod K. Singhania", subject: "Taxation" }
    ],
    dailyPlan: [
      { time: "07:00 AM - 10:00 AM", activity: "Advanced Accounting Problems Solving" },
      { time: "11:30 AM - 02:30 PM", activity: "Direct & Indirect Taxation Provisions" },
      { time: "04:30 PM - 07:30 PM", activity: "Auditing Standards & Practice Manual Revision" }
    ]
  },

  "Investment Banker": {
    goalId: "Investment Banker",
    title: "Investment Banking & Corporate Finance Roadmap",
    category: "Finance & Accounting",
    icon: "💼",
    targetExam: "Wall Street & Investment Banking Hiring",
    eligibility: {
      degree: "B.Com / BBA / MBA in Finance or CFA candidate",
      skills: "Financial Modeling, Valuation (DCF, LBO), Excel, Mergers & Acquisitions",
      keyQualities: "Quantitative Analysis, Deal Structuring, Presentation"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Financial Statements & DCF Valuation",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "ib_p1_m1", title: "3-Statement Financial Modeling in Excel", completed: true, estimatedHours: 70 },
          { id: "ib_p1_m2", title: "Discounted Cash Flow (DCF) & Trading Comps Valuation", completed: true, estimatedHours: 65 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: M&A Transactions & LBO Modeling",
        duration: "Months 4 - 6",
        status: "In Progress",
        progress: 50,
        milestones: [
          { id: "ib_p2_m1", title: "Accretion/Dilution Analysis & Pitchbook Design", completed: true, estimatedHours: 80 },
          { id: "ib_p2_m2", title: "Leveraged Buyout (LBO) Model Construction", completed: false, estimatedHours: 75 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Investment Banking: Valuation, LBOs, M&A", author: "Joshua Rosenbaum & Joshua Pearl", subject: "Valuation" },
      { title: "Financial Modeling", author: "Simon Benninga", subject: "Excel Modeling" }
    ],
    dailyPlan: [
      { time: "07:30 AM - 09:30 AM", activity: "Global Financial Markets & Equity Research Reading" },
      { time: "11:00 AM - 02:00 PM", activity: "Advanced Excel Financial Modeling & DCF Building" },
      { time: "04:00 PM - 06:30 PM", activity: "M&A Case Studies & Pitchbook Deck Practice" }
    ]
  },

  "Aerospace Engineer": {
    goalId: "Aerospace Engineer",
    title: "Aerospace & Satellite Systems Engineer Roadmap",
    category: "Engineering & Core Sciences",
    icon: "🚀",
    targetExam: "ISRO / NASA / Defense Aerospace Hiring",
    eligibility: {
      degree: "B.Tech / B.E in Aerospace, Mechanical or Avionics",
      skills: "Aerodynamics, Propulsion, Orbital Mechanics, Ansys, MATLAB",
      keyQualities: "Physics Precision, Structural Integrity, Flight Dynamics"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Fluid Dynamics & Compressible Flow",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "aero_p1_m1", title: "Aerodynamics & Wing Lift/Drag Physics", completed: true, estimatedHours: 80 },
          { id: "aero_p1_m2", title: "Rocket Propulsion Principles & Nozzle Dynamics", completed: true, estimatedHours: 75 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Orbital Mechanics & CAD Flight Simulation",
        duration: "Months 4 - 7",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "aero_p2_m1", title: "Keplerian Orbits & Satellite Trajectory Calculation", completed: true, estimatedHours: 90 },
          { id: "aero_p2_m2", title: "Ansys CFD Simulation & Structural Stress Analysis", completed: false, estimatedHours: 85 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Introduction to Flight", author: "John D. Anderson", subject: "Aerodynamics" },
      { title: "Rocket Propulsion Elements", author: "George P. Sutton", subject: "Propulsion" }
    ],
    dailyPlan: [
      { time: "07:00 AM - 09:30 AM", activity: "Orbital Mechanics & Fluid Dynamics Mathematics" },
      { time: "11:00 AM - 01:30 PM", activity: "Ansys CFD & SolidWorks CAD Simulation" },
      { time: "03:30 PM - 06:00 PM", activity: "Space Mission Analysis & Technical Papers" }
    ]
  },

  "Product Design": {
    goalId: "Product Design",
    title: "Senior Product Designer & UX Architect Roadmap",
    category: "Design & Product",
    icon: "🎨",
    targetExam: "Senior Product Design Portfolio Review & Systems Audit",
    eligibility: {
      degree: "Bachelor's / Master's in Design (B.Des / M.Des / HCI) or Self-Taught Portfolio",
      skills: "Figma Design Systems, User Research, Micro-interactions, Framer, Prototyping",
      keyQualities: "Human-Centered Design, Product Strategy, Cross-Functional Leadership"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Foundation",
        duration: "Months 1 - 2",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "pd_p1_m1", title: "Design Systems 101", description: "Mastered component libraries and atomic design principles.", completed: true, estimatedHours: 40 },
          { id: "pd_p1_m2", title: "User Research Basics", description: "Conducted 5 foundational user interviews and qualitative synthesis.", completed: true, estimatedHours: 35 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Specialization (Current Milestone)",
        duration: "Months 3 - 6",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "pd_p2_m1", title: "Advanced Interaction Design", description: "Build high-fidelity prototypes using Framer or ProtoPie focusing on micro-interactions.", completed: false, estimatedHours: 50 },
          { id: "pd_p2_m2", title: "Inclusive Design Patterns", description: "Audit an existing platform for accessibility standards (WCAG 2.1).", completed: false, estimatedHours: 40 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Mastery",
        duration: "Months 7 - 10",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "pd_p3_m1", title: "Design Leadership & Product Strategy", description: "Focuses on design leadership, cross-functional strategy, and shaping product vision at scale.", completed: false, estimatedHours: 60 },
          { id: "pd_p3_m2", title: "Design System Architecture Audit", description: "Publish enterprise tokenized design system documentation.", completed: false, estimatedHours: 45 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "The Design of Everyday Things", author: "Don Norman", subject: "Cognitive UX" },
      { title: "Refactoring UI", author: "Adam Wathan & Steve Schoger", subject: "UI Design Systems" }
    ],
    dailyPlan: [
      { time: "08:00 AM - 10:00 AM", activity: "User Research Synthesis & Figma Wireframing" },
      { time: "10:30 AM - 12:30 PM", activity: "Deep Work: Advanced Prototyping & Micro-interactions" },
      { time: "02:00 PM - 04:30 PM", activity: "Design System Tokens & Accessibility Auditing" }
    ]
  },

  "Product Management": {
    goalId: "Product Management",
    title: "Product Manager (Tech & Strategy) Roadmap",
    category: "Design & Product",
    icon: "🚀",
    targetExam: "Product Case Study Review & Executive Hiring",
    eligibility: {
      degree: "Bachelor's / MBA or CS/Design/Business Background",
      skills: "Product Strategy, PRD Writing, User Metrics (AARRR), Agile Scrum, SQL",
      keyQualities: "Empathy, Strategic Vision, Data-Driven Prioritization"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Product Discovery & User Metrics",
        duration: "Months 1 - 2",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "pm_p1_m1", title: "User Persona Mapping & Problem Framing", completed: true, estimatedHours: 35 },
          { id: "pm_p1_m2", title: "Product Analytics (Mixpanel / Amplitude / SQL)", completed: true, estimatedHours: 40 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: PRD Writing & Agile Roadmapping",
        duration: "Months 3 - 5",
        status: "In Progress",
        progress: 65,
        milestones: [
          { id: "pm_p2_m1", title: "PRD Writing & Feature Prioritization (RICE Framework)", completed: true, estimatedHours: 45 },
          { id: "pm_p2_m2", title: "A/B Testing & Conversion Funnel Optimization", completed: false, estimatedHours: 50 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "INSPIRED: How to Create Tech Products Customers Love", author: "Marty Cagan", subject: "Product Strategy" },
      { title: "Cracking the PM Interview", author: "Gayle Laakmann McDowell", subject: "PM Hiring" }
    ],
    dailyPlan: [
      { time: "08:30 AM - 10:30 AM", activity: "Product Metrics & Funnel Conversion Analysis" },
      { time: "11:30 AM - 02:00 PM", activity: "PRD Draft Writing & Agile Sprint Planning" },
      { time: "03:30 PM - 05:30 PM", activity: "User Interviews & Feature Prioritization" }
    ]
  },

  "Corporate Lawyer": {
    goalId: "Corporate Lawyer",
    title: "Corporate Lawyer & Legal Counsel Master Roadmap",
    category: "Law & Policy",
    icon: "⚖️",
    targetExam: "Bar Council Examination (AIBE) & Corporate Law Bar Clearance",
    eligibility: {
      degree: "LL.B (3-Year or 5-Year Integrated Degree)",
      skills: "Contract Drafting, Corporate Litigation, Due Diligence, M&A Law, Arbitration",
      keyQualities: "Analytical Rigor, Negotiation, Statutory Interpretation"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Constitutional & Contract Law Fundamentals",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "law_p1_m1", title: "Indian Contract Act & Specific Relief Principles", completed: true, estimatedHours: 80 },
          { id: "law_p1_m2", title: "Companies Act 2013 & Corporate Governance", completed: true, estimatedHours: 90 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Contract Drafting & M&A Due Diligence",
        duration: "Months 4 - 8",
        status: "In Progress",
        progress: 55,
        milestones: [
          { id: "law_p2_m1", title: "Commercial Agreement Drafting (SHA, SPA, NDA)", completed: true, estimatedHours: 100 },
          { id: "law_p2_m2", title: "Mergers & Acquisitions Due Diligence & SEBI Regulations", completed: false, estimatedHours: 95 }
        ]
      }
    ],
    recommendedBooks: [
      { title: "Company Law", author: "Avtar Singh", subject: "Corporate Law" },
      { title: "Law of Contract & Specific Relief", author: "Avtar Singh", subject: "Contract Law" }
    ],
    dailyPlan: [
      { time: "07:30 AM - 09:30 AM", activity: "Corporate Case Laws & SEBI Regulatory Reading" },
      { time: "11:00 AM - 02:00 PM", activity: "Commercial Contract Drafting & Clause Review" },
      { time: "04:00 PM - 06:30 PM", activity: "M&A Due Diligence Case Analysis" }
    ]
  }
};

export function getRoadmapForGoal(goalName) {
  if (GOAL_ROADMAPS[goalName]) {
    return GOAL_ROADMAPS[goalName];
  }

  // Dynamic structured roadmap for any custom career path
  return {
    goalId: goalName,
    title: `${goalName} Master Career Roadmap`,
    category: "Specialized Career Pathway",
    icon: "🎯",
    targetExam: `${goalName} Professional Qualification & Industry Certification`,
    eligibility: {
      degree: "Relevant Bachelor's / Master's Degree or Professional Training",
      skills: "Domain Knowledge, Technical Proficiency, Practical Execution",
      keyQualities: "Dedication, Continuous Upskilling, Analytical Rigor"
    },
    phases: [
      {
        phaseNum: 1,
        title: "Phase 1: Core Fundamentals & Essential Concepts",
        duration: "Months 1 - 3",
        status: "Completed",
        progress: 100,
        milestones: [
          { id: "custom_p1_m1", title: `${goalName} Core Theory & Industry Terminology`, completed: true, estimatedHours: 60 },
          { id: "custom_p1_m2", title: "Foundational Tools & Standard Reference Study", completed: true, estimatedHours: 50 }
        ]
      },
      {
        phaseNum: 2,
        title: "Phase 2: Intermediate Knowledge & Applied Practice",
        duration: "Months 4 - 8",
        status: "In Progress",
        progress: 60,
        milestones: [
          { id: "custom_p2_m1", title: "Comprehensive Syllabus & Hands-On Case Studies", completed: true, estimatedHours: 90 },
          { id: "custom_p2_m2", title: "Practical Projects & Benchmark Problem Solving", completed: false, estimatedHours: 80 }
        ]
      },
      {
        phaseNum: 3,
        title: "Phase 3: Advanced Mastery & Professional Portfolio",
        duration: "Months 9 - 11",
        status: "Upcoming",
        progress: 20,
        milestones: [
          { id: "custom_p3_m1", title: "Advanced Domain Specialization & Industry Standards", completed: false, estimatedHours: 100 },
          { id: "custom_p3_m2", title: "Mock Assessments & Real-World Portfolio Build", completed: false, estimatedHours: 60 }
        ]
      },
      {
        phaseNum: 4,
        title: "Phase 4: Industry Certification & Career Launch",
        duration: "Months 12+",
        status: "Upcoming",
        progress: 0,
        milestones: [
          { id: "custom_p4_m1", title: "Final Evaluation & Certification Clearance", completed: false, estimatedHours: 40 },
          { id: "custom_p4_m2", title: "Interview Prep & Professional Placement", completed: false, estimatedHours: 30 }
        ]
      }
    ],
    recommendedBooks: [
      { title: `${goalName} Comprehensive Handbook`, author: "Lead Industry Experts", subject: "Core Domain" },
      { title: "Standard Reference & Practice Guide", author: "Academic Board", subject: "Syllabus & Cases" }
    ],
    dailyPlan: [
      { time: "07:00 AM - 09:30 AM", activity: `Deep Focus Slot: ${goalName} Core Subjects` },
      { time: "11:00 AM - 01:30 PM", activity: "Practical Assignments & Case Studies" },
      { time: "04:00 PM - 06:30 PM", activity: "Mock Exercises & Concept Revision" }
    ]
  };
}
