import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarClock,
  FileText,
  CreditCard,
  UserCircle,
  Users,
  Stethoscope,
  Building2,
  Network,
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Globe,
  Plus,
  Search,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import api from "../services/api";

const patientLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/appointments", label: "Appointments", icon: CalendarClock },
  { to: "/medical-records", label: "Medical Records", icon: FileText },
  { to: "/bills", label: "Billing & Payments", icon: CreditCard },
  { to: "/my-profile", label: "My Profile", icon: UserCircle },
];

const adminManagementLinks = [
  { to: "/patients", label: "Patients", icon: Users },
  { to: "/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/departments", label: "Departments", icon: Network },
  { to: "/hospital-management", label: "Hospitals", icon: Building2 },
  { to: "/users", label: "Users & Roles", icon: ShieldCheck },
];

const routeTitles = {
  "/dashboard": "Portal Overview",
  "/appointments": "Appointments",
  "/medical-records": "Medical Records",
  "/bills": "Billing & Payments",
  "/my-profile": "My Profile",
  "/patients": "Patient Directory",
  "/doctors": "Doctor Management",
  "/departments": "Departments",
  "/hospital-management": "Hospital Network",
  "/users": "User & Role Access",
};

function SidebarContent({ isAdmin, isAdminPortal, publicSiteUrl, onNavClick, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link
          to="/"
          onClick={onNavClick}
          className="flex items-center gap-3 rounded-2xl px-2 py-2 text-[var(--heading)]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-600 text-white shadow-sm">
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div className="leading-none">
            <div className="text-lg font-extrabold tracking-tight">
              Medi<span className="text-blue-600 dark:text-cyan-400">Care</span>
            </div>
            <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
              {isAdmin ? "Admin Console" : "Patient Portal"}
            </div>
          </div>
        </Link>

        <div className="mt-6">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Healthcare Workspace
          </p>
          <nav className="space-y-1">
            {patientLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavClick}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300"
                        : "text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-[var(--heading)]"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {isAdmin && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
              Administration
            </p>
            <nav className="space-y-1">
              {adminManagementLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onNavClick}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300"
                          : "text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-[var(--heading)]"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-[var(--border)] pt-4">
        {isAdminPortal ? (
          <a
            href={publicSiteUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--heading)]"
          >
            <Globe className="h-4 w-4 shrink-0" />
            Patient Website
          </a>
        ) : (
          <Link
            to="/"
            onClick={onNavClick}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--heading)]"
          >
            <Globe className="h-4 w-4 shrink-0" />
            Public Website
          </Link>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function PortalLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alertsSummary, setAlertsSummary] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/dashboard/summary")
      .then((res) => {
        if (!cancelled) setAlertsSummary(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const isAdminPortal =
    import.meta.env.VITE_APP_MODE === "admin" ||
    (typeof window !== "undefined" && window.location.port === "5174");
  const publicSiteUrl =
    typeof window !== "undefined" && window.location.port === "5174"
      ? `${window.location.protocol}//${window.location.hostname}:5173`
      : "/";

  const pageTitle = routeTitles[pathname] || "MediCare Portal";
  const initial = (user?.username || "U").charAt(0).toUpperCase();
  const alertCount =
    (alertsSummary?.upcomingAppointments > 0 ? 1 : 0) +
    (alertsSummary?.pendingBillsCount > 0 ? 1 : 0);

  const handleLogout = async () => {
    setMobileOpen(false);
    const redirectTarget = isAdmin || isAdminPortal ? "/admin/login" : "/login";
    await logout();
    navigate(redirectTarget, { replace: true });
  };

  const openQuickSearch = () => {
    window.dispatchEvent(new CustomEvent("medicare:open-search"));
  };

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--text)]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        <SidebarContent
          isAdmin={isAdmin}
          isAdminPortal={isAdminPortal}
          publicSiteUrl={publicSiteUrl}
          onLogout={handleLogout}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[1100] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-xl p-2 text-[var(--muted)] hover:bg-[var(--surface-soft)]"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              isAdmin={isAdmin}
              isAdminPortal={isAdminPortal}
              publicSiteUrl={publicSiteUrl}
              onNavClick={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="m-0 truncate text-base font-bold text-[var(--heading)] sm:text-lg">
              {pageTitle}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openQuickSearch}
              aria-label="Quick search (Ctrl+K)"
              className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:border-blue-600 hover:text-blue-700 md:inline-flex dark:hover:border-cyan-400 dark:hover:text-cyan-300"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick search...</span>
              <kbd className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-bold">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/find-doctor"
              className="hidden items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 sm:inline-flex dark:hover:border-cyan-400 dark:hover:text-cyan-300"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              Find Doctor
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Portal notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--heading)] transition hover:border-blue-600"
              >
                <Bell className="h-4 w-4" />
                {alertCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cyan-500 ring-2 ring-[var(--surface)]" />
                )}
              </button>

              {notifOpen && (
                <div className="animate-fade-in-up absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
                  <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--heading)]">
                      Portal Alerts
                    </span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                      Live
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--border)]">
                    <Link
                      to="/appointments"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 transition hover:bg-[var(--surface-soft)]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                        <CalendarClock className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="m-0 text-xs font-bold text-[var(--heading)]">
                          {alertsSummary?.upcomingAppointments ?? 0} Upcoming Visit(s)
                        </p>
                        <p className="m-0 mt-0.5 text-[11px] text-[var(--muted)]">
                          View or manage scheduled consultations
                        </p>
                      </div>
                    </Link>
                    <Link
                      to="/bills"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 transition hover:bg-[var(--surface-soft)]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                        <CreditCard className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="m-0 text-xs font-bold text-[var(--heading)]">
                          {alertsSummary?.pendingBillsCount ?? 0} Pending Invoice(s)
                        </p>
                        <p className="m-0 mt-0.5 text-[11px] text-[var(--muted)]">
                          Total due: ₹{Number(alertsSummary?.pendingBillsAmount ?? 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--heading)] transition hover:border-blue-600"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
            </button>

            <Link
              to="/my-profile"
              className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-2 pr-3 transition hover:border-blue-600"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-700 to-cyan-600 text-xs font-bold text-white">
                {initial}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-[110px] truncate text-xs font-bold text-[var(--heading)]">
                  {user?.username || "Account"}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-300">
                  {user?.role || "USER"}
                </span>
              </span>
            </Link>
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
