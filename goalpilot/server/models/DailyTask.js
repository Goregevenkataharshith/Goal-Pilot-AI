import mongoose from "mongoose";

const DailyTaskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  taskId: { type: String, required: true },
  title: { type: String, required: true },
  due: { type: String, default: "Today" },
  xp: { type: Number, default: 50 },
  completed: { type: Boolean, default: false },
  category: { type: String, default: "Daily Plan" }
}, { timestamps: true });

export default mongoose.model("DailyTask", DailyTaskSchema);
