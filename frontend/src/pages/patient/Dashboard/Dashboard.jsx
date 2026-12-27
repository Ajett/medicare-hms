import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  Users,
  Stethoscope,
  Building2,
  Network,
  ArrowRight,
  UserCheck,
  Clock,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Activity,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";
import api from "../../../services/api";

function Dashboard() {
  const { user, isAdmin, isPatient } = useAuth();
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [profileRes, summaryRes] = await Promise.all([
        api.get("/api/profile/me"),
        api.get("/api/dashboard/summary"),
      ]);
      setProfile(profileRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard analytics right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get("/api/profile/me"),
      api.get("/api/dashboard/summary"),
    ])
      .then(([profileRes, summaryRes]) => {
        if (!cancelled) {
          setProfile(profileRes.data);
          setSummary(summaryRes.data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard analytics right now."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.username]);

  const name = profile?.name || user?.username || "User";
  const role = profile?.role || user?.role || "USER";

  const chartStats = useMemo(() => {
    const upcoming = Number(summary?.upcomingAppointments ?? 0);
    const completed = Number(summary?.completedAppointments ?? 0);
    const cancelled = Number(summary?.cancelledAppointments ?? 0);
    const total = Math.max(1, upcoming + completed + cancelled);

    const pendingAmt = Number(summary?.pendingBillsAmount ?? 0);
    const paidAmt = Number(summary?.totalPaidAmount ?? 0);
    const totalBilling = Math.max(1, pendingAmt + paidAmt);
    const paidPct = pendingAmt + paidAmt === 0 ? 100 : Math.round((paidAmt / totalBilling) * 100);

    const r = 38;
    const c = 2 * Math.PI * r;
    const upcomingLen = (upcoming / total) * c;
    const completedLen = (completed / total) * c;
    const cancelledLen = (cancelled / total) * c;

    return {
      upcoming,
      completed,
      cancelled,
      total: upcoming + completed + cancelled,
      pendingAmt,
      paidAmt,
      paidPct,
      r,
      c,
      upcomingLen,
      completedLen,
      cancelledLen,
    };
  }, [summary]);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-6 text-[var(--text)] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1360px] space-y-7">
        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0b132b] via-[#172554] to-[#0891b2] p-7 text-white shadow-[0_18px_40px_rgba(11,19,43,0.24)] sm:p-9">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/15" />
          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isAdmin ? "Hospital Operations Console" : "Patient Care Portal"}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Welcome back,{" "}
                <span className="font-serif font-normal italic text-cyan-300">
                  {name}
                </span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">
                {isAdmin
                  ? "Monitor live appointments, patient records, billing collections, and hospital resources from one command center."
                  : "Track your upcoming consultations, manage prescriptions, and settle invoices effortlessly."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={loadDashboard}
                disabled={loading}
                aria-label="Refresh dashboard"
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <Link
                to="/appointments"
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 text-sm font-bold text-blue-800 shadow-sm transition hover:bg-blue-50"
              >
                <CalendarClock className="h-4 w-4" />
                {isPatient ? "Book Appointment" : "Manage Appointments"}
              </Link>
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI METRICS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={CalendarClock}
            label="Upcoming Visits"
            value={loading ? "—" : summary?.upcomingAppointments ?? 0}
            sub={`${summary?.totalAppointments ?? 0} total appointments`}
            to="/appointments"
          />
          <StatCard
            icon={CheckCircle2}
            label="Completed Visits"
            value={loading ? "—" : summary?.completedAppointments ?? 0}
            sub="Finished consultations"
            to="/appointments"
          />
          <StatCard
            icon={CreditCard}
            label="Pending Bills"
            value={loading ? "—" : `₹${Number(summary?.pendingBillsAmount ?? 0).toLocaleString("en-IN")}`}
            sub={`${summary?.pendingBillsCount ?? 0} invoice(s) awaiting payment`}
            to="/bills"
          />
          <StatCard
            icon={FileText}
            label="Medical Records"
            value={loading ? "—" : summary?.medicalRecordsCount ?? 0}
            sub="Clinical notes & prescriptions"
            to="/medical-records"
          />
        </section>

        {/* ANALYTICS & BILLING HEALTH */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-400">
                  CONSULTATION ANALYTICS
                </p>
                <h2 className="m-0 mt-1 text-lg font-extrabold text-[var(--heading)]">
                  Appointment Breakdown
                </h2>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                <Activity className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={chartStats.r}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    className="text-[var(--surface-soft)]"
                  />
                  {chartStats.total > 0 && (
                    <>
                      <circle
                        cx="50"
                        cy="50"
                        r={chartStats.r}
                        fill="none"
                        stroke="#1d4ed8"
                        strokeWidth="12"
                        strokeDasharray={`${chartStats.upcomingLen} ${chartStats.c}`}
                        strokeDashoffset={0}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={chartStats.r}
                        fill="none"
                        stroke="#06b6d4"
                        strokeWidth="12"
                        strokeDasharray={`${chartStats.completedLen} ${chartStats.c}`}
                        strokeDashoffset={-chartStats.upcomingLen}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={chartStats.r}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="12"
                        strokeDasharray={`${chartStats.cancelledLen} ${chartStats.c}`}
                        strokeDashoffset={-(chartStats.upcomingLen + chartStats.completedLen)}
                      />
                    </>
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-xl font-extrabold text-[var(--heading)]">
                    {chartStats.total}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    Total
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-2.5">
                {[
                  { label: "Upcoming / Confirmed", val: chartStats.upcoming, color: "bg-blue-700" },
                  { label: "Completed Visits", val: chartStats.completed, color: "bg-cyan-500" },
                  { label: "Cancelled", val: chartStats.cancelled, color: "bg-red-500" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[var(--text)]">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
                      {row.label}
                    </span>
                    <span className="tabular-nums font-extrabold text-[var(--heading)]">
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-400">
                    FINANCIAL HEALTH
                  </p>
                  <h2 className="m-0 mt-1 text-lg font-extrabold text-[var(--heading)]">
                    Billing &amp; Settlement Ratio
                  </h2>
                </div>
                <span className="tabular-nums rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                  {chartStats.paidPct}% Settled
                </span>
              </div>

              <div className="mt-5">
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-soft)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-700 to-cyan-500 transition-all duration-500"
                    style={{ width: `${chartStats.paidPct}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
                  <span className="text-[var(--muted)]">
                    Paid:{" "}
                    <strong className="tabular-nums text-[var(--heading)]">
                      ₹{chartStats.paidAmt.toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span className="text-[var(--muted)]">
                    Pending:{" "}
                    <strong className="tabular-nums text-amber-600 dark:text-amber-400">
                      ₹{chartStats.pendingAmt.toLocaleString("en-IN")}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--border)] pt-4 sm:grid-cols-3">
              <Link
                to="/find-doctor"
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-center text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400"
              >
                Find Doctor
              </Link>
              <Link
                to="/bills"
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-center text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400"
              >
                View Invoices
              </Link>
              <Link
                to="/medical-records"
                className="col-span-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-center text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 sm:col-span-1 dark:hover:border-cyan-400"
              >
                Prescriptions
              </Link>
            </div>
          </div>
        </section>

        {/* ADMIN OPERATIONS BAR */}
        {isAdmin && (
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-400">
                  ADMINISTRATION
                </p>
                <h2 className="m-0 mt-1 text-xl font-extrabold text-[var(--heading)]">
                  Hospital Operations Overview
                </h2>
              </div>
              <span className="tabular-nums rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                Paid Revenue: ₹{Number(summary?.totalPaidAmount ?? 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <AdminTile icon={Users} title="Patients" count={summary?.totalPatients ?? 0} to="/patients" />
              <AdminTile icon={Stethoscope} title="Doctors" count={summary?.totalDoctors ?? 0} to="/doctors" />
              <AdminTile icon={Network} title="Departments" count={summary?.totalDepartments ?? 0} to="/departments" />
              <AdminTile icon={Building2} title="Hospitals" count={summary?.totalHospitals ?? 0} to="/hospital-management" />
              <AdminTile icon={UserCheck} title="Users & Roles" count="Manage" to="/users" />
            </div>
          </section>
        )}

        {/* RECENT APPOINTMENTS + ACCOUNT OVERVIEW */}
        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div>
                <h3 className="m-0 text-lg font-bold text-[var(--heading)]">
                  Recent Appointments
                </h3>
                <p className="m-0 mt-0.5 text-xs text-[var(--muted)]">
                  Latest scheduled and completed consultations
                </p>
              </div>
              <Link
                to="/appointments"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-cyan-400"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-xl bg-[var(--surface-soft)]"
                  />
                ))}
              </div>
            ) : !summary?.recentAppointments?.length ? (
              <div className="p-8 text-center">
                <Clock className="mx-auto h-9 w-9 text-[var(--muted)]" />
                <p className="mt-3 text-sm font-semibold text-[var(--heading)]">
                  No appointments yet
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Book your first consultation with a MediCare specialist.
                </p>
                <Link
                  to="/appointments"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Book Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {summary.recentAppointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 transition hover:bg-[var(--surface-soft)] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-bold text-[var(--heading)]">
                        {appt.doctorName}
                        <span className="ml-2 text-xs font-medium text-blue-700 dark:text-cyan-400">
                          · {appt.specialization}
                        </span>
                      </p>
                      <p className="m-0 mt-1 truncate text-xs text-[var(--muted)]">
                        {isAdmin ? `${appt.patientName} · ` : ""}
                        {appt.reason || "General consultation"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right text-xs">
                        <div className="tabular-nums font-bold text-[var(--heading)]">
                          {appt.appointmentDate}
                        </div>
                        <div className="tabular-nums text-[var(--muted)]">
                          {appt.appointmentTime?.substring(0, 5)}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          appt.status === "CONFIRMED"
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300"
                            : appt.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : appt.status === "CANCELLED"
                                ? "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div>
                  <p className="m-0 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-400">
                    ACCOUNT OVERVIEW
                  </p>
                  <h3 className="m-0 mt-1 text-lg font-bold text-[var(--heading)]">
                    {name}
                  </h3>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                  {role}
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <InfoRow label="Username" value={profile?.username || user?.username} />
                <InfoRow label="Email" value={profile?.email || "Not provided"} />
                <InfoRow label="Phone" value={profile?.phone || "Not provided"} />
                {isPatient && profile?.patientId && (
                  <InfoRow label="Patient ID" value={`#${profile.patientId}`} />
                )}
                {isPatient && profile?.gender && (
                  <InfoRow label="Gender" value={profile.gender} />
                )}
              </div>
            </div>

            <Link
              to="/my-profile"
              className="mt-6 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-600 dark:text-cyan-300"
            >
              Manage Profile &amp; Security
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({ icon: Icon, label, value, sub, to }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-[var(--shadow-md)]"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
          <Icon className="h-5 w-5" />
        </span>
        <ArrowRight className="h-4 w-4 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-blue-600" />
      </div>
      <div className="mt-4">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
          {label}
        </p>
        <p className="tabular-nums m-0 mt-1 text-2xl font-extrabold text-[var(--heading)]">
          {value}
        </p>
        <p className="m-0 mt-1 text-xs text-[var(--muted)]">{sub}</p>
      </div>
    </Link>
  );
}

function AdminTile({ icon: Icon, title, count, to }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 transition hover:border-blue-600 hover:bg-[var(--surface-soft)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <div className="tabular-nums text-lg font-extrabold leading-tight text-[var(--heading)]">
          {count}
        </div>
        <div className="truncate text-xs font-semibold text-[var(--muted)]">
          {title}
        </div>
      </div>
    </Link>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-2.5 last:border-b-0">
      <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
      <span className="truncate text-right text-xs font-bold text-[var(--heading)]">
        {value}
      </span>
    </div>
  );
}

export default Dashboard;
