// GoalPilot AI - Mock Data Service

export const TEAM_MEMBERS = [
  {
    name: "G. V. HARSHITH",
    rollNumber: "24E51A0582",
    role: "AI Integration & Full Stack Developer"
  },
  {
    name: "G. SAI SNEHITH",
    rollNumber: "24E51A0583",
    role: "Frontend Architect & UX Specialist"
  },
  {
    name: "K. GANESH",
    rollNumber: "24E51A05B0",
    role: "Backend & Data Pipeline Developer"
  },
  {
    name: "K. MANJUSHA",
    rollNumber: "24E51A05B9",
    role: "Machine Learning & Analytics Developer"
  }
];

export const PROJECT_GUIDE = "MRS. JAHANARA";

export const SDG_GOALS = [
  {
    number: 4,
    title: "Quality Education",
    color: "#c7212f",
    description: "Promotes inclusive and equitable quality education through personalized learning and continuous understanding support.",
    icon: "FaGraduationCap"
  },
  {
    number: 8,
    title: "Decent Work & Economic Growth",
    color: "#a21942",
    description: "Enhances skill development, career readiness, and real-world opportunities to make students highly employable.",
    icon: "FaChartLine"
  },
  {
    number: 9,
    title: "Industry, Innovation & Infrastructure",
    color: "#f26a2e",
    description: "Leverages AI and digital technologies to create an innovative platform supporting career planning and smart decisions.",
    icon: "FaLightbulb"
  }
];

export const OBJECTIVES = [
  { id: "01", title: "Convert Career Dreams", text: "Transform ambitions into structured, actionable clear milestones." },
  { id: "02", title: "Generate Personalized Roadmaps", text: "AI-driven roadmaps tailored to student interests and career goals." },
  { id: "03", title: "Recommend Learning Resources", text: "Get curated courses, resources, and certifications to grow." },
  { id: "04", title: "Support Continuous Learning", text: "Encourage lifelong learning and upskilling for future success." },
  { id: "05", title: "Track Real-Time Progress", text: "Monitor performance and stay on track toward your long-term goals." },
  { id: "06", title: "Identify Skill Gaps", text: "Discover what you need to learn and how to bridge industry expectations." },
  { id: "07", title: "Create Study Plans", text: "Organized daily, weekly, and monthly plans to stay consistent." },
  { id: "08", title: "Improve Productivity & Readiness", text: "Build right skills, stay prepared, and seize real-world job opportunities." }
];

export const INITIAL_USER_PROFILE = {
  name: "Alex Morgan",
  email: "alex.m@college.edu",
  rollNumber: "24E51A0501",
  targetRole: "AI & Machine Learning Engineer",
  dreamMotivation: "I want to build intelligent AI systems that solve real-world healthcare & educational problems and create a better future for my family.",
  college: "Institute of Technology & Engineering",
  year: "3rd Year B.Tech Computer Science",
  currentProgress: 68,
  learningHoursThisWeek: 14.5,
  streakDays: 12,
  completedCertifications: 4,
  connectedPlatforms: [
    { name: "Coursera", status: "Connected", syncDate: "Today, 10:30 AM", coursesEnrolled: 3 },
    { name: "Udemy", status: "Connected", syncDate: "Yesterday", coursesEnrolled: 5 },
    { name: "LeetCode", status: "Connected", syncDate: "2 days ago", solvedProblems: 142 },
    { name: "HackerRank", status: "Connected", syncDate: "3 days ago", badges: 6 },
    { name: "edX", status: "Not Connected", syncDate: "-", coursesEnrolled: 0 }
  ]
};

