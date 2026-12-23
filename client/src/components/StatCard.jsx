export default function StatCard({ title, value, icon: Icon, tone, hint }) {
  const styles = { indigo: "bg-indigo-50 text-indigo-600", emerald: "bg-emerald-50 text-emerald-600", rose: "bg-rose-50 text-rose-600" };
  return <div className="card p-5 md:p-6"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{title}</p><div className={`grid h-10 w-10 place-items-center rounded-xl ${styles[tone]}`}><Icon size={19}/></div></div><p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-800 md:text-3xl">{value}</p><p className="mt-1 text-xs text-slate-400">{hint}</p></div>;
}
