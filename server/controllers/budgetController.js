import { validationResult } from "express-validator";
import Budget from "../models/Budget.js";
import { isLocalDB } from "../config/db.js";
import { localStore } from "../config/localStore.js";

export async function listBudgets(req, res, next) {
  try {
    const month = req.query.month;
    if (isLocalDB()) {
      return res.json({ budgets: localStore.budgets.list({ userId: req.userId, month }) });
    }
    const query = { user: req.userId };
    if (month && /^\d{4}-\d{2}$/.test(month)) query.month = month;
    res.json({ budgets: await Budget.find(query).sort({ category: 1 }) });
  } catch (error) { next(error); }
}

export async function saveBudget(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { category, amount, month } = req.body;

    if (isLocalDB()) {
      const budget = localStore.budgets.upsert({ userId: req.userId, category, amount, month });
      return res.status(200).json({ budget });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.userId, category: category.trim(), month },
      { $set: { amount } },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(200).json({ budget });
  } catch (error) { next(error); }
}

export async function deleteBudget(req, res, next) {
  try {
    if (isLocalDB()) {
      const budget = localStore.budgets.delete({ id: req.params.id, userId: req.userId });
      if (!budget) return res.status(404).json({ message: "Budget not found." });
      return res.json({ message: "Budget deleted." });
    }

    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!budget) return res.status(404).json({ message: "Budget not found." });
    res.json({ message: "Budget deleted." });
  } catch (error) { next(error); }
}
