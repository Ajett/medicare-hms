import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";

const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isAuthenticated } = useAuth();

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/api/public/doctors/${id}`)
      .then((response) => {
        if (!cancelled) {
          setDoctor(response.data);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Failed to load doctor:", err);
        if (!cancelled) {
          setError(
            "We couldn't find this doctor. The profile may no longer be available."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    api
      .get(`/api/public/doctors/${id}/slots`)
      .then((res) => {
        if (!cancelled) setSlots(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // =====================================================
  // BOOK APPOINTMENT
  // =====================================================

  const handleBookAppointment = () => {
    if (!doctor) {
      return;
    }

    // Not logged in → login first
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: `/doctors/${id}`,
          doctorId: doctor.id,
        },
      });

      return;
    }

    // Already logged in → appointment page directly
    navigate("/appointments", {
      state: {
        doctorId: doctor.id,
      },
    });
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)]">
        <div className="flex min-h-[70vh] flex-col items-center justify-center">
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-[#1d4ed8] dark:border-slate-800 dark:border-t-[#22d3ee]" />

          <p className="mt-4 text-sm font-semibold text-[var(--muted)]">
            Loading doctor profile...
          </p>
        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error || !doctor) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16">
        <div className="mx-auto flex max-w-3xl items-center justify-center">
          <div className="w-full rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.12)] sm:p-12">

            <span className="text-6xl font-bold text-slate-300 dark:text-slate-700">
              404
            </span>

            <h1 className="mt-5 text-3xl font-bold text-[var(--heading)]">
              Doctor profile{" "}
              <span className="font-serif italic font-normal text-[#1d4ed8] dark:text-[#22d3ee]">
                not found.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[var(--muted)]">
              {error ||
                "This doctor profile is currently unavailable."}
            </p>

            <button
              type="button"
              onClick={() => navigate("/find-doctor")}
              className="mt-7 inline-flex h-12 items-center gap-3 rounded-xl bg-[#1d4ed8] px-6 text-sm font-bold !text-white shadow-md transition hover:bg-[#0b132b] dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8]"
            >
              Back to Find a Doctor
              <span>→</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">

      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="relative overflow-hidden bg-[var(--surface)]">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-50/70 dark:bg-blue-950/30" />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

          <button
            type="button"
            onClick={() => navigate("/find-doctor")}
            className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[#1d4ed8] dark:hover:text-[#22d3ee]"
          >
            ← Back to doctors
          </button>

          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">

            <div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[26px] bg-gradient-to-br from-[#1d4ed8] to-[#0891b2] text-4xl font-bold !text-white shadow-lg">
                  {doctor.name
                    ? doctor.name.charAt(0).toUpperCase()
                    : "D"}
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
                    MEDICARE · MEDICAL TEAM
                  </p>

                  <h1 className="mt-2 text-3xl font-bold text-[var(--heading)] sm:text-4xl lg:text-5xl">
                    {doctor.name}
                  </h1>

                  <p className="mt-2 text-base font-semibold text-[#0891b2] dark:text-[#22d3ee]">
                    {doctor.specialization ||
                      "Medical Specialist"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[26px] border border-[var(--border)] bg-[var(--surface-soft)] p-6">

              <span className="text-4xl font-bold text-slate-300 dark:text-slate-700">
                {String(doctor.id).padStart(2, "0")}
              </span>

              <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                Discover this doctor's department and
                practice location, then continue to arrange
                your appointment through MediCare.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          DETAILS
          ===================================================== */}

      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">

          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
              PROFILE DETAILS
            </p>

            <h2 className="mt-2 text-3xl font-bold text-[var(--heading)] sm:text-4xl">
              Care with{" "}
              <span className="font-serif italic font-normal text-[#1d4ed8] dark:text-[#22d3ee]">
                clarity.
              </span>
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {[
              ["DOCTOR", doctor.name],
              [
                "SPECIALIZATION",
                doctor.specialization || "Not specified",
              ],
              [
                "DEPARTMENT",
                doctor.departmentName || "Not specified",
              ],
              [
                "HOSPITAL & LOCATION",
                [doctor.hospitalName, doctor.location].filter(Boolean).join(" · ") || "Location not specified",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
              >
                <p className="text-[10px] font-bold tracking-[0.14em] text-[var(--muted)]">
                  {label}
                </p>

                <p className="mt-3 text-base font-bold leading-6 text-[var(--heading)]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {slots.length > 0 && (
            <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1d4ed8] dark:text-[#22d3ee]">
                    LIVE CLINIC AVAILABILITY
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[var(--heading)]">
                    Today&apos;s Consultation Slots
                  </h3>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1d4ed8] dark:bg-blue-950/60 dark:text-[#38bdf8]">
                  {slots.filter((s) => !s.booked).length} slots open
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
                {slots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.booked}
                    onClick={handleBookAppointment}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                      slot.booked
                        ? "cursor-not-allowed border-[var(--border)] bg-[var(--surface-soft)] text-[var(--muted)] line-through opacity-50"
                        : "border-blue-200 bg-blue-50/70 text-[#1d4ed8] hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#38bdf8] dark:hover:border-[#22d3ee] dark:hover:bg-[#2563eb] dark:hover:text-white"
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          BOOKING CTA
          ===================================================== */}

      <section className="bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">

          <div className="rounded-[28px] bg-gradient-to-br from-[#0b132b] via-[#172554] to-[#0891b2] p-7 !text-white shadow-xl sm:p-10 lg:p-12">

            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <p className="text-xs font-bold tracking-[0.18em] !text-white/60">
                  APPOINTMENTS
                </p>

                <h2 className="mt-3 text-3xl font-bold !text-white sm:text-4xl">
                  Ready to see{" "}
                  <span className="font-serif italic font-normal">
                    {doctor.name}?
                  </span>
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-6 !text-white/75 sm:text-base">
                  {isAuthenticated
                    ? "Continue directly to appointment booking."
                    : "Sign in first to continue with appointment booking."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookAppointment}
                className="inline-flex h-13 shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-7 py-3.5 text-sm font-bold !text-[#1d4ed8] transition hover:bg-[#eff6ff]"
              >
                Book Appointment
                <span>→</span>
              </button>

            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          NOTE
          ===================================================== */}

      <section className="border-t border-[var(--border)] bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <p className="text-xs leading-5 text-[var(--muted)]">
            MediCare provides this information to help
            patients discover available medical services.
            Appointment availability may depend on the
            selected hospital and schedule.
          </p>

        </div>
      </section>

    </main>
  );
};

export default DoctorProfile;