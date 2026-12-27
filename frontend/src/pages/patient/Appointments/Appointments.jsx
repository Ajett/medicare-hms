import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  XCircle,
  Edit3,
  RotateCcw,
  Trash2,
  Stethoscope,
  Search,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../context/useToast";

function Appointments() {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();

  const isAdmin = user?.role === "ADMIN";
  const isPatient = user?.role === "PATIENT";

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(Boolean(location.state?.doctorId));
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    appointmentDate: new Date().toISOString().split("T")[0],
    appointmentTime: "",
    reason: "",
    patientId: "",
    doctorId: location.state?.doctorId ? String(location.state.doctorId) : "",
  });

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");
      const endpoint = isPatient
        ? "/api/appointments/my"
        : isAdmin
          ? "/api/appointments/all"
          : "/api/appointments";
      const response = await api.get(endpoint);
      setAppointments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const endpoint = isPatient
      ? "/api/appointments/my"
      : isAdmin
        ? "/api/appointments/all"
        : "/api/appointments";
    api
      .get(endpoint)
      .then((res) => {
        if (!cancelled) {
          setAppointments(Array.isArray(res.data) ? res.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load appointments");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    api
      .get("/api/public/doctors")
      .then((res) => {
        if (!cancelled) setDoctors(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    if (isAdmin) {
      api
        .get("/api/patients")
        .then((res) => {
          if (!cancelled) setPatients(Array.isArray(res.data) ? res.data : []);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [user?.username, isAdmin, isPatient]);

  useEffect(() => {
    if (!showForm || !formData.doctorId || !formData.appointmentDate) {
      return;
    }
    let cancelled = false;
    api
      .get(`/api/public/doctors/${formData.doctorId}/slots`, {
        params: { date: formData.appointmentDate },
      })
      .then((res) => {
        if (!cancelled) setSlots(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showForm, formData.doctorId, formData.appointmentDate]);

  const statistics = useMemo(
    () => ({
      total: appointments.length,
      scheduled: appointments.filter((a) => a.status === "SCHEDULED").length,
      confirmed: appointments.filter((a) => a.status === "CONFIRMED").length,
      completed: appointments.filter((a) => a.status === "COMPLETED").length,
    }),
    [appointments]
  );

  const resetForm = () => {
    setFormData({
      appointmentDate: new Date().toISOString().split("T")[0],
      appointmentTime: "",
      reason: "",
      patientId: "",
      doctorId: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.appointmentTime) {
      toast.error("Please select an appointment time slot.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (isPatient && !editingId) {
        await api.post("/api/appointments/patient", {
          appointmentDate: formData.appointmentDate,
          appointmentTime: formData.appointmentTime,
          reason: formData.reason,
          doctorId: Number(formData.doctorId),
        });
        toast.success("Appointment booked successfully!");
      } else if (isAdmin) {
        const payload = {
          appointmentDate: formData.appointmentDate,
          appointmentTime: formData.appointmentTime,
          reason: formData.reason,
          patientId: Number(formData.patientId),
          doctorId: Number(formData.doctorId),
        };
        if (editingId) {
          await api.put(`/api/appointments/${editingId}`, payload);
          toast.success("Appointment updated successfully!");
        } else {
          await api.post("/api/appointments", payload);
          toast.success("Appointment created successfully!");
        }
      }

      resetForm();
      setShowForm(false);
      await fetchAppointments();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save appointment";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (appt) => {
    setFormData({
      appointmentDate: appt.appointmentDate || "",
      appointmentTime: appt.appointmentTime?.substring(0, 5) || "",
      reason: appt.reason || "",
      patientId: appt.patientId || "",
      doctorId: appt.doctorId || "",
    });
    setEditingId(appt.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePatientCancel = async (id) => {
    try {
      await api.patch(`/api/appointments/${id}/cancel`);
      toast.success("Appointment cancelled.");
      await fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to cancel appointment");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/api/appointments/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      await fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update status");
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await api.delete(`/api/appointments/${id}`);
      toast.info("Appointment archived.");
      await fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to archive appointment");
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.patch(`/api/appointments/${id}/restore`);
      toast.success("Appointment restored.");
      await fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to restore appointment");
    }
  };

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((a) => {
      if (!isAdmin && a.active === false) return false;
      if (isAdmin && statusFilter === "ACTIVE" && !a.active) return false;
      if (isAdmin && statusFilter === "INACTIVE" && a.active) return false;
      if (statusFilter !== "ALL" && statusFilter !== "ACTIVE" && statusFilter !== "INACTIVE") {
        if (a.status !== statusFilter) return false;
      }
      if (!q) return true;
      return [a.doctorName, a.patientName, a.specialization, a.reason, a.status]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [appointments, isAdmin, statusFilter, searchQuery]);

  const badgeClass = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-[#eff6ff] text-[#1d4ed8] dark:bg-[#172554] dark:text-[#38bdf8]";
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
      case "CANCELLED":
        return "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300";
      default:
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-6 text-[var(--text)] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1360px] space-y-6">
        {/* HEADER */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
              SCHEDULING
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--heading)]">
              {isPatient ? "My Appointments" : "Appointment Management"}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {isPatient
                ? "Pick live clinic slots, track status, or manage upcoming visits."
                : "Schedule, confirm, complete, and manage hospital appointments."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAppointments}
              disabled={loading}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 dark:hover:border-cyan-400"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            {(isPatient || isAdmin) && (
              <button
                type="button"
                onClick={() => {
                  if (showForm) {
                    resetForm();
                    setShowForm(false);
                  } else {
                    setShowForm(true);
                  }
                }}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-5 text-xs font-bold text-white shadow-sm transition hover:from-blue-800 hover:to-cyan-700"
              >
                <Plus className={`h-4 w-4 transition ${showForm ? "rotate-45" : ""}`} />
                {showForm ? "Close Form" : isPatient ? "Book Appointment" : "New Appointment"}
              </button>
            )}
          </div>
        </section>

        {/* STATS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [CalendarClock, "Total", statistics.total],
            [Clock, "Scheduled", statistics.scheduled],
            [CheckCircle2, "Confirmed", statistics.confirmed],
            [Stethoscope, "Completed", statistics.completed],
          ].map(([Icon, label, val]) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6ff] text-[#1d4ed8] dark:bg-[#172554] dark:text-[#22d3ee]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  {label}
                </p>
                <p className="m-0 mt-0.5 text-2xl font-extrabold text-[var(--heading)]">
                  {val}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* BOOKING / EDIT FORM WITH LIVE SLOT PICKER */}
        {showForm && (isAdmin || isPatient) && (
          <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]">
            <div className="border-b border-[var(--border)] bg-[var(--surface-soft)] px-6 py-4">
              <h2 className="m-0 text-lg font-extrabold text-[var(--heading)]">
                {editingId ? "Update Appointment" : "Book Clinic Appointment"}
              </h2>
              <p className="m-0 mt-0.5 text-xs text-[var(--muted)]">
                Select a specialist and date to view real-time available clinic slots.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                {isAdmin && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                      Patient
                    </label>
                    <select
                      name="patientId"
                      value={formData.patientId}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, patientId: e.target.value }))
                      }
                      required
                      className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
                    >
                      <option value="">Select patient</option>
                      {patients.map((pt) => (
                        <option key={pt.id} value={pt.id}>
                          {pt.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                    Doctor
                  </label>
                  <select
                    name="doctorId"
                    value={formData.doctorId}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        doctorId: e.target.value,
                        appointmentTime: "",
                      }))
                    }
                    required
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
                  >
                    <option value="">Select doctor</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                    Date
                  </label>
                  <input
                    type="date"
                    name="appointmentDate"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.appointmentDate}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        appointmentDate: e.target.value,
                        appointmentTime: "",
                      }))
                    }
                    required
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
                  />
                </div>
              </div>

              {/* LIVE SLOT PICKER */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                    Available Time Slots
                  </label>
                  {formData.appointmentTime && (
                    <span className="text-xs font-bold text-[#1d4ed8] dark:text-[#22d3ee]">
                      Selected: {formData.appointmentTime}
                    </span>
                  )}
                </div>

                {!formData.doctorId ? (
                  <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--muted)]">
                    Select a doctor above to check live time slots.
                  </p>
                ) : slotsLoading ? (
                  <p className="text-xs text-[var(--muted)]">Checking doctor availability...</p>
                ) : slots.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
                    {slots.map((slot) => {
                      const selected = formData.appointmentTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={slot.booked}
                          onClick={() =>
                            setFormData((p) => ({ ...p, appointmentTime: slot.time }))
                          }
                          className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                            slot.booked
                              ? "cursor-not-allowed border-[var(--border)] bg-[var(--surface-soft)] text-[var(--muted)] line-through opacity-50"
                              : selected
                                ? "border-[#1d4ed8] bg-[#1d4ed8] text-white shadow-sm"
                                : "border-[var(--border)] bg-[var(--background)] text-[var(--heading)] hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="time"
                    value={formData.appointmentTime}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, appointmentTime: e.target.value }))
                    }
                    className="h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
                  />
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                  Reason for Visit
                </label>
                <textarea
                  rows="3"
                  maxLength={500}
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, reason: e.target.value }))
                  }
                  placeholder="Briefly describe symptoms or consultation notes..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm text-[var(--heading)] outline-none focus:border-[#1d4ed8]"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="rounded-xl border border-[var(--border)] px-5 py-2.5 text-xs font-bold text-[var(--text)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0b132b] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Update Appointment" : "Confirm Booking"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* FILTERS & SEARCH */}
        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by doctor, speciality, patient, or reason..."
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--heading)] outline-none focus:border-[#1d4ed8]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  statusFilter === st
                    ? "bg-[#1d4ed8] text-white"
                    : "border border-[var(--border)] bg-[var(--background)] text-[var(--text)] hover:border-[#1d4ed8]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </section>

        {/* APPOINTMENTS LIST */}
        <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          {loading ? (
            <div className="p-10 text-center text-sm text-[var(--muted)]">
              Loading appointments...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarClock className="mx-auto h-10 w-10 text-[var(--muted)]" />
              <h3 className="mt-3 text-base font-bold text-[var(--heading)]">
                No appointments found
              </h3>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Try changing filters or book a new consultation.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {filteredAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[var(--surface-soft)] lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[var(--heading)]">
                        {appt.doctorName}
                      </span>
                      <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8] dark:bg-[#172554] dark:text-[#38bdf8]">
                        {appt.specialization}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass(
                          appt.status
                        )}`}
                      >
                        {appt.status}
                      </span>
                      {!appt.active && (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          ARCHIVED
                        </span>
                      )}
                    </div>
                    {isAdmin && (
                      <p className="m-0 text-xs font-semibold text-[var(--text)]">
                        Patient: {appt.patientName} (#{appt.patientId})
                      </p>
                    )}
                    <p className="m-0 text-xs text-[var(--muted)]">
                      {appt.appointmentDate} at {appt.appointmentTime?.substring(0, 5)} ·{" "}
                      {appt.reason || "Routine consultation"}
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-wrap items-center gap-2">
                    {isPatient &&
                      (appt.status === "SCHEDULED" || appt.status === "CONFIRMED") && (
                        <button
                          type="button"
                          onClick={() => handlePatientCancel(appt.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel Visit
                        </button>
                      )}

                    {isAdmin && (
                      <>
                        {appt.status === "SCHEDULED" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(appt.id, "CONFIRMED")}
                            className="rounded-xl bg-[#1d4ed8] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Confirm
                          </button>
                        )}
                        {appt.status === "CONFIRMED" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(appt.id, "COMPLETED")}
                            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Complete
                          </button>
                        )}
                        {appt.status === "SCHEDULED" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(appt.id, "CANCELLED")}
                            className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEdit(appt)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--heading)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {appt.active ? (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(appt.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRestore(appt.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[#1d4ed8]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Appointments;
