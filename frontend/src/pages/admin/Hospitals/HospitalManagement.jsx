import { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";

function HospitalManagement() {
  const emptyForm = {
    name: "",
    location: "",
    address: "",
    phone: "",
  };

  const [hospitals, setHospitals] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadHospitals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/hospitals");
      setHospitals(response.data || []);
    } catch (err) {
      console.error("Failed to load hospitals:", err);
      setError(
        err.response?.data?.message || "Unable to load hospitals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/hospitals")
      .then((response) => {
        if (!cancelled) {
          setHospitals(response.data || []);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Failed to load hospitals:", err);
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load hospitals."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredHospitals = useMemo(() => {
    if (statusFilter === "ACTIVE") {
      return hospitals.filter((hospital) => hospital.active);
    }

    if (statusFilter === "INACTIVE") {
      return hospitals.filter((hospital) => !hospital.active);
    }

    return hospitals;
  }, [hospitals, statusFilter]);

  const activeCount = hospitals.filter(
    (hospital) => hospital.active
  ).length;

  const inactiveCount = hospitals.filter(
    (hospital) => !hospital.active
  ).length;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setError("");
  };

  const openCreateForm = () => {
    resetForm();
    setSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeForm = () => {
    resetForm();
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Hospital name is required.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Location is required.");
      return;
    }

    if (!formData.address.trim()) {
      setError("Address is required.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/api/hospitals/${editingId}`,
          formData
        );

        setSuccess("Hospital updated successfully.");
      } else {
        await api.post("/api/hospitals", formData);

        setSuccess("Hospital created successfully.");
      }

      resetForm();
      setShowForm(false);

      await loadHospitals();
    } catch (err) {
      console.error("Failed to save hospital:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save hospital."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hospital) => {
    setEditingId(hospital.id);

    setFormData({
      name: hospital.name || "",
      location: hospital.location || "",
      address: hospital.address || "",
      phone: hospital.phone || "",
    });

    setShowForm(true);
    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this hospital?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/api/hospitals/${id}`);

      setSuccess("Hospital deactivated successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadHospitals();
    } catch (err) {
      console.error("Failed to deactivate hospital:", err);

      setError(
        err.response?.data?.message ||
          "Unable to deactivate hospital."
      );
    }
  };

  const handleRestore = async (id) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(
        `/api/hospitals/${id}/restore`
      );

      setSuccess("Hospital restored successfully.");

      await loadHospitals();
    } catch (err) {
      console.error("Failed to restore hospital:", err);

      setError(
        err.response?.data?.message ||
          "Unable to restore hospital."
      );
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--heading)]">
      {/* PAGE HEADER */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#38bdf8]">
                <span className="h-2 w-2 rounded-full bg-[#1d4ed8]" />
                MEDICARE · ADMINISTRATION
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Hospital{" "}
                <span className="font-serif italic font-normal text-[#1d4ed8] dark:text-[#38bdf8]">
                  management.
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base">
                Create and manage hospitals available across
                the MediCare healthcare network.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* COUNT */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-5 py-4">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--muted)]">
                  TOTAL HOSPITALS
                </p>

                <div className="mt-1 flex items-end gap-3">
                  <strong className="text-3xl font-bold text-[var(--heading)]">
                    {hospitals.length}
                  </strong>

                  <span className="pb-1 text-xs text-[var(--muted)]">
                    {activeCount} active · {inactiveCount} inactive
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[#1d4ed8] px-6 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,107,85,0.22)] transition hover:bg-[#0b132b] active:scale-[0.99]"
              >
                + Create Hospital
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ALERTS */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <span className="font-bold">!</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="font-bold">✓</span>
            <span>{success}</span>
          </div>
        )}

        {/* CREATE / EDIT FORM */}
        {showForm && (
          <section className="mb-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_10px_30px_rgba(16,35,51,0.07)]">
            <div className="flex flex-col gap-4 border-b border-[var(--border)] bg-[var(--background)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#38bdf8]">
                  {editingId ? "EDIT HOSPITAL" : "NEW HOSPITAL"}
                </p>

                <h2 className="mt-1 text-xl font-bold text-[var(--heading)]">
                  {editingId
                    ? "Update hospital"
                    : "Create hospital"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="self-start rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-blue-50 dark:hover:bg-[#172554] dark:bg-[#172554]/80 sm:self-auto"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7"
            >
              {/* NAME */}
              <div>
                <label className="mb-2 block text-xs font-bold tracking-wide text-[var(--text)]">
                  HOSPITAL NAME
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter hospital name"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--heading)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/10"
                />
              </div>

              {/* LOCATION */}
              <div>
                <label className="mb-2 block text-xs font-bold tracking-wide text-[var(--text)]">
                  LOCATION
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter city / location"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--heading)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/10"
                />
              </div>

              {/* ADDRESS */}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-bold tracking-wide text-[var(--text)]">
                  ADDRESS
                </label>

                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--heading)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/10"
                />
              </div>

              {/* PHONE */}
              <div>
                <label className="mb-2 block text-xs font-bold tracking-wide text-[var(--text)]">
                  PHONE
                </label>

                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--heading)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/10"
                />
              </div>

              {/* ACTION */}
              <div className="flex items-end justify-start sm:justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-12 w-full rounded-xl bg-[#1d4ed8] px-7 text-sm font-bold text-white shadow-[0_7px_18px_rgba(0,107,85,0.18)] transition hover:bg-[#0b132b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Hospital"
                    : "Create Hospital"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* LIST HEADER */}
        <section>
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#38bdf8]">
                HEALTHCARE NETWORK
              </p>

              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                Existing{" "}
                <span className="font-serif italic font-normal text-[#1d4ed8] dark:text-[#38bdf8]">
                  hospitals.
                </span>
              </h2>
            </div>

            <p className="max-w-xl text-sm text-[var(--muted)]">
              Manage active and inactive hospitals across
              the MediCare system.
            </p>
          </div>

          {/* FILTERS */}
          <div className="mb-5 flex flex-wrap gap-2">
            {[
              ["ALL", "All", hospitals.length],
              ["ACTIVE", "Active", activeCount],
              ["INACTIVE", "Inactive", inactiveCount],
            ].map(([value, label, count]) => {
              const active = statusFilter === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-[#1d4ed8] text-white shadow-sm"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#9bcfc3] hover:bg-blue-50 dark:hover:bg-[#172554] dark:bg-[#172554]/80"
                  }`}
                >
                  {label}

                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-[var(--surface-soft)] text-[var(--muted)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#1d4ed8]" />

              <p className="text-sm font-semibold text-[var(--text)]">
                Loading hospitals...
              </p>
            </div>
          ) : filteredHospitals.length === 0 ? (
            /* EMPTY */
            <div className="rounded-2xl border border-dashed border-[#cdded9] bg-[var(--surface)] px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] dark:bg-[#172554]/80 text-xl font-bold text-[#1d4ed8] dark:text-[#38bdf8]">
                01
              </div>

              <h3 className="text-lg font-bold text-[var(--heading)]">
                No hospitals found.
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                There are no hospitals matching the selected
                status.
              </p>
            </div>
          ) : (
            /* TABLE */
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_26px_rgba(16,35,51,0.06)]">
              {/* DESKTOP HEADER */}
              <div className="hidden grid-cols-[1.4fr_1fr_1.8fr_0.8fr_1.2fr] gap-4 border-b border-[var(--border)] bg-[var(--background)] px-5 py-4 text-[10px] font-bold tracking-[0.12em] text-[var(--muted)] lg:grid">
                <span>HOSPITAL</span>
                <span>LOCATION</span>
                <span>ADDRESS</span>
                <span>STATUS</span>
                <span>ACTIONS</span>
              </div>

              {filteredHospitals.map((hospital, index) => (
                <div
                  key={hospital.id}
                  className="border-b border-[var(--border)] p-5 last:border-b-0 hover:bg-[var(--surface-soft)]"
                >
                  {/* DESKTOP */}
                  <div className="hidden grid-cols-[1.4fr_1fr_1.8fr_0.8fr_1.2fr] items-center gap-4 lg:grid">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-[var(--muted)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--heading)]">
                            {hospital.name}
                          </p>

                          {hospital.phone && (
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {hospital.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-[var(--text)]">
                      {hospital.location || "—"}
                    </div>

                    <div className="text-sm leading-5 text-[var(--text)]">
                      {hospital.address || "—"}
                    </div>

                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          hospital.active
                            ? "bg-[#eff6ff] dark:bg-[#172554]/80 text-[#1d4ed8] dark:text-[#38bdf8]"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {hospital.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(hospital)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--text)] transition hover:border-[#9bcfc3] hover:bg-blue-50 dark:hover:bg-[#172554] dark:bg-[#172554]/80 hover:text-[#1d4ed8] dark:text-[#38bdf8]"
                      >
                        Edit
                      </button>

                      {hospital.active ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleDeactivate(hospital.id)
                          }
                          className="rounded-lg border border-red-200 bg-[var(--surface)] px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleRestore(hospital.id)
                          }
                          className="rounded-lg border border-emerald-200 bg-[var(--surface)] px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </div>

                  {/* MOBILE / TABLET CARD */}
                  <div className="lg:hidden">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-1 text-xs font-bold text-[var(--muted)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[var(--heading)]">
                            {hospital.name}
                          </h3>

                          {hospital.phone && (
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {hospital.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                          hospital.active
                            ? "bg-[#eff6ff] dark:bg-[#172554]/80 text-[#1d4ed8] dark:text-[#38bdf8]"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {hospital.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-bold tracking-wide text-[var(--muted)]">
                          LOCATION
                        </p>
                        <p className="mt-1 text-sm text-[var(--text)]">
                          {hospital.location || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold tracking-wide text-[var(--muted)]">
                          ADDRESS
                        </p>
                        <p className="mt-1 text-sm leading-5 text-[var(--text)]">
                          {hospital.address || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(hospital)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:bg-blue-50 dark:hover:bg-[#172554] dark:bg-[#172554]/80 hover:text-[#1d4ed8] dark:text-[#38bdf8]"
                      >
                        Edit
                      </button>

                      {hospital.active ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleDeactivate(hospital.id)
                          }
                          className="rounded-lg border border-red-200 bg-[var(--surface)] px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleRestore(hospital.id)
                          }
                          className="rounded-lg border border-emerald-200 bg-[var(--surface)] px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}
        <div className="mt-6 flex items-center gap-2 text-xs text-[var(--muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" />
          Hospital information is managed securely by MediCare
          administration.
        </div>
      </div>
    </main>
  );
}

export default HospitalManagement;