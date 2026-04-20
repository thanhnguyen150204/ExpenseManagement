import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  text: { type: String, default: "" },
  blocks: { type: Array, default: [] }, // Structured blocks from tool results
  created_at: { type: Date, default: Date.now },
}, { _id: false });

const chatHistorySchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    messages: [messageSchema],
  },
  { timestamps: true },
);

export default mongoose.model("ChatHistory", chatHistorySchema);
