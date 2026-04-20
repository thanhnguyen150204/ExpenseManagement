import { Router } from "express";
import controller from "../controllers/category.controller.js";
import validate from "../middlewares/validate.js";
import validator from "../validators/category.validator.js";
const router = Router();

router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.post("/", validate(validator.createCategory), controller.create);
router.put("/:id", validate(validator.updateCategory), controller.update);
router.delete("/:id", controller.remove);

export default router;
