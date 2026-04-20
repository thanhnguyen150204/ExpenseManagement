import { Router } from "express";
import ChatHistory from "../models/ChatHistory.js";
import AnalyzeHistory from "../models/AnalyzeHistory.js";
import PredictHistory from "../models/PredictHistory.js";
import { success, error } from "../utils/response.js";

const router = Router();

router.get("/chat", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return error(res, "user_id is required", 400);
    const doc = await ChatHistory.findOne({ user_id });
    return success(res, { messages: doc?.messages || [] });
  } catch (err) {
    console.error("[History] Get chat error:", err.message);
    return error(res, "Internal Server Error", 500);
  }
});

router.delete("/chat", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return error(res, "user_id is required", 400);
    await ChatHistory.deleteOne({ user_id });
    return success(res, { message: "Chat history cleared" });
  } catch (err) {
    console.error("[History] Delete chat error:", err.message);
    return error(res, "Internal Server Error", 500);
  }
});

router.get("/analyze", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return error(res, "user_id is required", 400);
    const docs = await AnalyzeHistory.find({ user_id })
      .sort({ createdAt: -1 })
      .limit(20);
    return success(res, { history: docs });
  } catch (err) {
    console.error("[History] Get analyze error:", err.message);
    return error(res, "Internal Server Error", 500);
  }
});

router.get("/predict", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return error(res, "user_id is required", 400);
    const docs = await PredictHistory.find({ user_id })
      .sort({ createdAt: -1 })
      .limit(20);
    return success(res, { history: docs });
  } catch (err) {
    console.error("[History] Get predict error:", err.message);
    return error(res, "Internal Server Error", 500);
  }
});

export default router;
