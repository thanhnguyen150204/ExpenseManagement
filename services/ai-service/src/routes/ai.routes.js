import { Router } from "express";
import {
  categorize,
  analyze,
  predict,
  chatAI,
} from "../controllers/ai.controller.js";
import {
  chatSchema,
  categorizeSchema,
  analyzeSchema,
  predictSchema,
} from "../validators/ai.validator.js";
import validate from "../middlewares/validate.js";

const router = Router();

router.post("/categorize", validate(categorizeSchema), categorize);
router.post("/analyze", validate(analyzeSchema), analyze);
router.post("/predict", validate(predictSchema), predict);
router.post("/chat", validate(chatSchema), chatAI);
export default router;
