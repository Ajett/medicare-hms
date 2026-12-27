import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  Brain,
  Ribbon,
  Bone,
  Baby,
  Activity,
  ArrowRight,
  CalendarCheck2,
  Stethoscope,
  Building2,
  ShieldCheck,
  MessageSquareHeart,
  CheckCircle2,
  Clock,
  FileText,
  CreditCard,
  MapPin,
  Search,
  Phone,
  Zap,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";

const specialities = [
  {
    icon: HeartPulse,
    title: "Cardiology",
    description: "Interventional & preventive heart care led by senior cardiologists.",
    query: "Cardiology",
    tint: "from-rose-500/15 to-blue-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    icon: Brain,
    title: "Neurology",
    description: "Advanced brain, spine, migraine, and nerve disorder treatment.",
    query: "Neurology",
    tint: "from-indigo-500/15 to-cyan-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    icon: Ribbon,
    title: "Oncology",
    description: "Coordinated precision oncology with compassionate multidisciplinary care.",
    query: "Oncology",
    tint: "from-violet-500/15 to-fuchsia-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: Bone,
    title: "Orthopaedics",
    description: "Joint replacement, sports injury, and mobility rehabilitation.",
    query: "Orthopaedics",
    tint: "from-sky-500/15 to-blue-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    icon: Baby,
    title: "Women & Child Care",
    description: "Comprehensive maternity, gynecology, and pediatric specialists.",
    query: "Women & Child Care",
    tint: "from-pink-500/15 to-rose-500/10 text-pink-600 dark:text-pink-400",
  },
  {
    icon: Activity,
    title: "Gastroenterology",
    description: "Modern diagnostics and care for digestive and liver wellness.",
    query: "Gastroenterology",
    tint: "from-cyan-500/15 to-teal-500/10 text-cyan-600 dark:text-cyan-400",
  },
];

const symptomQuickChips = [
  { label: "Heart / BP", spec: "Cardiology" },
  { label: "Migraine / Nerve", spec: "Neurology" },
  { label: "Knee / Joint", spec: "Orthopaedics" },
  { label: "Pediatric / Care", spec: "Women & Child Care" },
  { label: "Stomach / Liver", spec: "Gastroenterology" },
];

