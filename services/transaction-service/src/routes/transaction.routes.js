import Router from "express";
import validate from "../middlewares/validate.js";
import transactionValidator from "../validators/transaction.validator.js";
import transactionController from "../controllers/transaction.controller.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", authMiddleware, transactionController.getAll);
router.get("/balance", authMiddleware, transactionController.getBalance);
router.get("/:id", authMiddleware, transactionController.getById);
router.post(
  "/",
  authMiddleware,
  validate(transactionValidator.createTransactionSchema),
  transactionController.create,
);
router.put(
  "/:id",
  validate(transactionValidator.updateTransaction),
  transactionController.update,
);
router.delete("/:id", authMiddleware, transactionController.remove);

export default router;
