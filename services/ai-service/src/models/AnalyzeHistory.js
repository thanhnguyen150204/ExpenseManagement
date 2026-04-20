import mongoose from "mongoose";

const analyzeHistorySchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, index: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    result: {
      summary: String,
      highlights: [String],
      suggestions: [String],
    },
  },
  { timestamps: true }
);

export default mongoose.model("AnalyzeHistory", analyzeHistorySchema);