function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [heroQuery, setHeroQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/public/doctors")
      .then((res) => {
        if (!cancelled) setDoctors(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    api
      .get("/api/public/hospitals")
      .then((res) => {
        if (!cancelled) setHospitals(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const instantMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return doctors
      .filter((d) =>
        [d.name, d.specialization, d.departmentName, d.hospitalName, d.location]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [heroQuery, doctors]);

  const openChatbotWithPrompt = (prompt) => {
    window.dispatchEvent(
      new CustomEvent("medicare:open-chatbot", { detail: { prompt } })
    );
  };

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (!q) {
      navigate("/find-doctor");
      return;
    }
    navigate(`/find-doctor?query=${encodeURIComponent(q)}`);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* =====================================================
          HERO SECTION — CLEAN RESPONSIVE SPLIT DECK
      ===================================================== */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-br from-slate-50 via-blue-50/60 to-cyan-50/40 dark:from-[#070b14] dark:via-[#0b132b] dark:to-[#0f172a]">
        <div className="pointer-events-none absolute -right-28 -top-28 h-[460px] w-[460px] rounded-full bg-blue-600/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* LEFT HERO CONTENT */}
            <div className="animate-fade-in-up lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold tracking-wide text-blue-700 shadow-xs backdrop-blur-sm dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-cyan-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
                NEXT-GEN CLINICAL PLATFORM · 24/7 CARE
              </div>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight text-[var(--heading)] sm:text-5xl lg:text-[56px]">
                Precision Healthcare,{" "}
                <span className="bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 bg-clip-text font-serif font-normal italic text-transparent dark:from-blue-400 dark:via-cyan-300 dark:to-sky-400">
                  Built Around You.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-7 text-[var(--text)] sm:text-lg">
                Explore accredited hospitals, reserve real-time 30-minute clinic
                slots, inspect e-prescriptions &amp; invoices, and chat anytime with{" "}
                <strong className="text-[var(--heading)]">MediCare CareAssist AI</strong>.
              </p>

              {/* INTERACTIVE SEARCH & SYMPTOM MATCH */}
              <div className="relative mt-7 max-w-xl">
                <form
                  onSubmit={handleHeroSearchSubmit}
                  className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--shadow-md)] sm:flex-row sm:items-center"
                >
                  <div className="relative flex flex-1 items-center">
                    <Search className="ml-3 h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400" />
                    <input
                      type="text"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder="Search doctor, speciality, or city..."
                      className="h-11 w-full bg-transparent px-3 text-sm text-[var(--heading)] outline-none placeholder:text-[var(--muted)]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-5 text-xs font-bold text-white shadow-sm transition hover:from-blue-800 hover:to-cyan-700"
                  >
                    Search Specialists
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>

                {instantMatches.length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
                    <div className="divide-y divide-[var(--border)]">
                      {instantMatches.map((doc) => (
                        <Link
                          key={doc.id}
                          to={`/doctors/${doc.id}`}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-[var(--surface-soft)]"
                        >
                          <div className="min-w-0">
                            <p className="m-0 truncate text-sm font-bold text-[var(--heading)]">
                              {doc.name}
                            </p>
                            <p className="m-0 truncate text-xs text-[var(--muted)]">
                              {doc.specialization} · {doc.hospitalName || doc.location}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-bold text-blue-700 dark:text-cyan-300">
                            View Slots →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    Quick match:
                  </span>
                  {symptomQuickChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() =>
                        navigate(`/find-doctor?specialization=${encodeURIComponent(chip.spec)}`)
                      }
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--heading)] transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:bg-blue-950/50 dark:hover:text-cyan-300"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CTA BUTTONS */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? "/appointments" : "/login"}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(29,78,216,0.26)] transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-cyan-700"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  {isAuthenticated ? "Open Portal & Book" : "Book an Appointment"}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/find-doctor"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-5 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-cyan-300 dark:hover:bg-blue-900/50"
                >
                  <Stethoscope className="h-4 w-4" />
                  Browse Doctors
                </Link>
              </div>
            </div>

            {/* RIGHT HERO: LIVE CLINICAL COMMAND CONSOLE (Zero overlap, responsive!) */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-[#0b132b] p-6 text-white shadow-[0_28px_60px_rgba(11,19,43,0.28)] dark:border-slate-800">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                      MEDICARE LIVE NETWORK
                    </span>
                    <h2 className="m-0 mt-1 text-lg font-extrabold text-white">
                      Digital Care Command
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    Online 24/7
                  </span>
                </div>

                {/* LIVE STATS ROW */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="tabular-nums text-2xl font-extrabold text-white">
                      {doctors.length > 0 ? `${doctors.length}+` : "8+"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-300">Specialists</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="tabular-nums text-2xl font-extrabold text-cyan-300">
                      {hospitals.length > 0 ? hospitals.length : "3"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-300">Hospitals</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="text-2xl font-extrabold text-blue-300">30m</div>
                    <div className="mt-0.5 text-[11px] text-slate-300">Live Slots</div>
                  </div>
                </div>

                {/* WORKFLOW MODULES */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      icon: Stethoscope,
                      title: "Specialist Finder",
                      sub: "Filter by city & dept",
                      to: "/find-doctor",
                    },
                    {
                      icon: CalendarCheck2,
                      title: "Slot Scheduling",
                      sub: "Instant confirmation",
                      to: isAuthenticated ? "/appointments" : "/login",
                    },
                    {
                      icon: FileText,
                      title: "Digital Records",
                      sub: "Prescriptions & notes",
                      to: isAuthenticated ? "/medical-records" : "/login",
                    },
                    {
                      icon: CreditCard,
                      title: "Smart Billing",
                      sub: "One-click receipts",
                      to: isAuthenticated ? "/bills" : "/login",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        to={item.to}
                        className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-cyan-400/50 hover:bg-white/10"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">
                            {item.title}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {item.sub}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                    JWT + Google OAuth2 Secured
                  </span>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("medicare:open-search"))}
                    className="font-bold text-cyan-300 hover:text-white"
                  >
                    Press Ctrl+K
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          QUICK ACTION STRIP
      ===================================================== */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {[
            ["01", "Book Appointment", isAuthenticated ? "/appointments" : "/login"],
            ["02", "Find a Doctor", "/find-doctor"],
            ["03", "Explore Hospitals", "/hospitals"],
            ["04", "Medical Specialities", "/specialities"],
            ["05", "24/7 Help & Support", "/help"],
          ].map(([num, title, to]) => (
            <Link
              key={num}
              to={to}
              className="group flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-[var(--surface-soft)]"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold tracking-widest text-blue-600 dark:text-cyan-400">
                  {num}
                </span>
                <span className="text-sm font-bold text-[var(--heading)]">
                  {title}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-blue-600 transition group-hover:translate-x-1 dark:text-cyan-400" />
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================
          HOW IT WORKS — 3-STEP PATIENT JOURNEY
      ===================================================== */}
      <section className="border-b border-[var(--border)] bg-[var(--surface-soft)]/70 py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="m-0 text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                SEAMLESS PATIENT JOURNEY
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--heading)] sm:text-3xl">
                From symptom check to prescription in{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  3 simple steps.
                </span>
              </h2>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold text-blue-700 dark:text-cyan-300">
              <Zap className="h-3.5 w-3.5" />
              Under 60 seconds
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Stethoscope,
                title: "Discover & Match",
                desc: "Filter specialists by department or city, or ask CareAssist AI to match your symptoms.",
              },
              {
                step: "02",
                icon: CalendarCheck2,
                title: "Pick a Live 30-Min Slot",
                desc: "Check real-time clinic availability from 9:00 AM to 5:30 PM and confirm instantly.",
              },
              {
                step: "03",
                icon: FileText,
                title: "Track Records & Receipts",
                desc: "View doctor prescriptions, clinical notes, and settle invoices directly from your portal.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--heading)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          SPECIALITIES
      ===================================================== */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="m-0 text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                CENTERS OF EXCELLENCE
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                Comprehensive care,{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  close to you.
                </span>
              </h2>
            </div>
            <p className="m-0 max-w-md text-sm leading-6 text-[var(--muted)]">
              Explore multidisciplinary departments staffed by experienced specialists
              and supported by connected clinical workflows.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {specialities.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-[var(--shadow-md)]"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.tint}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[var(--heading)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {item.description}
                  </p>
                  <Link
                    to={`/find-doctor?specialization=${encodeURIComponent(item.query)}`}
                    className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold text-blue-700 transition group-hover:gap-3 dark:text-cyan-400"
                  >
                    Find specialists
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          FEATURED DOCTORS PREVIEW (LIVE DB DATA)
      ===================================================== */}
      {doctors.length > 0 && (
        <section className="border-y border-[var(--border)] bg-[var(--surface)] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="m-0 text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                  MEET OUR SPECIALISTS
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                  Featured Doctors
                </h2>
              </div>
              <Link
                to="/find-doctor"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-cyan-400"
              >
                View all doctors
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.slice(0, 4).map((doc) => (
                <Link
                  key={doc.id}
                  to={`/doctors/${doc.id}`}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 transition hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-cyan-600 text-lg font-bold text-white">
                      {doc.name?.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
                    </div>
                    <div className="min-w-0">
                      <h3 className="m-0 truncate text-base font-bold text-[var(--heading)]">
                        {doc.name}
                      </h3>
                      <p className="m-0 mt-0.5 truncate text-xs font-semibold text-blue-700 dark:text-cyan-400">
                        {doc.specialization}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
                    <div className="flex items-center gap-2 truncate">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                      <span className="truncate">{doc.hospitalName || "MediCare Hospital"}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                      <span className="truncate">{doc.location || "Available On-Site"}</span>
                    </div>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 group-hover:gap-2.5 dark:text-cyan-400">
                    View profile &amp; slots
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          HOSPITAL NETWORK SHOWCASE (LIVE DB DATA)
      ===================================================== */}
      {hospitals.length > 0 && (
        <section className="border-b border-[var(--border)] bg-[var(--background)] py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="m-0 text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                  ACCREDITED HOSPITALS
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                  Centers across India
                </h2>
              </div>
              <Link
                to="/hospitals"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-cyan-400"
              >
                Explore all hospitals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {hospitals.slice(0, 3).map((hosp) => (
                <Link
                  key={hosp.id}
                  to={`/hospitals/${hosp.id}`}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] transition hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                      <MapPin className="h-3.5 w-3.5" />
                      {hosp.location || "India"}
                    </span>
                    <Building2 className="h-5 w-5 text-blue-600 opacity-75 dark:text-cyan-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--heading)]">
                    {hosp.name}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                    {hosp.address || "Full-service multispeciality medical campus"}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)]">
                      <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" />
                      {hosp.phone || "+91 1800 123 4567"}
                    </span>
                    <span className="font-bold text-blue-700 group-hover:translate-x-0.5 dark:text-cyan-400">
                      Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          AI CAREASSIST SPOTLIGHT
      ===================================================== */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-md)] sm:p-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                <MessageSquareHeart className="h-4 w-4" />
                24/7 AI CUSTOMER SUPPORT
              </div>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">
                Instant healthcare guidance with{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  CareAssist AI.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--text)] sm:text-base">
                Not sure which specialist to visit, looking for a hospital branch,
                or need help with appointments and billing? Chat with CareAssist AI
                for real-time answers connected directly to our hospital directory.
              </p>

              <div className="mt-6 space-y-2.5 text-sm">
                {[
                  "Symptom-to-speciality routing with live doctor cards",
                  "Hospital address, phone & emergency desk lookup",
                  "Portal guidance for appointments, bills & medical records",
                ].map((pt) => (
                  <div key={pt} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                    <span className="font-medium text-[var(--heading)]">{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Try asking CareAssist AI
              </p>
              <div className="mt-3 space-y-2.5">
                {[
                  "Find a Cardiologist in Bengaluru",
                  "I have recurring migraines — which doctor?",
                  "Show all MediCare hospital locations",
                  "How do I pay my pending hospital bill?",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => openChatbotWithPrompt(prompt)}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left text-sm font-semibold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                  >
                    <span>&ldquo;{prompt}&rdquo;</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          BOTTOM CTA BANNER
      ===================================================== */}
      <section className="pb-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0b132b] via-[#172554] to-[#0891b2] px-7 py-10 text-white shadow-[0_20px_48px_rgba(11,19,43,0.28)] sm:px-12 sm:py-12">
            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                  READY WHEN YOU ARE
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                  Take the next step{" "}
                  <span className="font-serif font-normal italic text-cyan-300">
                    towards better care.
                  </span>
                </h2>
                <p className="mt-2 max-w-lg text-sm text-slate-200">
                  Book your consultation online or speak with our support team anytime.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/find-doctor"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-sm transition hover:bg-blue-50"
                >
                  Find a Doctor
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <Clock className="h-4 w-4" />
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
