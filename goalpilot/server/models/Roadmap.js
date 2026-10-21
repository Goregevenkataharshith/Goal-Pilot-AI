import mongoose from "mongoose";

const RoadmapSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  goalId: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, default: "Personalized Pathway" },
  targetExam: { type: String, default: "Professional Qualification" },
  eligibility: {
    degree: String,
    ageLimit: String,
    physicalStandards: String,
    keyQualities: String
  },
  phases: [
    {
      phaseNum: Number,
      title: String,
      duration: String,
      status: String,
      progress: Number,
      milestones: [
        {
          id: String,
          title: String,
          completed: Boolean,
          estimatedHours: Number
        }
      ]
    }
  ],
  recommendedBooks: [
    {
      title: String,
      author: String,
      subject: String
    }
  ],
  dailyPlan: [
    {
      time: String,
      activity: String
    }
  ]
}, { timestamps: true });

export default mongoose.model("Roadmap", RoadmapSchema);
