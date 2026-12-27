import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Building2,
  MapPin,
  Phone,
  Stethoscope,
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  ShieldCheck,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";

function HospitalProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.get(`/api/public/hospitals/${id}`),
      api.get(`/api/public/doctors/hospital/${id}`).catch(() => ({ data: [] })),
    ])
      .then(([hospitalRes, doctorsRes]) => {
        if (!cancelled) {
          setHospital(hospitalRes.data);
          setDoctors(Array.isArray(doctorsRes.data) ? doctorsRes.data : []);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Failed to load hospital:", err);
        if (!cancelled) {
          setHospital(null);
          setError(
            err.response?.status === 404
              ? "Hospital not found."
              : "Unable to load hospital information."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">
        <section className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#1d4ed8] dark:border-slate-800 dark:border-t-[#38bdf8]" />
            <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-[#1d4ed8] dark:text-[#38bdf8]">
              MEDICARE · HOSPITAL PROFILE
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Loading hospital details...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (error || !hospital) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-12 text-[var(--heading)] sm:px-6 lg:px-8">
        <section className="mx-auto flex min-h-[55vh] max-w-4xl items-center justify-center">
          <div className="w-full rounded-[26px] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center shadow-[var(--shadow-sm)]">
            <span className="text-5xl font-bold text-[#cbd5e1] dark:text-[#1e293b]">
              404
            </span>
            <p className="mt-4 text-[10px] font-bold tracking-[0.2em] text-[#1d4ed8] dark:text-[#38bdf8]">
              MEDICARE · HOSPITAL PROFILE
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Hospital{" "}
              <span className="font-serif font-normal italic text-[#1d4ed8] dark:text-[#38bdf8]">
                not found.
              </span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[var(--muted)]">
              {error || "The requested hospital could not be found."}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/hospitals")}
                className="rounded-xl bg-[#1d4ed8] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#0b132b] dark:bg-[#2563eb]"
              >
                ← Back to Hospitals
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-xs font-bold text-[#1d4ed8] no-underline transition hover:bg-[#eff6ff] dark:text-[#38bdf8]"
              >
                Contact MediCare
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0b132b] text-white">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#0891b2] opacity-30" />
        <div className="relative mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <Link
            to="/hospitals"
            className="inline-flex items-center gap-2 text-xs font-bold !text-[#bae6fd] no-underline transition hover:!text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Hospitals
          </Link>

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1fr_280px]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#bae6fd]">
                MEDICARE · ACCREDITED FACILITY
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                {hospital.name}
              </h1>
              <p className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#bae6fd]" />
                  {hospital.location || "MediCare Network"}
                </span>
                {hospital.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-[#bae6fd]" />
                    {hospital.phone}
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl font-extrabold text-[#bae6fd]">
                {String(doctors.length).padStart(2, "0")}
              </span>
              <p className="mt-1 text-sm text-white/75">
                Specialists Practicing Here
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FACILITY DETAILS + SIDEBAR */}
      <section>
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
                  FACILITY OVERVIEW
                </p>
                <h2 className="mt-2 text-2xl font-bold text-[var(--heading)]">
                  Location &amp; Contact Information
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[var(--surface-soft)] p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-[#22d3ee]">
                      <MapPin className="h-4 w-4" />
                      City / Region
                    </div>
                    <p className="mt-2 text-base font-bold text-[var(--heading)]">
                      {hospital.location || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-soft)] p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-[#22d3ee]">
                      <Phone className="h-4 w-4" />
                      Helpline
                    </div>
                    <p className="mt-2 text-base font-bold text-[var(--heading)]">
                      {hospital.phone || "+91 1800 123 4567"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-soft)] p-5 sm:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-[#22d3ee]">
                      <Building2 className="h-4 w-4" />
                      Street Address
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--text)]">
                      {hospital.address || "Address details available at reception."}
                    </p>
                  </div>
                </div>
              </article>

              {/* DOCTORS AT THIS HOSPITAL */}
              <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
                      MEDICAL TEAM
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[var(--heading)]">
                      Doctors at {hospital.name}
                    </h2>
                  </div>
                  <Link
                    to="/find-doctor"
                    className="text-xs font-bold text-[#1d4ed8] no-underline hover:underline dark:text-[#22d3ee]"
                  >
                    Browse All Doctors →
                  </Link>
                </div>

                {doctors.length === 0 ? (
                  <p className="mt-5 text-sm text-[var(--muted)]">
                    No doctors are currently listed for this facility. Browse the full directory or contact support for assistance.
                  </p>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {doctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-5"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1d4ed8] text-white">
                              <Stethoscope className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <h3 className="truncate text-base font-bold text-[var(--heading)]">
                                {doc.name}
                              </h3>
                              <p className="truncate text-xs font-semibold text-[#1d4ed8] dark:text-[#22d3ee]">
                                {doc.specialization || "Specialist"}
                              </p>
                            </div>
                          </div>
                          {doc.departmentName && (
                            <p className="mt-3 text-xs text-[var(--muted)]">
                              Department: <strong className="text-[var(--text)]">{doc.departmentName}</strong>
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex gap-2">
                          <Link
                            to={`/doctors/${doc.id}`}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[#1d4ed8] no-underline transition hover:border-[#1d4ed8] dark:text-[#22d3ee]"
                          >
                            Profile
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(isAuthenticated ? "/appointments" : "/login", {
                                state: { doctorId: doc.id, from: `/hospitals/${id}` },
                              })
                            }
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#1d4ed8] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0b132b] dark:bg-[#2563eb]"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </div>

            {/* SIDEBAR CTA */}
            <aside className="h-fit space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-[#1d4ed8] p-6 text-white shadow-[0_14px_34px_rgba(0,107,85,0.2)]">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#bae6fd]">
                  PATIENT APPOINTMENTS
                </p>
                <h2 className="mt-3 text-2xl font-bold text-white">
                  Schedule a visit at{" "}
                  <span className="font-serif font-normal italic text-[#bae6fd]">
                    {hospital.location || "MediCare"}.
                  </span>
                </h2>
                <p className="mt-3 text-xs leading-6 text-white/80">
                  {isAuthenticated
                    ? "Proceed directly to pick a specialist and time slot."
                    : "Sign in or register to book an appointment with any doctor at this hospital."}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate(isAuthenticated ? "/appointments" : "/login", {
                      state: { from: `/hospitals/${id}` },
                    })
                  }
                  className="mt-6 flex h-12 w-full items-center justify-between rounded-xl bg-white px-5 text-xs font-bold text-[#1d4ed8] transition hover:bg-[#eff6ff]"
                >
                  <span className="inline-flex items-center gap-2">
                    <CalendarCheck2 className="h-4 w-4" />
                    {isAuthenticated ? "Book Appointment" : "Sign In to Book"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  to="/hospitals"
                  className="mt-3 flex h-11 items-center justify-center rounded-xl border border-white/40 text-xs font-bold !text-white no-underline transition hover:bg-white hover:!text-[#1d4ed8]"
                >
                  View All Hospitals
                </Link>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                  <div>
                    <p className="text-sm font-bold text-[var(--heading)]">
                      24/7 Emergency Support
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      Urgent care and trauma units remain open round the clock. Call{" "}
                      <strong>{hospital.phone || "+91 1800 123 4567"}</strong> for immediate help.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HospitalProfile;
