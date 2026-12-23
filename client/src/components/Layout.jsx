import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, ArrowDownUp, BarChart3, LayoutDashboard, LogOut, Wallet, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: ArrowDownUp },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/budgets", label: "Budgets", icon: Wallet }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const signOut = () => { logout(); navigate("/login"); };
  return (
    <div className="min-h-screen bg-[#f6f7fb] md:flex">
      {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-900/30 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-100 bg-white px-5 py-6 transition-transform md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-10 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white"><Activity size={22}/></div>
            <div><div className="font-extrabold tracking-tight text-slate-800">fintrack</div><div className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Personal finance</div></div>
          </div>
          <button className="md:hidden" onClick={() => setOpen(false)}><X size={20}/></button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p>
        <nav className="space-y-1">
          {nav.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}><Icon size={18}/>{label}</NavLink>)}
        </nav>
        <div className="mt-auto rounded-2xl bg-indigo-50 p-4">
          <div className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{user?.name?.[0]?.toUpperCase() || "U"}</div>
          <p className="truncate text-sm font-bold text-slate-800">{user?.name}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <button onClick={signOut} className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-rose-600"><LogOut size={15}/> Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-3"><button className="text-slate-600 md:hidden" onClick={() => setOpen(true)}><Menu/></button><span className="text-sm font-semibold text-slate-500">Personal workspace</span></div>
          <div className="flex items-center gap-3"><span className="hidden text-xs text-slate-400 sm:block">{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</span><div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{user?.name?.[0]?.toUpperCase()}</div></div>
        </header>
        <div className="mx-auto max-w-[1440px] p-5 md:p-9"><Outlet/></div>
      </main>
    </div>
  );
}
