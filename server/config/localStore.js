import fs from "fs";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "local-db.json");

const newId = () => crypto.randomBytes(12).toString("hex");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadState() {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    return { users: [], transactions: [], budgets: [] };
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : []
    };
  } catch {
    return { users: [], transactions: [], budgets: [] };
  }
}

function saveState(state) {
  ensureDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf8");
}

function dateOffset(monthsAgo, dayOfMonth) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dayOfMonth, maxDay));
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

function monthOffset(monthsAgo) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export async function initLocalStore() {
  const state = loadState();
  if (state.users.length > 0) return;

  const demoUserId = newId();
  const hashedPassword = await bcrypt.hash("DemoPass123!", 12);
  const now = new Date().toISOString();

  state.users.push({
    _id: demoUserId,
    name: "Aarav Sharma",
    email: "demo@fintrack.app",
    password: hashedPassword,
    createdAt: now,
    updatedAt: now
  });

  const seedTransactions = [
    // Current month
    { type: "income", amount: 85000, category: "Salary", note: "Monthly salary credit", date: dateOffset(0, 1) },
    { type: "income", amount: 14500, category: "Freelance", note: "UI landing page project", date: dateOffset(0, 10) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(0, 2) },
    { type: "expense", amount: 4200, category: "Food", note: "Groceries & fresh produce", date: dateOffset(0, 5) },
    { type: "expense", amount: 2350, category: "Bills", note: "Electricity & broadband", date: dateOffset(0, 7) },
    { type: "expense", amount: 1850, category: "Transport", note: "Metro pass & cab rides", date: dateOffset(0, 12) },
    { type: "expense", amount: 3600, category: "Shopping", note: "Running shoes & apparel", date: dateOffset(0, 15) },
    { type: "expense", amount: 1450, category: "Entertainment", note: "Streaming & movie night", date: dateOffset(0, 18) },
    { type: "expense", amount: 1200, category: "Health", note: "Pharmacy & checkup", date: dateOffset(0, 20) },
    // 1 month ago
    { type: "income", amount: 85000, category: "Salary", note: "Monthly salary credit", date: dateOffset(1, 1) },
    { type: "income", amount: 9000, category: "Investment", note: "Quarterly dividend payout", date: dateOffset(1, 16) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(1, 2) },
    { type: "expense", amount: 5400, category: "Food", note: "Dining out & groceries", date: dateOffset(1, 9) },
    { type: "expense", amount: 2600, category: "Bills", note: "Mobile & utility bills", date: dateOffset(1, 11) },
    { type: "expense", amount: 7500, category: "Travel", note: "Weekend train trip", date: dateOffset(1, 21) },
    // 2 months ago
    { type: "income", amount: 82000, category: "Salary", note: "Monthly salary credit", date: dateOffset(2, 1) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(2, 2) },
    { type: "expense", amount: 6100, category: "Shopping", note: "Headphones & accessories", date: dateOffset(2, 14) },
    { type: "expense", amount: 4600, category: "Food", note: "Monthly groceries", date: dateOffset(2, 17) },
    { type: "expense", amount: 3200, category: "Education", note: "Online React course", date: dateOffset(2, 22) },
    // 3 months ago
    { type: "income", amount: 82000, category: "Salary", note: "Monthly salary credit", date: dateOffset(3, 1) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(3, 2) },
    { type: "expense", amount: 4900, category: "Food", note: "Groceries & cafes", date: dateOffset(3, 13) },
    { type: "expense", amount: 2200, category: "Bills", note: "Utilities & fiber", date: dateOffset(3, 19) },
    // 4 months ago
    { type: "income", amount: 80000, category: "Salary", note: "Monthly salary credit", date: dateOffset(4, 1) },
    { type: "income", amount: 12000, category: "Freelance", note: "API integration gig", date: dateOffset(4, 18) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(4, 2) },
    { type: "expense", amount: 5200, category: "Food", note: "Groceries & meal prep", date: dateOffset(4, 12) },
    { type: "expense", amount: 4100, category: "Transport", note: "Fuel & servicing", date: dateOffset(4, 23) },
    // 5 months ago
    { type: "income", amount: 80000, category: "Salary", note: "Monthly salary credit", date: dateOffset(5, 1) },
    { type: "expense", amount: 18000, category: "Rent", note: "Apartment rent", date: dateOffset(5, 2) },
    { type: "expense", amount: 4400, category: "Food", note: "Groceries", date: dateOffset(5, 11) },
    { type: "expense", amount: 3100, category: "Bills", note: "Electricity & gas", date: dateOffset(5, 15) }
  ];

  for (const tx of seedTransactions) {
    state.transactions.push({
      _id: newId(),
      user: demoUserId,
      ...tx,
      createdAt: tx.date,
      updatedAt: tx.date
    });
  }

  const currentMonth = monthOffset(0);
  const seedBudgets = [
    { category: "Food", amount: 7000, month: currentMonth },
    { category: "Rent", amount: 18000, month: currentMonth },
    { category: "Shopping", amount: 5000, month: currentMonth },
    { category: "Bills", amount: 3500, month: currentMonth },
    { category: "Transport", amount: 3000, month: currentMonth }
  ];

  for (const b of seedBudgets) {
    state.budgets.push({
      _id: newId(),
      user: demoUserId,
      ...b,
      createdAt: now,
      updatedAt: now
    });
  }

  saveState(state);
}

