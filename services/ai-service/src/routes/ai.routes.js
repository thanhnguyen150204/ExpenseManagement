import { Router } from "express";
import {
  chat,
  categorize,
  analyze,
  predict,
} from "../controllers/ai.controller.js";
import {
  chatSchema,
  categorizeSchema,
  analyzeSchema,
} from "../validators/ai.validator.js";
import validate from "../middlewares/validate.js";

const router = Router();

router.post("/chat", validate(chatSchema), chat);
router.post("/categorize", validate(categorizeSchema), categorize);
router.post("/analyze", validate(analyzeSchema), analyze);
router.post("/predict", validate(analyzeSchema), predict);

export default router;
