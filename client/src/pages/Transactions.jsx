import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, ArrowDownLeft, ArrowUpRight, Download, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/api";
import TransactionForm from "../components/TransactionForm";

const money = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n || 0);

export default function Transactions() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () =>
    api
      .get("/transactions")
      .then((r) => setItems(r.data.transactions))
      .catch(() => toast.error("Unable to load transactions."))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => [...new Set(items.map((x) => x.category))].sort(), [items]);

  const filtered = useMemo(() => {
    return items.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (category !== "all" && t.category !== category) return false;
      if (search && !`${t.category} ${t.note || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
      const day = String(t.date).slice(0, 10);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    });
  }, [items, type, category, search, fromDate, toDate]);

  const summary = useMemo(
    () =>
      filtered.reduce(
        (acc, t) => {
          acc[t.type] += t.amount;
          return acc;
        },
        { income: 0, expense: 0 }
      ),
    [filtered]
  );

  const hasFilters = Boolean(search || type !== "all" || category !== "all" || fromDate || toDate);

  const clearFilters = () => {
    setSearch("");
    setType("all");
    setCategory("all");
    setFromDate("");
    setToDate("");
  };

  const add = async (payload) => {
    await api.post("/transactions", payload);
    toast.success("Transaction saved");
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}`);
      setItems((old) => old.filter((t) => t._id !== id));
      toast.success("Transaction deleted");
    } catch {
      toast.error("Could not delete transaction");
    }
  };

  const exportCSV = () => {
    if (!filtered.length) {
      toast.error("No matching transactions to export.");
      return;
    }
    const rows = [
      ["Date", "Type", "Category", "Note", "Amount"],
      ...filtered.map((t) => [new Date(t.date).toISOString().slice(0, 10), t.type, t.category, t.note, t.amount])
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "fintrack-transactions-filtered.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} transactions`);
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">YOUR RECORDS</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Transactions</h1>
          <p className="mt-1 text-sm text-slate-500">Filter by type, category, keyword, or date range.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-light" onClick={exportCSV}>
            <Download size={16} /> Export CSV
          </button>
          <button className="btn-primary" onClick={() => setShow(true)}>
            <Plus size={17} /> Add transaction
          </button>
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card px-5 py-3.5">
          <p className="text-xs font-medium text-slate-400">Filtered Income</p>
          <p className="mt-1 truncate text-base font-extrabold text-emerald-600 lg:text-lg">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(summary.income || 0)}</p>
        </div>
        <div className="card px-5 py-3.5">
          <p className="text-xs font-medium text-slate-400">Filtered Expenses</p>
          <p className="mt-1 truncate text-base font-extrabold text-rose-600 lg:text-lg">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(summary.expense || 0)}</p>
        </div>
        <div className="card px-5 py-3.5">
          <p className="text-xs font-medium text-slate-400">Net Total</p>
          <p className="mt-1 truncate text-base font-extrabold text-slate-800 lg:text-lg">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(summary.income - summary.expense || 0)}</p>
        </div>
      </div>

      <section className="card p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_150px_170px_160px_160px]">
          <div className="relative">
            <Search size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
            <input
              className="field !pl-10"
              placeholder="Search note or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="field" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            className="field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            type="date"
            className="field"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            title="From date"
          />
          <input
            type="date"
            className="field"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            title="To date"
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <X size={14} /> Clear filters
            </button>
          </div>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="rounded-l-xl px-4 py-3">Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="rounded-r-xl px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    Loading…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t._id} className="border-b border-slate-50 last:border-0">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`grid h-9 w-9 place-items-center rounded-xl ${
                            t.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                          }`}
                        >
                          {t.type === "income" ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">{t.note || t.category}</p>
                          <p className="text-xs capitalize text-slate-400">{t.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{t.category}</span>
                    </td>
                    <td className="px-4 py-4 text-slate-500">
                      {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td
                      className={`px-4 py-4 text-right font-bold ${
                        t.type === "income" ? "text-emerald-600" : "text-slate-700"
                      }`}
                    >
                      {t.type === "income" ? "+" : "−"}
                      {money(t.amount)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        aria-label="Delete transaction"
                        onClick={() => remove(t._id)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-slate-400">
          Showing {filtered.length} of {items.length} transactions · Up to 500 records are loaded.
        </div>
      </section>

      {show && <TransactionForm onClose={() => setShow(false)} onSave={add} />}
    </div>
  );
}
