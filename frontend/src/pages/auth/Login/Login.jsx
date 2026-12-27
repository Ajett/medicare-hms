import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Plus,
  ShieldCheck,
  HeartHandshake,
  CalendarCheck2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../context/useToast";
import { API_BASE_URL } from "../../../services/api";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, logout } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState(() => searchParams.get("error") || "");
  const [loading, setLoading] = useState(false);

  const performLogin = async (u, p) => {
    setError("");
    setLoading(true);
    try {
      const data = await login(u, p);
      if (String(data?.role || "").toUpperCase() === "ADMIN") {
        await logout();
        setError(
          "Administrator accounts must sign in on the dedicated Admin Console (http://localhost:5174)."
        );
        return;
      }
      toast.success(`Welcome back, ${u}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid username or password"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!username.trim()) {
      setError("Please enter your username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    await performLogin(username.trim(), password);
  };

  const handleDemoPatient = async () => {
    setUsername("patient");
    setPassword("Patient@123");
    await performLogin("patient", "Patient@123");
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/oauth2/authorization/google`;
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT BRAND PANEL */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#0b132b] via-[#172554] to-[#0891b2] px-10 py-10 text-white lg:flex xl:px-16">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/20 blur-2xl" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-600/25 blur-2xl" />

          <div className="relative z-10 flex w-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-3 text-white">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-700 shadow-lg">
                  <Plus className="h-6 w-6 stroke-[2.5]" />
                </span>
                <span className="flex flex-col">
                  <strong className="text-xl tracking-tight text-white">MediCare</strong>
                  <small className="text-[9px] tracking-[0.2em] text-slate-300">
                    PATIENT CARE PORTAL
                  </small>
                </span>
              </Link>

              <Link
                to="/"
                className="text-sm font-semibold text-slate-200 transition hover:text-cyan-300"
              >
                ← Back to website
              </Link>
            </div>

            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                MEDICARE PATIENT PORTAL
              </p>

              <h1 className="mt-4 text-5xl font-extrabold leading-[1.05] tracking-tight text-white">
                Your health,
                <span className="block font-serif font-normal italic text-cyan-300">
                  our priority.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-slate-200">
                Sign in to reserve real-time 30-minute specialist slots, view
                prescriptions &amp; medical records, and pay invoices online.
              </p>

              <div className="mt-9 space-y-5">
                {[
                  [CalendarCheck2, "Live 30-Minute Slot Booking", "Check real-time doctor availability"],
                  [ShieldCheck, "Enterprise JWT & Google OAuth2", "Protected healthcare data & records"],
                  [HeartHandshake, "Connected Care Experience", "Appointments, records & billing in sync"],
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

            <div className="flex justify-between text-xs text-slate-300">
              <span>© {new Date().getFullYear()} MediCare Healthcare</span>
              <span>Care · Security · Trust</span>
            </div>
          </div>
        </section>

        {/* RIGHT FORM */}
        <section className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-5 py-10 sm:px-8 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-3 text-[var(--heading)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-600 text-white">
                  <Plus className="h-5 w-5 stroke-[2.5]" />
                </span>
                <strong className="text-lg font-extrabold">MediCare</strong>
              </Link>
              <Link to="/" className="text-xs font-bold text-blue-700 dark:text-cyan-400">
                ← Home
              </Link>
            </div>

            <header className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                PATIENT SIGN IN
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                Sign in to your{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  account.
                </span>
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Access your appointments, prescriptions, and billing dashboard.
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
                  htmlFor="username"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-700 dark:text-cyan-400" />
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter your username"
                    autoComplete="username"
                    disabled={loading}
                    required
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-xs font-bold uppercase tracking-wider text-[var(--heading)]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-blue-700 hover:underline dark:text-cyan-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-700 dark:text-cyan-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter your password"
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
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 text-sm font-bold text-white shadow-[0_10px_25px_rgba(29,78,216,0.22)] transition hover:from-blue-800 hover:to-cyan-700 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* QUICK DEMO PATIENT */}
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3">
              <div>
                <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                  Demo Patient Account
                </p>
                <p className="m-0 text-xs text-[var(--muted)]">
                  Explore portal with sample visits &amp; records
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleDemoPatient}
                className="shrink-0 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                Try Demo →
              </button>
            </div>

            {/* DIVIDER */}
            <div className="my-5 flex items-center gap-4">
              <span className="h-px flex-1 bg-[var(--border)]" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">
                OR
              </span>
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--heading)] transition hover:bg-[var(--surface-soft)] disabled:opacity-60"
            >
              <span className="text-base font-extrabold text-blue-700 dark:text-cyan-400">
                G
              </span>
              Continue with Google
            </button>

            <div className="mt-6 text-center text-sm">
              <span className="text-[var(--muted)]">Don&apos;t have an account? </span>
              <Link
                to="/register"
                className="font-bold text-blue-700 hover:underline dark:text-cyan-400"
              >
                Create Patient Account →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
