import mongoose from "mongoose";

const CareerGoalSchema = new mongoose.Schema({
  goalId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  icon: { type: String, default: "🎯" },
  description: { type: String, required: true },
  examName: { type: String, default: "Standard Professional Clearance" },
  isCustom: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("CareerGoal", CareerGoalSchema);
