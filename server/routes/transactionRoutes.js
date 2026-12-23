import { Router } from "express";
import { body } from "express-validator";
import { createTransaction, deleteTransaction, listTransactions } from "../controllers/transactionController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", listTransactions);
router.post("/", [
  body("type").isIn(["income", "expense"]).withMessage("Choose income or expense."),
  body("amount").isFloat({ gt: 0, max: 100000000 }).withMessage("Enter an amount greater than zero."),
  body("category").trim().isLength({ min: 1, max: 40 }).withMessage("Choose a category."),
  body("note").optional().isLength({ max: 180 }).withMessage("Note must be 180 characters or fewer."),
  body("date").optional().isISO8601().withMessage("Choose a valid date.")
], createTransaction);
router.delete("/:id", deleteTransaction);
export default router;
