import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  selectedGoal: { type: String, default: "AI Engineer" },
  customGoalText: { type: String, default: "" },
  degree: { type: String, default: "Bachelor's Degree / Student" },
  targetDate: { type: String, default: "2026-12-31" },
  xp: { type: Number, default: 1240 },
  streak: { type: Number, default: 7 },
  level: { type: Number, default: 4 },
  skillScores: {
    type: Map,
    of: Number,
    default: {
      "Core Foundations": 85,
      "Problem Solving": 78,
      "Domain Knowledge": 92,
      "Exam/Industry Readiness": 70
    }
  }
}, { timestamps: true });

export default mongoose.model("User", UserSchema);
