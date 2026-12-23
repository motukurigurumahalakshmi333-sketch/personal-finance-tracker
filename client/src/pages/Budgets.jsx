import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/api";

const categories = ["Food", "Transport", "Shopping", "Bills", "Rent", "Health", "Education", "Entertainment", "Travel", "Other"];
const money = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
const monthNow = () => new Date().toISOString().slice(0, 7);

export default function Budgets() {
  const [month, setMonth] = useState(monthNow());
  const [budgets, setBudgets] = useState([]);
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [b, t] = await Promise.all([
        api.get("/budgets", { params: { month } }),
        api.get("/transactions")
      ]);
      setBudgets(b.data.budgets);
      setItems(t.data.transactions);
    } catch {
      toast.error("Could not load budgets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [month]);

  const spent = useMemo(() => {
    const map = {};
    items
      .filter((t) => t.type === "expense" && String(t.date).slice(0, 7) === month)
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [items, month]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/budgets", { category, amount: Number(amount), month });
      toast.success("Budget saved");
      setAmount("");
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save budget");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      setBudgets((old) => old.filter((b) => b._id !== id));
      toast.success("Budget removed");
    } catch {
      toast.error("Could not remove budget");
    }
  };

  const total = budgets.reduce((s, b) => s + b.amount, 0);
  const used = budgets.reduce((s, b) => s + (spent[b.category] || 0), 0);

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">PLAN YOUR SPENDING</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Monthly budgets</h1>
          <p className="mt-1 text-sm text-slate-500">Set category limits and track your progress.</p>
        </div>
        <input
          type="month"
          className="field max-w-[190px]"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <p className="text-sm text-slate-500">Total planned budget</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{money(total)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Tracked spending in budget categories</p>
          <p className={`mt-2 text-2xl font-extrabold ${used > total && total > 0 ? "text-rose-600" : "text-slate-900"}`}>
            {money(used)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
        <form onSubmit={save} className="card h-fit p-5 md:p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Plus />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">Set a budget</h2>
          <p className="mb-5 mt-1 text-sm text-slate-400">Create or update a category limit for this month.</p>
          <div className="mb-4">
            <label className="label">Category</label>
            <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="mb-5">
            <label className="label">Monthly limit (₹)</label>
            <input
              className="field"
              type="number"
              min="1"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 5000"
            />
          </div>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Saving…" : "Save budget"}
          </button>
        </form>

        <section className="card p-5 md:p-6">
          <h2 className="font-extrabold text-slate-800">Your category budgets</h2>
          <p className="mt-1 text-xs text-slate-400">
            Spending is calculated from expense transactions dated in the selected month.
          </p>
          <div className="mt-5 space-y-5">
            {loading ? (
              <p className="py-12 text-center text-sm text-slate-400">Loading budgets…</p>
            ) : budgets.length ? (
              budgets.map((b) => {
                const value = spent[b.category] || 0;
                const pct = Math.min((value / b.amount) * 100, 100);
                const over = value > b.amount;
                return (
                  <div key={b._id}>
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-700">{b.category}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {money(value)} spent of {money(b.amount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-bold ${over ? "text-rose-600" : "text-slate-500"}`}>
                          {Math.round((value / b.amount) * 100)}%
                        </span>
                        <button
                          aria-label={`Delete ${b.category} budget`}
                          onClick={() => remove(b._id)}
                          className="text-slate-300 transition hover:text-rose-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${over ? "bg-rose-500" : "bg-indigo-500"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {over && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        You are over this budget by {money(value - b.amount)}.
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center">
                <Wallet className="mx-auto mb-3 text-slate-300" size={32} />
                <p className="font-semibold text-slate-600">No budgets for this month</p>
                <p className="mt-1 text-sm text-slate-400">Add a category limit to get started.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
