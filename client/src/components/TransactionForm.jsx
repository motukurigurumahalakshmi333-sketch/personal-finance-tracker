import { useState } from "react";
import { X } from "lucide-react";

const categories = {
  income: ["Salary", "Business", "Freelance", "Investment", "Gift", "Other income"],
  expense: ["Food", "Transport", "Shopping", "Bills", "Rent", "Health", "Education", "Entertainment", "Travel", "Other"]
};

export default function TransactionForm({ onClose, onSave }) {
  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: "Food",
    note: "",
    date: new Date().toISOString().slice(0, 10)
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const update = (key, value) => {
    setError("");
    setForm((old) => ({ ...old, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save transaction. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form onSubmit={submit} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">New transaction</h2>
            <p className="mt-1 text-xs text-slate-400">Record money coming in or going out.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          {["expense", "income"].map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => {
                update("type", type);
                update("category", categories[type][0]);
              }}
              className={`rounded-lg py-2.5 text-sm font-bold capitalize transition ${
                form.type === type ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="label">Amount (₹)</label>
            <input
              className="field"
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="field" value={form.category} onChange={(e) => update("category", e.target.value)}>
              {categories[form.type].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              className="field"
              type="date"
              required
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Note (optional)</label>
            <input
              className="field"
              maxLength="180"
              placeholder="What was this for?"
              value={form.note}
              onChange={(e) => update("note", e.target.value)}
            />
          </div>
        </div>

        <div className="mt-7 flex gap-3">
          <button type="button" className="btn-light flex-1" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary flex-1" disabled={saving}>
            {saving ? "Saving…" : "Save transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}
