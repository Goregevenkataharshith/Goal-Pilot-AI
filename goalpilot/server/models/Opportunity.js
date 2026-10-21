import mongoose from "mongoose";

const OpportunitySchema = new mongoose.Schema({
  title: String,
  company: String,
  type: String,
  location: String,
  stipend: String,
  duration: String,
  matchScore: Number,
  tags: [String],
  deadline: String,
  description: String
}, { timestamps: true });

export default mongoose.model("Opportunity", OpportunitySchema);