export const SAMPLE_ROADMAP = {
  title: "AI & Machine Learning Engineer Pathway",
  targetRole: "AI Engineer",
  totalPhases: 4,
  overallProgress: 65,
  phases: [
    {
      id: 1,
      name: "Phase 1: Mathematical Foundations & Python Mastery",
      duration: "4 Weeks",
      status: "Completed",
      progress: 100,
      milestones: [
        { id: "p1m1", title: "Python Advanced OOP & Data Structures", completed: true, estimatedHours: 12 },
        { id: "p1m2", title: "Linear Algebra & Calculus for ML", completed: true, estimatedHours: 15 },
        { id: "p1m3", title: "NumPy & Pandas Data Analysis", completed: true, estimatedHours: 10 }
      ]
    },
    {
      id: 2,
      name: "Phase 2: Core Machine Learning & Data Processing",
      duration: "6 Weeks",
      status: "In Progress",
      progress: 75,
      milestones: [
        { id: "p2m1", title: "Supervised Learning Algorithms (Regression, Classification)", completed: true, estimatedHours: 18 },
        { id: "p2m2", title: "Unsupervised Learning & Clustering", completed: true, estimatedHours: 14 },
        { id: "p2m3", title: "Scikit-Learn Model Evaluation & Cross-Validation", completed: true, estimatedHours: 12 },
        { id: "p2m4", title: "Feature Engineering & Preprocessing Pipelines", completed: false, estimatedHours: 16 }
      ]
    },
    {
      id: 3,
      name: "Phase 3: Deep Learning & Neural Networks",
      duration: "6 Weeks",
      status: "Upcoming",
      progress: 20,
      milestones: [
        { id: "p3m1", title: "Neural Networks Architecture & PyTorch Fundamentals", completed: true, estimatedHours: 20 },
        { id: "p3m2", title: "Convolutional Neural Networks (CNN) for Computer Vision", completed: false, estimatedHours: 18 },
        { id: "p3m3", title: "Transformers, Attention Mechanisms & LLMs", completed: false, estimatedHours: 22 },
        { id: "p3m4", title: "Model Deployment with FastAPI & Docker", completed: false, estimatedHours: 15 }
      ]
    },
    {
      id: 4,
      name: "Phase 4: Industry Capstone Project & ATS Resume Prep",
      duration: "4 Weeks",
      status: "Upcoming",
      progress: 0,
      milestones: [
        { id: "p4m1", title: "End-to-End LLM Agent Project Deployment", completed: false, estimatedHours: 25 },
        { id: "p4m2", title: "ATS Optimized AI Portfolio & GitHub Optimization", completed: false, estimatedHours: 10 },
        { id: "p4m3", title: "Mock Technical AI Interviews & System Design", completed: false, estimatedHours: 12 }
      ]
    }
  ]
};

export const SKILL_GAP_DATA = [
  { skill: "Python & OOP", currentLevel: 90, requiredLevel: 95, status: "Mastered", category: "Core" },
  { skill: "Data Structures & Alg.", currentLevel: 75, requiredLevel: 85, status: "Proficient", category: "Core" },
  { skill: "PyTorch / TensorFlow", currentLevel: 65, requiredLevel: 90, status: "Gap Identified", category: "AI/ML" },
  { skill: "LLMs & RAG Architectures", currentLevel: 45, requiredLevel: 85, status: "Critical Gap", category: "AI/ML" },
  { skill: "Docker & Cloud Deployment", currentLevel: 40, requiredLevel: 80, status: "Critical Gap", category: "DevOps" },
  { skill: "FastAPI / REST Backend", currentLevel: 80, requiredLevel: 85, status: "Proficient", category: "Backend" },
  { skill: "SQL & Vector Databases", currentLevel: 70, requiredLevel: 85, status: "Gap Identified", category: "Database" }
];

export const LEARNING_RESOURCES = [
  {
    id: "res1",
    title: "Deep Learning Specialization by Andrew Ng",
    platform: "Coursera",
    type: "Course",
    rating: 4.9,
    duration: "20 Hours",
    level: "Intermediate",
    category: "AI & Deep Learning",
    summary: "Master the fundamentals of Deep Learning, build Neural Networks, and implement CNNs and RNNs using Python and PyTorch.",
    url: "#"
  },
  {
    id: "res2",
    title: "Complete Python Data Science & ML Bootcamp",
    platform: "Udemy",
    type: "Video",
    rating: 4.8,
    duration: "25 Hours",
    level: "Beginner to Advanced",
    category: "Data Science",
    summary: "Learn NumPy, Pandas, Seaborn, Matplotlib, Plotly, Scikit-Learn, Machine Learning, and Tensorflow.",
    url: "#"
  },
  {
    id: "res3",
    title: "Prompt Engineering & RAG Architecture Guide",
    platform: "PDF Documentation",
    type: "PDF Guide",
    rating: 4.7,
    duration: "45 Mins Read",
    level: "Advanced",
    category: "Generative AI",
    summary: "Comprehensive architectural handbook on vector indexing, embeddings, LangChain, and fine-tuning LLMs.",
    url: "#"
  },
  {
    id: "res4",
    title: "LeetCode Top 75 Interview Questions Cheatsheet",
    platform: "LeetCode",
    type: "Practice",
    rating: 4.9,
    duration: "Ongoing",
    level: "All Levels",
    category: "Problem Solving",
    summary: "Essential data structures & algorithms problem set curated for top tier tech interview readiness.",
    url: "#"
  }
];

