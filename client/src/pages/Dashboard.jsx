import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet, CalendarDays, Download, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import TransactionForm from "../components/TransactionForm";

const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
const dateText = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(true);

  const load = () =>
    api
      .get("/transactions")
      .then((r) => setItems(r.data.transactions))
      .catch(() => toast.error("Could not load transactions."))
      .finally(() => setBusy(false));

  useEffect(() => {
    load();
  }, []);

  const totals = useMemo(
    () => items.reduce((a, t) => { a[t.type] += t.amount; return a; }, { income: 0, expense: 0 }),
    [items]
  );
  const balance = totals.income - totals.expense;
  const savingsRate = totals.income > 0 ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0;

  const monthly = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push({ month: d.toLocaleDateString("en-IN", { month: "short" }), key, income: 0, expense: 0 });
    }
    items.forEach((t) => {
      const key = String(t.date).slice(0, 7);
      const m = months.find((x) => x.key === key);
      if (m) m[t.type] += t.amount;
    });
    return months;
  }, [items]);

  const add = async (payload) => {
    await api.post("/transactions", payload);
    toast.success("Transaction added");
    await load();
  };

  const exportCSV = () => {
    if (!items.length) {
      toast.error("No transactions to export.");
      return;
    }
    const rows = [
      ["Date", "Type", "Category", "Note", "Amount"],
      ...items.map((t) => [new Date(t.date).toISOString().slice(0, 10), t.type, t.category, t.note, t.amount])
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "fintrack-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">YOUR FINANCIAL OVERVIEW</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
            Good day, {user?.name?.split(" ")[0]} <span>👋</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">Here’s what’s happening with your money.</p>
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total balance" value={money(balance)} icon={Wallet} tone="indigo" hint="Income minus expenses" />
        <StatCard title="Total income" value={money(totals.income)} icon={ArrowDownLeft} tone="emerald" hint="Across your recorded transactions" />
        <StatCard title="Total expenses" value={money(totals.expense)} icon={ArrowUpRight} tone="rose" hint="Across your recorded transactions" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="card p-5 md:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-800">Cash flow</h2>
              <p className="mt-1 text-xs text-slate-400">Income vs expenses · last 6 months</p>
            </div>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="h-72">
            {items.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                  />
                  <Tooltip formatter={(v) => money(v)} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#818cf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="pt-20 text-center text-sm text-slate-400">Add transactions to see your chart.</p>
            )}
          </div>
        </section>

        <section className="card p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-800">Quick insight</h2>
              <p className="mt-1 text-xs text-slate-400">Based on all recorded transactions</p>
            </div>
            <CalendarDays className="text-slate-400" size={19} />
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white">
            <p className="text-xs font-semibold text-indigo-100">NET BALANCE</p>
            <p className="mt-2 text-3xl font-extrabold">{money(balance)}</p>
            <p className="mt-2 text-xs text-indigo-100">
              {balance >= 0
                ? "Your recorded income is higher than expenses."
                : "Your recorded expenses are higher than income."}
            </p>
          </div>
          <div className="mt-5 space-y-3.5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Savings rate</span>
              <b className={savingsRate >= 0 ? "text-emerald-600" : "text-rose-600"}>{savingsRate}%</b>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Transactions recorded</span>
              <b>{items.length}</b>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Income entries</span>
              <b className="text-emerald-600">{items.filter((t) => t.type === "income").length}</b>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Expense entries</span>
              <b className="text-rose-600">{items.filter((t) => t.type === "expense").length}</b>
            </div>
          </div>
        </section>
      </div>

      <section className="card mt-6 p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-slate-800">Recent transactions</h2>
            <p className="mt-1 text-xs text-slate-400">Your latest financial activity</p>
          </div>
          <Link to="/transactions" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
            View all
          </Link>
        </div>
        {busy ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading transactions…</p>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Wallet />
            </div>
            <p className="font-semibold text-slate-700">No transactions yet</p>
            <p className="mt-1 text-sm text-slate-400">Add your first income or expense to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="pb-3 font-semibold">Transaction</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.slice(0, 6).map((t) => (
                  <tr key={t._id} className="border-t border-slate-50">
                    <td className="py-4">
                      <div className="font-semibold text-slate-700">{t.note || t.category}</div>
                      <div className="text-xs capitalize text-slate-400">{t.type}</div>
                    </td>
                    <td className="py-4 text-slate-500">{dateText(t.date)}</td>
                    <td className="py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{t.category}</span>
                    </td>
                    <td className={`py-4 text-right font-bold ${t.type === "income" ? "text-emerald-600" : "text-slate-700"}`}>
                      {t.type === "income" ? "+" : "−"}
                      {money(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {show && <TransactionForm onClose={() => setShow(false)} onSave={add} />}
    </div>
  );
}
