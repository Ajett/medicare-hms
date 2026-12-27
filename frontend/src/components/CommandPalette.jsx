import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Stethoscope,
  Building2,
  CalendarClock,
  CreditCard,
  FileText,
  LayoutDashboard,
  UserCircle,
  Sparkles,
  ArrowRight,
  Users,
  Network,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";

export default function CommandPalette() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("medicare:open-search", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("medicare:open-search", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    if (!loaded) {
      Promise.all([
        api.get("/api/public/doctors").catch(() => ({ data: [] })),
        api.get("/api/public/hospitals").catch(() => ({ data: [] })),
      ]).then(([docRes, hospRes]) => {
        setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
        setHospitals(Array.isArray(hospRes.data) ? hospRes.data : []);
        setLoaded(true);
      });
    }

    return () => clearTimeout(timer);
  }, [open, loaded]);

  const staticRoutes = useMemo(() => {
    const base = [
      {
        id: "route-find-doctor",
        title: "Find a Doctor",
        subtitle: "Browse specialists & live time slots",
        path: "/find-doctor",
        group: "Quick Navigation",
        icon: Stethoscope,
      },
      {
        id: "route-hospitals",
        title: "Our Hospitals",
        subtitle: "Explore accredited MediCare centers",
        path: "/hospitals",
        group: "Quick Navigation",
        icon: Building2,
      },
      {
        id: "route-specialities",
        title: "Medical Specialities",
        subtitle: "Cardiology, Neurology, Oncology & more",
        path: "/specialities",
        group: "Quick Navigation",
        icon: Network,
      },
      {
        id: "route-help",
        title: "Help & Emergency Desk",
        subtitle: "FAQs, support contacts & guidance",
        path: "/help",
        group: "Quick Navigation",
        icon: HelpCircle,
      },
    ];

    if (isAuthenticated) {
      base.unshift(
        {
          id: "route-dashboard",
          title: "Portal Dashboard",
          subtitle: "Live appointments, billing & analytics",
          path: "/dashboard",
          group: "Portal",
          icon: LayoutDashboard,
        },
        {
          id: "route-appointments",
          title: "Appointments",
          subtitle: "Book, view or manage consultations",
          path: "/appointments",
          group: "Portal",
          icon: CalendarClock,
        },
        {
          id: "route-bills",
          title: "Billing & Receipts",
          subtitle: "Pay pending invoices & download receipts",
          path: "/bills",
          group: "Portal",
          icon: CreditCard,
        },
        {
          id: "route-records",
          title: "Medical Records",
          subtitle: "View clinical diagnoses & prescriptions",
          path: "/medical-records",
          group: "Portal",
          icon: FileText,
        },
        {
          id: "route-profile",
          title: "My Profile & Security",
          subtitle: "Update personal details & password",
          path: "/my-profile",
          group: "Portal",
          icon: UserCircle,
        }
      );
    }

    if (isAdmin) {
      base.push(
        {
          id: "route-admin-patients",
          title: "Manage Patients",
          subtitle: "Admin patient directory",
          path: "/patients",
          group: "Admin Console",
          icon: Users,
        },
        {
          id: "route-admin-doctors",
          title: "Manage Doctors",
          subtitle: "Add or update medical specialists",
          path: "/doctors",
          group: "Admin Console",
          icon: Stethoscope,
        },
        {
          id: "route-admin-users",
          title: "Users & Access Control",
          subtitle: "Enable or disable portal accounts",
          path: "/users",
          group: "Admin Console",
          icon: ShieldCheck,
        }
      );
    }

    return base;
  }, [isAuthenticated, isAdmin]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matchedRoutes = staticRoutes.filter(
      (r) =>
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q)
    );

    const matchedDoctors = doctors
      .filter(
        (d) =>
          !q ||
          d.name?.toLowerCase().includes(q) ||
          d.specialization?.toLowerCase().includes(q) ||
          d.location?.toLowerCase().includes(q) ||
          d.hospitalName?.toLowerCase().includes(q)
      )
      .slice(0, q ? 5 : 3)
      .map((d) => ({
        id: `doc-${d.id}`,
        title: d.name,
        subtitle: `${d.specialization || "Specialist"} · ${d.hospitalName || d.location || "MediCare"}`,
        path: `/doctors/${d.id}`,
        group: "Specialists",
        icon: Stethoscope,
      }));

    const matchedHospitals = hospitals
      .filter(
        (h) =>
          !q ||
          h.name?.toLowerCase().includes(q) ||
          h.location?.toLowerCase().includes(q) ||
          h.address?.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 2)
      .map((h) => ({
        id: `hosp-${h.id}`,
        title: h.name,
        subtitle: `${h.location || ""} ${h.phone ? `· ${h.phone}` : ""}`.trim(),
        path: `/hospitals/${h.id}`,
        group: "Hospitals",
        icon: Building2,
      }));

    const list = [
      ...(q ? matchedDoctors : []),
      ...(q ? matchedHospitals : []),
      ...matchedRoutes.slice(0, q ? 6 : 5),
      ...(!q ? matchedDoctors : []),
      ...(!q ? matchedHospitals : []),
    ];

    list.push({
      id: "ask-careassist",
      title: q ? `Ask CareAssist AI: "${query.trim()}"` : "Ask CareAssist AI Assistant",
      subtitle: "Get instant symptom routing, doctor recommendations & portal help",
      group: "AI Support",
      icon: Sparkles,
      aiPrompt: query.trim() || "Help me find the right specialist",
    });

    return list;
  }, [query, staticRoutes, doctors, hospitals]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  const runItem = (item) => {
    if (!item) return;
    setOpen(false);
    setQuery("");
    if (item.aiPrompt) {
      window.dispatchEvent(
        new CustomEvent("medicare:open-chatbot", { detail: { prompt: item.aiPrompt } })
      );
      return;
    }
    if (item.path) {
      navigate(item.path);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runItem(items[safeActiveIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-start justify-center bg-black/50 px-4 pt-[10vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="MediCare Quick Search"
    >
      <div
        className="animate-fade-in-up w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_30px_70px_rgba(15,36,48,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* SEARCH INPUT */}
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-blue-700 dark:text-cyan-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search doctors, specialities, hospitals, or portal pages..."
            className="w-full bg-transparent text-sm text-[var(--heading)] outline-none placeholder:text-[var(--muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-soft)]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="rounded-xl p-1.5 text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--heading)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* RESULTS */}
        <div className="max-h-[58vh] overflow-y-auto p-3">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === safeActiveIndex;
            const prevGroup = idx > 0 ? items[idx - 1].group : null;
            const showGroup = item.group !== prevGroup;

            return (
              <div key={item.id}>
                {showGroup && (
                  <p className="mb-1.5 mt-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] first:mt-0">
                    {item.group}
                  </p>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runItem(item)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-left transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300"
                      : "text-[var(--heading)] hover:bg-[var(--surface-soft)]"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? "bg-gradient-to-br from-blue-700 to-cyan-600 text-white"
                        : "bg-[var(--surface-soft)] text-blue-700 dark:text-cyan-400"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{item.title}</div>
                    <div className="truncate text-xs text-[var(--muted)]">{item.subtitle}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 opacity-60" />
                </button>
              </div>
            );
          })}
        </div>

        {/* FOOTER HINTS */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-soft)] px-5 py-2.5 text-[11px] text-[var(--muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="font-semibold text-blue-700 dark:text-cyan-400">
            MediCare Command Search
          </span>
        </div>
      </div>
    </div>
  );
}