export const OPPORTUNITIES = [
  {
    id: "opp1",
    title: "AI Research & Development Intern",
    company: "NeuroTech AI Labs",
    type: "Internship",
    location: "Remote",
    stipend: "$1,200 / month",
    duration: "6 Months",
    matchScore: 94,
    tags: ["PyTorch", "Python", "Computer Vision", "NLP"],
    deadline: "In 5 Days",
    description: "Work directly with AI scientists to fine-tune open source LLMs and build autonomous workflow agents."
  },
  {
    id: "opp2",
    title: "Junior Machine Learning Engineer",
    company: "CloudScale Innovations",
    type: "Full-Time",
    location: "Hybrid (San Francisco / Remote)",
    stipend: "$85,000 / year",
    duration: "Full-Time",
    matchScore: 88,
    tags: ["Python", "FastAPI", "Docker", "Scikit-Learn"],
    deadline: "In 12 Days",
    description: "Deploy scalable ML prediction pipelines, maintain vector databases, and implement microservices."
  },
  {
    id: "opp3",
    title: "Global Generative AI Hackathon 2026",
    company: "TechNexus Global",
    type: "Hackathon",
    location: "Online",
    stipend: "$15,000 Prize Pool",
    duration: "48 Hours",
    matchScore: 96,
    tags: ["Generative AI", "RAG", "React", "AI Agents"],
    deadline: "Starts This Weekend",
    description: "Build innovative AI applications addressing SDG goals and present to industry mentors."
  },
  {
    id: "opp4",
    title: "AWS Certified Machine Learning Specialist",
    company: "Amazon Web Services",
    type: "Certification",
    location: "Online Exam",
    stipend: "Sponsored Voucher Available",
    duration: "3 Hours Exam",
    matchScore: 91,
    tags: ["AWS Sagemaker", "Cloud AI", "Model Deployment"],
    deadline: "Rolling",
    description: "Validate expertise in building, training, tuning, and deploying machine learning models on AWS."
  }
];

export const FAQ_ITEMS = [
  {
    question: "How does GoalPilot AI generate personalized career roadmaps?",
    answer: "GoalPilot AI analyzes your interests, current skill levels, academic background, and industry trends using our AI recommendation engine. It crafts step-by-step milestones with estimated timelines and curated resources tailored specifically to your goal."
  },
  {
    question: "What is the 15-Minute Understanding Check?",
    answer: "During active study sessions on connected external learning platforms (Coursera, Udemy, LeetCode, etc.), GoalPilot AI periodically checks your understanding with gentle 15-minute quick quizzes and summaries to reinforce learning and prevent passive video watching."
  },
  {
    question: "Can I connect my existing Coursera, Udemy, and LeetCode accounts?",
    answer: "Yes! GoalPilot AI features a Platform Integration Hub that synchronizes your learning hours, completed modules, and solved coding challenges in one unified dashboard."
  },
  {
    question: "How does the AI Motivation & Purpose Reminder work?",
    answer: "When you start a session or feel stuck, GoalPilot AI reminds you of your core dream statement ('Why do you want to become this?'), providing personalized motivational feedback and high-yield tips to keep you inspired."
  },
  {
    question: "Is GoalPilot AI aligned with international standards?",
    answer: "Yes, GoalPilot AI is explicitly aligned with United Nations Sustainable Development Goals (SDG 4: Quality Education, SDG 8: Decent Work & Economic Growth, SDG 9: Industry & Innovation)."
  }
];

export const TESTIMONIALS = [
  {
    name: "Rohan Varma",
    role: "B.Tech CSE Student -> AI Intern at TechCorp",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    quote: "GoalPilot AI changed my career trajectory! The personalized roadmap guided me step-by-step from zero Python knowledge to landing an AI research internship.",
    rating: 5
  },
  {
    name: "Ananya Sharma",
    role: "Final Year Student -> Cloud Engineer",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150",
    quote: "The 15-minute understanding checks kept me hyper-focused during long study sessions. Skill gap analysis showed me exactly what Docker & AWS concepts I was missing.",
    rating: 5
  },
  {
    name: "David Kim",
    role: "Computer Engineering Student",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
    quote: "Connecting LeetCode and Coursera to one unified dashboard is a game changer. The AI Assistant helped me prep for mock technical interviews effortlessly.",
    rating: 5
  }
];
