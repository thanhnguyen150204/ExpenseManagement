import { Router } from "express";
import { chat } from "../controllers/ai.controller.js";
import { chatSchema } from "../validators/ai.validator.js";
import validate from "../middlewares/validate.js";

const router = Router();

router.post("/chat", validate(chatSchema), chat);

export default router;
