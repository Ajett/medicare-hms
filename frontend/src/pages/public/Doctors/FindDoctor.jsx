import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Building2,
  Stethoscope,
  ArrowRight,
  Clock,
  CalendarCheck2,
  X,
  Sparkles,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";

const SPECIALITY_CHIPS = [
  "All",
  "Cardiology",
  "Neurology",
  "Oncology",
  "Orthopaedics",
  "Women & Child Care",
  "Gastroenterology",
];

const FindDoctor = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const initialQuery = searchParams.get("query") || "";
  const initialSpec = searchParams.get("specialization") || "";

  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState(initialQuery);
  const [specialization, setSpecialization] = useState(initialSpec);
  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [slotDrawerDoc, setSlotDrawerDoc] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const fetchDoctors = async (opts = {}) => {
    const q = opts.query ?? "";
    const spec = opts.specialization ?? "";
    const loc = opts.location ?? "";
    try {
      setLoading(true);
      setError("");
      if (q || spec || loc) {
        const params = {};
        if (q) params.query = q;
        if (spec) params.specialization = spec;
        if (loc) params.location = loc;
        const response = await api.get("/api/public/doctors/search", { params });
        setDoctors(Array.isArray(response.data) ? response.data : []);
      } else {
        const response = await api.get("/api/public/doctors");
        setDoctors(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      console.error("Failed to load doctors:", err);
      setError("Unable to load doctors right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const params = {};
    if (initialQuery.trim()) params.query = initialQuery.trim();
    if (initialSpec.trim()) params.specialization = initialSpec.trim();

    const req =
      Object.keys(params).length > 0
        ? api.get("/api/public/doctors/search", { params })
        : api.get("/api/public/doctors");

    req
      .then((response) => {
        if (!cancelled) {
          setDoctors(Array.isArray(response.data) ? response.data : []);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Failed to load doctors:", err);
        if (!cancelled) {
          setError("Unable to load doctors right now. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialQuery, initialSpec]);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setSearching(true);
      setError("");
      const params = {};
      if (query.trim()) params.query = query.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      if (location.trim()) params.location = location.trim();

      const response = await api.get("/api/public/doctors/search", { params });
      setDoctors(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Doctor search failed:", err);
      setError("Unable to search doctors. Please try again.");
      setDoctors([]);
    } finally {
      setSearching(false);
    }
  };

  const handleChipSelect = async (chip) => {
    const nextSpec = chip === "All" ? "" : chip;
    setSpecialization(nextSpec);
    if (nextSpec) {
      setSearchParams({ specialization: nextSpec });
    } else {
      setSearchParams({});
    }
    await fetchDoctors({
      query: query.trim(),
      specialization: nextSpec,
      location: location.trim(),
    });
  };

  const handleClear = () => {
    setQuery("");
    setSpecialization("");
    setLocation("");
    setSearchParams({});
    fetchDoctors();
  };

  const openSlotPreview = async (doc) => {
    setSlotDrawerDoc(doc);
    setSlots([]);
    setSlotsLoading(true);
    try {
      const res = await api.get(`/api/public/doctors/${doc.id}/slots`);
      setSlots(Array.isArray(res.data) ? res.data : []);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBookAppointment = (doctorId) => {
    if (isAuthenticated) {
      navigate("/appointments", {
        state: { doctorId },
      });
      return;
    }
    navigate(`/doctors/${doctorId}`, {
      state: { booking: true },
    });
  };

  const cities = useMemo(
    () => [...new Set(doctors.map((d) => d.location).filter(Boolean))],
    [doctors]
  );

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-br from-slate-50 via-blue-50/60 to-cyan-50/40 dark:from-[#070b14] dark:via-[#0b132b] dark:to-[#0f172a]">
        <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-bold text-blue-700 shadow-xs transition hover:border-blue-600 dark:text-cyan-300"
            >
              ← Back to Patient Portal
            </Link>
          )}

          <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-cyan-400">
                MEDICARE · SPECIALIST DIRECTORY
              </p>

              <h1 className="mt-3 text-4xl font-extrabold leading-[1.06] sm:text-5xl">
                Find the right{" "}
                <span className="font-serif font-normal italic text-blue-700 dark:text-cyan-400">
                  doctor for you.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--text)] sm:text-base">
                Search specialists by name, department, or city, preview today&apos;s live
                clinic slots, and book your visit in seconds.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between">
                <span className="tabular-nums text-3xl font-extrabold text-blue-700 dark:text-cyan-400">
                  {loading ? "—" : String(doctors.length).padStart(2, "0")}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300">
                  Live Directory
                </span>
              </div>
              <p className="mt-2 text-xs font-medium text-[var(--muted)]">
                Verified specialists across {cities.length || 3} city network(s). No login
                required to browse.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH & QUICK SPECIALITY PILLS */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearch}
            className="grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_auto]"
          >
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                Doctor / Speciality
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="text"
                  placeholder="Search doctor name or speciality"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                Speciality
              </label>
              <input
                type="text"
                placeholder="e.g. Cardiology"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                City / Location
              </label>
              <input
                type="text"
                placeholder="e.g. Bengaluru, Mumbai"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm text-[var(--heading)] outline-none transition focus:border-blue-600 dark:focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={searching}
              className="h-12 self-end rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-6 text-xs font-bold text-white shadow-[0_8px_20px_rgba(29,78,216,0.2)] transition hover:from-blue-800 hover:to-cyan-700 disabled:opacity-60"
            >
              {searching ? "Searching..." : "Search Doctors"}
            </button>
          </form>

          {/* SPECIALITY PILLS */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SPECIALITY_CHIPS.map((chip) => {
                const active =
                  (chip === "All" && !specialization) ||
                  specialization.toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleChipSelect(chip)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-gradient-to-r from-blue-700 to-cyan-600 text-white"
                        : "border border-[var(--border)] bg-[var(--background)] text-[var(--text)] hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {(query || specialization || location) && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-bold text-blue-700 hover:underline dark:text-cyan-400"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
              <Stethoscope className="mx-auto h-10 w-10 text-blue-600 opacity-60 dark:text-cyan-400" />
              <h2 className="mt-4 text-2xl font-bold text-[var(--heading)]">
                No matching doctors found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
                Try adjusting your search filters or ask CareAssist AI to help match
                your symptoms.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white"
                >
                  View All Doctors
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("medicare:open-chatbot", {
                        detail: { prompt: "Help me find a specialist doctor" },
                      })
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-5 py-2.5 text-xs font-bold text-blue-700 dark:text-cyan-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask CareAssist AI
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <article
                  key={doctor.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-1 hover:border-blue-500/45 hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex items-start justify-between border-b border-[var(--border)] bg-[var(--surface-soft)] p-5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-cyan-600 text-xl font-bold text-white shadow-sm">
                        {doctor.name?.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() || "D"}
                      </div>
                      <div>
                        <h3 className="m-0 text-base font-bold text-[var(--heading)]">
                          {doctor.name}
                        </h3>
                        <p className="m-0 mt-0.5 text-xs font-semibold text-blue-700 dark:text-cyan-400">
                          {doctor.specialization || "Medical Specialist"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="space-y-2.5 text-xs text-[var(--muted)]">
                      {doctor.departmentName && (
                        <div className="flex items-center gap-2">
                          <Stethoscope className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                          <span>
                            Department:{" "}
                            <strong className="text-[var(--heading)]">
                              {doctor.departmentName}
                            </strong>
                          </span>
                        </div>
                      )}
                      {doctor.hospitalName && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                          <span className="truncate font-medium text-[var(--text)]">
                            {doctor.hospitalName}
                          </span>
                        </div>
                      )}
                      {doctor.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                          <span>{doctor.location}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        onClick={() => openSlotPreview(doctor)}
                        className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-500/40 bg-blue-50/70 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-50 dark:border-cyan-400/40 dark:bg-blue-950/50 dark:text-cyan-300"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Preview Today&apos;s Live Slots
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/doctors/${doctor.id}`)}
                          className="h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400"
                        >
                          Profile →
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookAppointment(doctor.id)}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 text-xs font-bold text-white transition hover:from-blue-800 hover:to-cyan-700"
                        >
                          <CalendarCheck2 className="h-3.5 w-3.5" />
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* QUICK LIVE SLOTS PREVIEW MODAL */}
      {slotDrawerDoc && (
        <div
          className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSlotDrawerDoc(null)}
        >
          <div
            className="animate-fade-in-up w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-soft)] px-6 py-4">
              <div>
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-400">
                  TODAY&apos;S CLINIC SLOTS
                </p>
                <h3 className="m-0 mt-1 text-lg font-bold text-[var(--heading)]">
                  {slotDrawerDoc.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSlotDrawerDoc(null)}
                className="rounded-xl p-2 text-[var(--muted)] hover:bg-[var(--surface)]"
                aria-label="Close slot preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {slotsLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
                </div>
              ) : slots.length === 0 ? (
                <p className="text-center text-sm text-[var(--muted)]">
                  No slot preview available right now. Open full booking to choose a date.
                </p>
              ) : (
                <>
                  <p className="mb-3 text-xs font-semibold text-[var(--muted)]">
                    {slots.filter((s) => !s.booked).length} open slots available today:
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={slot.booked}
                        onClick={() => handleBookAppointment(slotDrawerDoc.id)}
                        className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                          slot.booked
                            ? "cursor-not-allowed border-[var(--border)] bg-[var(--surface-soft)] text-[var(--muted)] line-through opacity-50"
                            : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-700 hover:text-white dark:border-blue-900 dark:bg-blue-950/70 dark:text-cyan-300"
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSlotDrawerDoc(null)}
                  className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-bold text-[var(--text)]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleBookAppointment(slotDrawerDoc.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-5 py-2 text-xs font-bold text-white"
                >
                  Proceed to Book
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default FindDoctor;
