import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import {
  Phone,
  Mail,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Plus,
  HelpCircle,
  ShieldCheck,
  Search,
} from "lucide-react";
import { useTheme } from "../../context/useTheme";
import { useAuth } from "../../context/useAuth";

const primaryLinks = [
  ["/", "Home"],
  ["/find-doctor", "Doctors"],
  ["/hospitals", "Hospitals"],
  ["/specialities", "Specialities"],
  ["/services", "Services"],
];

const moreLinks = [
  ["/about", "About Us"],
  ["/health-library", "Health Library"],
  ["/help", "Help & FAQs"],
  ["/contact", "Contact Us"],
];

const allLinks = [...primaryLinks, ...moreLinks];

function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated, isAdmin } = useAuth();

  const close = () => {
    setOpen(false);
    setMoreOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = async () => {
    close();
    await logout();
  };

  const openQuickSearch = () => {
    close();
    window.dispatchEvent(new CustomEvent("medicare:open-search"));
  };

  return (
    <>
      {/* TOP UTILITY BAR */}
      <div className="w-full bg-[#0b132b] text-slate-200">
        <div className="mx-auto flex min-h-[38px] max-w-[1360px] items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
          <div className="hidden items-center gap-4 sm:flex">
            <a
              href="tel:+9118001234567"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-200 transition hover:text-cyan-300"
            >
              <Phone className="h-3.5 w-3.5 text-cyan-400" />
              24/7 Helpline: +91 1800 123 4567
            </a>
            <span className="h-3.5 w-px bg-white/15" />
            <a
              href="mailto:care@medicare.health"
              className="hidden items-center gap-1.5 whitespace-nowrap text-slate-200 transition hover:text-cyan-300 md:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              care@medicare.health
            </a>
          </div>

          <div className="ml-auto flex items-center gap-4">
            <Link
              to="/help"
              onClick={close}
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-cyan-300 transition hover:text-white"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Help &amp; Emergency
            </Link>

            {isAuthenticated && (
              <>
                <span className="h-3.5 w-px bg-white/15" />
                <Link
                  to="/dashboard"
                  onClick={close}
                  className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-white transition hover:text-cyan-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                  {isAdmin ? "Admin Console" : "Patient Portal"}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-[1000] w-full border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* BRAND LOGO */}
          <Link
            to="/"
            onClick={close}
            className="flex shrink-0 items-center gap-2.5 text-[var(--heading)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-600 text-white shadow-[0_6px_18px_rgba(29,78,216,0.28)]">
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div className="leading-none">
              <div className="text-xl font-extrabold tracking-tight text-[var(--heading)]">
                Medi<span className="text-blue-600 dark:text-cyan-400">Care</span>
              </div>
              <div className="mt-0.5 text-[9px] font-bold tracking-[0.22em] text-[var(--muted)]">
                HEALTHCARE
              </div>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION (Compact, guaranteed zero overlap) */}
          <nav className="hidden items-center gap-1 lg:flex">
            {primaryLinks.map(([path, label]) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={close}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300"
                      : "text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            {/* MORE DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                  moreOpen
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300"
                    : "text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                }`}
              >
                More
                {moreOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {moreOpen && (
                <div className="animate-fade-in-up absolute left-0 top-full z-[1100] mt-2 w-48 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-1.5 shadow-[var(--shadow-lg)]">
                  {moreLinks.map(([path, label]) => (
                    <NavLink
                      key={path}
                      to={path}
                      onClick={close}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300"
                            : "text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                        }`
                      }
                    >
                      {label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={openQuickSearch}
              aria-label="Quick search (Ctrl+K)"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 text-xs font-semibold text-[var(--muted)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)] shadow-2xs">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--heading)] transition hover:border-blue-600 dark:hover:border-cyan-400"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
            </button>

            <Link
              to={isAuthenticated ? "/appointments" : "/login"}
              onClick={close}
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-4 text-[13px] font-bold text-white shadow-[0_6px_18px_rgba(29,78,216,0.24)] transition hover:from-blue-800 hover:to-cyan-700"
            >
              Book Visit
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setMoreOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-left transition hover:border-blue-600"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                    {(user?.username || "U").charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden xl:block">
                    <span className="block max-w-[88px] truncate text-xs font-bold text-[var(--heading)]">
                      {user?.username}
                    </span>
                    <span className="block text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      {isAdmin ? "Admin" : "Patient"}
                    </span>
                  </span>
                  {profileOpen ? (
                    <ChevronUp className="h-3.5 w-3.5 text-[var(--muted)]" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-[var(--muted)]" />
                  )}
                </button>

                {profileOpen && (
                  <div className="animate-fade-in-up absolute right-0 top-full z-[1100] mt-2 w-56 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
                    <div className="border-b border-[var(--border)] px-4 py-3">
                      <p className="m-0 truncate text-sm font-bold text-[var(--heading)]">
                        {user?.username}
                      </p>
                      <p className="m-0 mt-0.5 text-xs text-[var(--muted)]">
                        {isAdmin ? "Administrator" : "Patient Account"}
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={close}
                      className="block px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/my-profile"
                      onClick={close}
                      className="block px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/appointments"
                      onClick={close}
                      className="block px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] hover:text-blue-700 dark:hover:text-cyan-300"
                    >
                      Appointments
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full border-t border-[var(--border)] px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                onClick={close}
                className="inline-flex h-10 items-center whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-[13px] font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* MOBILE BUTTONS */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={openQuickSearch}
              aria-label="Search MediCare"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--heading)]"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--heading)]"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)]"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {open && (
          <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-5 pt-3 lg:hidden">
            <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {allLinks.map(([path, label]) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === "/"}
                  onClick={close}
                  className={({ isActive }) =>
                    `block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300"
                        : "text-[var(--text)] hover:bg-[var(--surface-soft)]"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
              <Link
                to={isAuthenticated ? "/appointments" : "/login"}
                onClick={close}
                className="block rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-4 py-3 text-center text-sm font-bold text-white"
              >
                Book Appointment →
              </Link>
              {isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/dashboard"
                    onClick={close}
                    className="block rounded-xl border border-[var(--border)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--heading)]"
                  >
                    Go to Portal
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 dark:border-red-900/40 dark:text-red-400"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={close}
                  className="block rounded-xl border border-blue-600 px-4 py-2.5 text-center text-sm font-bold text-blue-700 dark:border-cyan-400 dark:text-cyan-300"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export default PublicNavbar;
