import { Router } from "express";
import { body } from "express-validator";
import { deleteBudget, listBudgets, saveBudget } from "../controllers/budgetController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", listBudgets);
router.post("/", [
  body("category").trim().isLength({ min: 1, max: 40 }).withMessage("Choose a category."),
  body("amount").isFloat({ gt: 0, max: 100000000 }).withMessage("Budget must be greater than zero."),
  body("month").matches(/^\d{4}-\d{2}$/).withMessage("Choose a valid month.")
], saveBudget);
router.delete("/:id", deleteBudget);
export default router;
