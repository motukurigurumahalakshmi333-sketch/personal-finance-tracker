import { useEffect, useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis
} from "recharts";
import api from "../lib/api";
import toast from "react-hot-toast";

const palette = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#f472b6",
  "#8b5cf6",
  "#0ea5e9",
  "#84cc16",
  "#fb7185",
  "#64748b",
  "#a78bfa"
];
const money = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export default function Analytics() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("6m");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    api
      .get("/transactions")
      .then((r) => setItems(r.data.transactions))
      .catch(() => toast.error("Unable to load analytics."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(items.map((x) => x.category))].sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const now = new Date();
    let cutoff = null;
    if (range === "30d") {
      cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === "3m") {
      cutoff = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    } else if (range === "6m") {
      cutoff = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    }

    return items.filter((t) => {
      if (category !== "all" && t.category !== category) return false;
      if (cutoff && new Date(t.date) < cutoff) return false;
      return true;
    });
  }, [items, range, category]);

  const pie = useMemo(() => {
    const sums = {};
    filtered
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        sums[t.category] = (sums[t.category] || 0) + t.amount;
      });
    return Object.entries(sums)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filtered]);

  const monthCount = range === "3m" ? 3 : 6;
  const bars = useMemo(() => {
    const out = [];
    for (let i = monthCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const row = { month: d.toLocaleDateString("en-IN", { month: "short" }), income: 0, expense: 0 };
      filtered
        .filter((t) => String(t.date).slice(0, 7) === key)
        .forEach((t) => {
          row[t.type] += t.amount;
        });
      out.push(row);
    }
    return out;
  }, [filtered, monthCount]);

  const expenseTotal = pie.reduce((s, x) => s + x.value, 0);

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">UNDERSTAND YOUR MONEY</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Visual insights from your recorded transactions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="field w-auto py-2.5"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Filter date range"
          >
            <option value="30d">Last 30 days</option>
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="all">All time</option>
          </select>
          <select
            className="field w-auto py-2.5"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter category"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card py-16 text-center text-sm text-slate-400">Loading analytics…</div>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="card p-5 md:p-6">
              <h2 className="font-extrabold text-slate-800">Expenses by category</h2>
              <p className="mt-1 text-xs text-slate-400">Filtered expense distribution</p>
              <div className="h-80">
                {pie.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pie}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        outerRadius={105}
                        innerRadius={62}
                        paddingAngle={3}
                      >
                        {pie.map((x, i) => (
                          <Cell key={x.name} fill={palette[i % palette.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="pt-28 text-center text-sm text-slate-400">
                    No expense transactions match the current filters.
                  </p>
                )}
              </div>
              <div className="text-center">
                <span className="text-xs text-slate-400">Filtered expenses</span>
                <p className="text-2xl font-extrabold text-slate-800">{money(expenseTotal)}</p>
              </div>
            </section>

            <section className="card p-5 md:p-6">
              <h2 className="font-extrabold text-slate-800">Monthly cash flow</h2>
              <p className="mt-1 text-xs text-slate-400">Income and expenses · last {monthCount} months</p>
              <div className="mt-4 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bars} barGap={8}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    />
                    <Tooltip formatter={(v) => money(v)} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#818cf8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="card mt-5 p-5 md:p-6">
            <h2 className="font-extrabold text-slate-800">Category breakdown</h2>
            <div className="mt-4 space-y-4">
              {pie.length ? (
                pie.map((x, i) => (
                  <div key={x.name}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium text-slate-600">{x.name}</span>
                      <b>
                        {money(x.value)}{" "}
                        <span className="font-normal text-slate-400">
                          ({expenseTotal ? Math.round((x.value / expenseTotal) * 100) : 0}%)
                        </span>
                      </b>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${expenseTotal ? (x.value / expenseTotal) * 100 : 0}%`,
                          background: palette[i % palette.length]
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No expense data yet.</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
