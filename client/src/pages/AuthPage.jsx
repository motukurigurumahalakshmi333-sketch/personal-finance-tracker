import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();

  const update = (k, v) => setForm((old) => ({ ...old, [k]: v }));

  const loginWithPayload = async (payload, isReg) => {
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isReg ? "register" : "login"}`, payload);
      authenticate(data);
      toast.success(isReg ? "Account created successfully" : "Welcome back!");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not connect to the server.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    await loginWithPayload(form, isRegister);
  };

  const tryDemo = async () => {
    const demoCreds = { email: "demo@fintrack.app", password: "DemoPass123!" };
    setForm((old) => ({ ...old, ...demoCreds }));
    await loginWithPayload(demoCreds, false);
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
            <Activity />
          </div>
          <span className="text-xl font-extrabold">fintrack</span>
        </div>
        <div className="max-w-lg">
          <p className="mb-5 text-xs font-bold uppercase tracking-[.25em] text-indigo-200">Your money, in focus</p>
          <h1 className="text-5xl font-extrabold leading-tight">Make every rupee work for you.</h1>
          <p className="mt-6 text-lg leading-8 text-indigo-100">
            A clearer view of your spending. Better habits start with understanding where your money goes.
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm text-indigo-100">
            <ShieldCheck size={18} /> Private personal workspace · JWT secured
          </div>
        </div>
        <p className="text-xs text-indigo-200">FinTrack · Personal finance made simple</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <Activity />
            </div>
            <b className="text-xl">fintrack</b>
          </div>

          <p className="text-sm font-bold text-indigo-600">{isRegister ? "GET STARTED" : "WELCOME BACK"}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {isRegister ? "Create your account" : "Sign in to FinTrack"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister
              ? "Start building a healthier view of your finances."
              : "Enter your details to access your dashboard."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {isRegister && (
              <div>
                <label className="label">Full name</label>
                <input
                  className="field"
                  required
                  minLength="2"
                  maxLength="60"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Your name"
                />
              </div>
            )}
            <div>
              <label className="label">Email address</label>
              <input
                className="field"
                type="email"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="field pr-12"
                  type={show ? "text" : "password"}
                  minLength={isRegister ? 8 : 1}
                  required
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder={isRegister ? "At least 8 characters" : "Your password"}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {isRegister && <p className="mt-1.5 text-xs text-slate-400">Use at least 8 characters.</p>}
            </div>

            <button disabled={busy} className="btn-primary w-full py-3.5">
              {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>

          {!isRegister && (
            <button
              type="button"
              disabled={busy}
              onClick={tryDemo}
              className="btn-light mt-3 w-full py-3 text-indigo-700 hover:border-indigo-200 hover:bg-indigo-50"
            >
              <Sparkles size={16} /> Explore with demo account
            </button>
          )}

          <p className="mt-7 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "New to FinTrack?"}{" "}
            <Link className="font-bold text-indigo-600 hover:text-indigo-800" to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>

          <p className="mt-10 text-center text-xs leading-5 text-slate-400">
            Educational finance tracker. Do not enter bank passwords, card numbers, PINs, or OTPs.
          </p>
        </div>
      </div>
    </div>
  );
}
