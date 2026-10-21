import mongoose from "mongoose";

const SkillGapSchema = new mongoose.Schema({
  userId: { type: String, default: "default_user" },
  skill: String,
  currentLevel: Number,
  requiredLevel: Number,
  status: String,
  category: String
}, { timestamps: true });

export default mongoose.model("SkillGap", SkillGapSchema);
