import Router from "express";
import validate from "../middlewares/validate.js";
import transactionValidator from "../validators/transaction.validator.js";
import transactionController from "../controllers/transaction.controller.js";

const router = Router();

router.get("/", transactionController.getAll);
router.get("/balance", transactionController.getBalance);
router.get("/:id", transactionController.getById);
router.post(
  "/",
  validate(transactionValidator.createTransactionSchema),
  transactionController.create,
);
router.put(
  "/:id",
  validate(transactionValidator.updateTransaction),
  transactionController.update,
);
router.delete("/:id", transactionController.remove);

export default router;