export const localStore = {
  users: {
    findByEmail(email) {
      const normalized = email.toLowerCase().trim();
      return loadState().users.find((u) => u.email === normalized) || null;
    },
    findById(id) {
      return loadState().users.find((u) => u._id === id) || null;
    },
    create({ name, email, password }) {
      const state = loadState();
      const now = new Date().toISOString();
      const user = {
        _id: newId(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        createdAt: now,
        updatedAt: now
      };
      state.users.push(user);
      saveState(state);
      return user;
    }
  },

  transactions: {
    list({ userId, type, category, from, to }) {
      let rows = loadState().transactions.filter((t) => t.user === userId);
      if (["income", "expense"].includes(type)) {
        rows = rows.filter((t) => t.type === type);
      }
      if (category) {
        rows = rows.filter((t) => t.category === category);
      }
      if (from && !Number.isNaN(Date.parse(from))) {
        const start = new Date(from).getTime();
        rows = rows.filter((t) => new Date(t.date).getTime() >= start);
      }
      if (to && !Number.isNaN(Date.parse(to))) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        const endMs = end.getTime();
        rows = rows.filter((t) => new Date(t.date).getTime() <= endMs);
      }
      return rows
        .sort((a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 500);
    },
    create({ userId, type, amount, category, note, date }) {
      const state = loadState();
      const now = new Date().toISOString();
      const tx = {
        _id: newId(),
        user: userId,
        type,
        amount: Number(amount),
        category: category.trim(),
        note: note || "",
        date: date ? new Date(date).toISOString() : now,
        createdAt: now,
        updatedAt: now
      };
      state.transactions.push(tx);
      saveState(state);
      return tx;
    },
    delete({ id, userId }) {
      const state = loadState();
      const index = state.transactions.findIndex((t) => t._id === id && t.user === userId);
      if (index === -1) return null;
      const [removed] = state.transactions.splice(index, 1);
      saveState(state);
      return removed;
    }
  },

  budgets: {
    list({ userId, month }) {
      let rows = loadState().budgets.filter((b) => b.user === userId);
      if (month && /^\d{4}-\d{2}$/.test(month)) {
        rows = rows.filter((b) => b.month === month);
      }
      return rows.sort((a, b) => a.category.localeCompare(b.category));
    },
    upsert({ userId, category, amount, month }) {
      const state = loadState();
      const cleanCategory = category.trim();
      const now = new Date().toISOString();
      const existing = state.budgets.find(
        (b) => b.user === userId && b.category === cleanCategory && b.month === month
      );
      if (existing) {
        existing.amount = Number(amount);
        existing.updatedAt = now;
        saveState(state);
        return existing;
      }
      const budget = {
        _id: newId(),
        user: userId,
        category: cleanCategory,
        amount: Number(amount),
        month,
        createdAt: now,
        updatedAt: now
      };
      state.budgets.push(budget);
      saveState(state);
      return budget;
    },
    delete({ id, userId }) {
      const state = loadState();
      const index = state.budgets.findIndex((b) => b._id === id && b.user === userId);
      if (index === -1) return null;
      const [removed] = state.budgets.splice(index, 1);
      saveState(state);
      return removed;
    }
  }
};
