import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Phone,
  Building2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import api from "../../../services/api";

function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadHospitals = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/api/public/hospitals");
      setHospitals(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to load hospitals:", err);
      setError("Unable to load hospitals. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/public/hospitals")
      .then((response) => {
        if (!cancelled) {
          setHospitals(Array.isArray(response.data) ? response.data : []);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load hospitals. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredHospitals = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return hospitals;

    return hospitals.filter((hospital) =>
      [hospital.name, hospital.location, hospital.address, hospital.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [hospitals, search]);

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0b132b] text-white">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#0891b2] opacity-30" />
        <div className="relative mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_260px]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#bae6fd]">
                MEDICARE · HOSPITAL NETWORK
              </p>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                Find the right{" "}
                <span className="block font-serif font-normal italic text-[#bae6fd]">
                  hospital.
                </span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
                Explore accredited hospitals and healthcare facilities available
                through the MediCare network.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl font-extrabold text-[#bae6fd]">
                {loading ? "—" : String(hospitals.length).padStart(2, "0")}
              </span>
              <p className="mt-1 text-sm text-white/75">
                Accredited Healthcare Locations
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DIRECTORY */}
      <section>
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-14">
          <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <label
              htmlFor="hospital-search"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-[#22d3ee]"
            >
              Search Hospitals
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  id="hospital-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by hospital name, city, or address..."
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--heading)] outline-none transition focus:border-[#1d4ed8] dark:focus:border-[#22d3ee]"
                />
              </div>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="h-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-bold text-[var(--text)] transition hover:border-[#1d4ed8]"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                onClick={loadHospitals}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-6 text-sm font-bold text-white transition hover:bg-[#0b132b] dark:bg-[#2563eb]"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
            </div>
          </div>

          {!loading && !error && (
            <p className="mb-5 text-sm text-[var(--muted)]">
              Showing{" "}
              <strong className="text-[var(--heading)]">
                {filteredHospitals.length}
              </strong>{" "}
              hospital{filteredHospitals.length !== 1 ? "s" : ""}
            </p>
          )}

          {loading && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
                />
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-[var(--surface)] p-10 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
              <h3 className="mt-3 text-lg font-bold text-[var(--heading)]">
                Unable to load hospitals
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{error}</p>
              <button
                type="button"
                onClick={loadHospitals}
                className="mt-5 rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-sm font-bold text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && filteredHospitals.length > 0 && (
            <div className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredHospitals.map((hospital, index) => (
                <article
                  key={hospital.id}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] transition hover:-translate-y-1 hover:border-[#1d4ed8]/40 hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                    <span className="text-xs font-extrabold tracking-widest text-[#1d4ed8] dark:text-[#22d3ee]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eff6ff] text-[#1d4ed8] transition group-hover:bg-[#1d4ed8] group-hover:text-white dark:bg-[#172554] dark:text-[#22d3ee]">
                      <Building2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col pt-5">
                    <h3 className="text-xl font-bold leading-snug text-[var(--heading)]">
                      {hospital.name}
                    </h3>

                    <div className="mt-4 space-y-2.5 text-sm text-[var(--muted)]">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                        <span>{hospital.location || "Location unavailable"}</span>
                      </div>
                      {hospital.address && (
                        <div className="flex items-start gap-2.5">
                          <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                          <span>{hospital.address}</span>
                        </div>
                      )}
                      {hospital.phone && (
                        <div className="flex items-center gap-2.5">
                          <Phone className="h-4 w-4 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                          <span>{hospital.phone}</span>
                        </div>
                      )}
                    </div>

                    <Link
                      to={`/hospitals/${hospital.id}`}
                      className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-[#1d4ed8] transition group-hover:gap-3 dark:text-[#22d3ee]"
                    >
                      View Hospital
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Hospitals;
