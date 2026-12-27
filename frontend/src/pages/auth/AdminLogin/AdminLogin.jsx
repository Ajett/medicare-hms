import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  AlertCircle,
  ExternalLink,
  Plus,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../context/useToast";

function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const envPatientUrl = import.meta.env.VITE_PATIENT_PORTAL_URL?.trim().replace(
    /\/+$/,
    ""
  );

  const publicSiteUrl =
    envPatientUrl ||
    (typeof window !== "undefined" && window.location.port === "5174"
      ? `${window.location.protocol}//${window.location.hostname}:5173`
      : "/");

  const performAdminLogin = async (u, p) => {
    setError("");
    setLoading(true);
    try {
      const data = await login(u, p);
      if (String(data?.role || "").toUpperCase() !== "ADMIN") {
        await logout();
        setError(
          "Access denied: Only Hospital Administrator accounts can sign in here. Patients should use the Patient Portal."
        );
        return;
      }
      toast.success("Signed in to MediCare Admin Console");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid administrator credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!username.trim()) {
      setError("Please enter your administrator username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    await performAdminLogin(username.trim(), password);
  };

  const handleDemoAdminLogin = async () => {
    setUsername("admin");
    setPassword("Admin@123");
    await performAdminLogin("admin", "Admin@123");
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT EXECUTIVE BRAND PANEL */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#070b14] via-[#0b132b] to-[#172554] px-10 py-10 text-white lg:flex xl:px-16">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/15 blur-2xl" />
          <div className="absolute -bottom-36 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-2xl" />

          <div className="relative z-10 flex w-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg">
                  <Plus className="h-6 w-6 stroke-[2.5]" />
                </span>
                <span className="flex flex-col">
                  <strong className="text-xl tracking-tight text-white">
                    Medi<span className="text-cyan-400">Care</span>
                  </strong>
                  <small className="text-[9px] font-bold tracking-[0.22em] text-slate-300">
                    ADMINISTRATION CONSOLE
                  </small>
                </span>
              </div>

              <a
                href={publicSiteUrl}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition hover:text-cyan-300"
              >
                Patient Website
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                RESTRICTED STAFF ACCESS
              </div>

              <h1 className="mt-5 text-5xl font-extrabold leading-[1.06] tracking-tight text-white">
                Hospital Operations,{" "}
                <span className="block font-serif font-normal italic text-cyan-300">
                  centralized &amp; secure.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300">
                Dedicated executive portal for hospital administrators to oversee
                doctors, departments, patient admissions, billing, and user access.
              </p>

              <div className="mt-9 space-y-5">
                {[
                  [
                    ShieldCheck,
                    "Role-Isolated Admin Access",
                    "Strictly enforces ADMIN credentials & JWT validation",
                  ],
                  [
                    Building2,
                    "Multi-Hospital Network Control",
                    "Manage centers, clinical departments & doctor schedules",
                  ],
                  [
                    ClipboardCheck,
                    "Billing, Records & User Governance",
                    "Full audit visibility across invoices & portal accounts",
                  ],
                ].map(([Icon, title, text]) => (
                  <div key={title} className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <strong className="block text-sm text-white">{title}</strong>
                      <span className="text-xs text-slate-300">{text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between text-xs text-slate-400">
              <span>© {new Date().getFullYear()} MediCare Operations</span>
              <span>Admin Port · Isolated Session</span>
            </div>
          </div>
        </section>

        {/* RIGHT ADMIN LOGIN FORM */}
        <section className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-5 py-10 sm:px-8 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <div className="flex items-center gap-3 text-[var(--heading)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-600 text-white">
                  <Plus className="h-5 w-5 stroke-[2.5]" />
                </span>
                <div>
                  <strong className="block text-lg font-extrabold leading-none">
                    MediCare
                  </strong>
                  <small className="text-[9px] font-bold tracking-[0.18em] text-[var(--muted)]">
                    ADMIN CONSOLE
                  </small>
                </div>
              </div>
              <a
                href={publicSiteUrl}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-cyan-400"
              >
                Patient Site
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <header className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                ADMINISTRATOR SIGN IN
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                Operations{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  console.
                </span>
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Sign in with your hospital administrator account or launch the demo
                admin console below.
              </p>
            </header>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]"
                >
                  Admin Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-700 dark:text-cyan-400" />
                  <input
                    type="text"
                    id="admin-username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter administrator username"
                    autoComplete="username"
                    disabled={loading}
                    required
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-700 dark:text-cyan-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="admin-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter administrator password"
                    autoComplete="current-password"
                    disabled={loading}
                    required
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-11 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--muted)] hover:text-[var(--heading)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b132b] via-[#172554] to-[#1d4ed8] text-sm font-bold text-white shadow-[0_10px_25px_rgba(29,78,216,0.22)] transition hover:opacity-95 disabled:opacity-60"
              >
                {loading ? "Authenticating..." : "Sign In to Admin Console"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* DEMO ADMIN ACCESS */}
            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                    Demo Administrator
                  </p>
                  <p className="m-0 mt-0.5 text-xs text-[var(--muted)]">
                    One-click seeded admin preview (<code className="font-mono">admin</code>)
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoAdminLogin}
                  className="shrink-0 whitespace-nowrap rounded-xl border border-blue-200 bg-[var(--surface)] px-4 py-2 text-xs font-bold text-blue-700 transition hover:border-blue-600 hover:bg-blue-50 dark:border-blue-900 dark:text-cyan-300 dark:hover:bg-blue-950/60"
                >
                  Demo Admin →
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-center text-xs text-[var(--muted)]">
              Looking for Patient Login or Registration?{" "}
              <a
                href={publicSiteUrl === "/" ? "/login" : `${publicSiteUrl}/login`}
                className="font-bold text-blue-700 hover:underline dark:text-cyan-400"
              >
                Go to Patient Portal →
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default AdminLogin;