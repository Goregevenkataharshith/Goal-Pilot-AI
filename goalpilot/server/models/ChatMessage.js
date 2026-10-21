import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema({
  userId: { type: String, default: "default_user" },
  sender: String,
  text: String,
  time: String
}, { timestamps: true });

export default mongoose.model("ChatMessage", ChatMessageSchema);
