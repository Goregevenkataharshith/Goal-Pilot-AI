import mongoose from "mongoose";

const ResourceSchema = new mongoose.Schema({
  title: String,
  platform: String,
  type: String,
  rating: Number,
  duration: String,
  level: String,
  category: String,
  summary: String,
  url: String
}, { timestamps: true });

export default mongoose.model("Resource", ResourceSchema);
