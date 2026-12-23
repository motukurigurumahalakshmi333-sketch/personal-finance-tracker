import { validationResult } from "express-validator";
import Transaction from "../models/Transaction.js";
import { isLocalDB } from "../config/db.js";
import { localStore } from "../config/localStore.js";

export async function listTransactions(req, res, next) {
  try {
    const { type, category, from, to } = req.query;

    if (isLocalDB()) {
      const transactions = localStore.transactions.list({ userId: req.userId, type, category, from, to });
      return res.json({ transactions });
    }

    const query = { user: req.userId };
    if (["income", "expense"].includes(type)) query.type = type;
    if (category) query.category = category;
    if (from || to) {
      query.date = {};
      if (from && !Number.isNaN(Date.parse(from))) query.date.$gte = new Date(from);
      if (to && !Number.isNaN(Date.parse(to))) {
        const end = new Date(to); end.setHours(23, 59, 59, 999); query.date.$lte = end;
      }
    }
    const transactions = await Transaction.find(query).sort({ date: -1, createdAt: -1 }).limit(500);
    res.json({ transactions });
  } catch (error) { next(error); }
}

export async function createTransaction(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { type, amount, category, note, date } = req.body;

    if (isLocalDB()) {
      const transaction = localStore.transactions.create({
        userId: req.userId,
        type,
        amount,
        category,
        note: note || "",
        date: date || new Date()
      });
      return res.status(201).json({ transaction });
    }

    const transaction = await Transaction.create({
      user: req.userId, type, amount, category, note: note || "", date: date || new Date()
    });
    res.status(201).json({ transaction });
  } catch (error) { next(error); }
}

export async function deleteTransaction(req, res, next) {
  try {
    if (isLocalDB()) {
      const transaction = localStore.transactions.delete({ id: req.params.id, userId: req.userId });
      if (!transaction) return res.status(404).json({ message: "Transaction not found." });
      return res.json({ message: "Transaction deleted." });
    }

    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!transaction) return res.status(404).json({ message: "Transaction not found." });
    res.json({ message: "Transaction deleted." });
  } catch (error) { next(error); }
}
