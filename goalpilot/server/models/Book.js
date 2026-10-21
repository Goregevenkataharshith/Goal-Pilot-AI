import mongoose from "mongoose";

const BookSchema = new mongoose.Schema({
  goalId: { type: String, required: true }, // IAS, IPS, Software Engineer, Indian Navy, Astronaut, etc.
  coverImage: { type: String, default: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300" },
  bookName: { type: String, required: true },
  author: { type: String, required: true },
  description: { type: String, required: true },
  whyRecommended: { type: String, required: true },
  difficulty: { type: String, default: "Beginner to Advanced" },
  category: { type: String, default: "Core Reference" },
  purchaseUrl: { type: String, default: "#" }
}, { timestamps: true });

export default mongoose.model("Book", BookSchema);
