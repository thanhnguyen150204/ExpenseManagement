import mongoose from "mongoose";

const predictHistorySchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, index: true },
    months_history: { type: Number, required: true },
    result: {
      predicted_expense: Number,
      predicted_income: Number,
      by_category: [
        {
          category: String,
          predicted: Number,
        },
      ],
      note: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("PredictHistory", predictHistorySchema);
