import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Receipt,
  Edit3,
  Trash2,
  RotateCcw,
  X,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../context/useToast";

function Bills() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === "ADMIN";

  const [bills, setBills] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [receiptBill, setReceiptBill] = useState(null);

  const [formData, setFormData] = useState({
    amount: "",
    appointmentId: "",
  });

  const fetchBills = async () => {
    try {
      setLoading(true);
      setError("");
      const endpoint = isAdmin ? "/api/bills/all" : "/api/bills/my";
      const res = await api.get(endpoint);
      setBills(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const endpoint = isAdmin ? "/api/bills/all" : "/api/bills/my";
    api
      .get(endpoint)
      .then((res) => {
        if (!cancelled) {
          setBills(Array.isArray(res.data) ? res.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load bills");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    if (isAdmin) {
      api
        .get("/api/appointments")
        .then((res) => {
          if (!cancelled) setAppointments(Array.isArray(res.data) ? res.data : []);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user?.username]);

  const stats = useMemo(() => {
    const pending = bills.filter((b) => b.paymentStatus === "PENDING");
    const paid = bills.filter((b) => b.paymentStatus === "PAID");
    return {
      totalCount: bills.length,
      pendingCount: pending.length,
      pendingAmount: pending.reduce((s, b) => s + Number(b.amount || 0), 0),
      paidAmount: paid.reduce((s, b) => s + Number(b.amount || 0), 0),
    };
  }, [bills]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        amount: Number(formData.amount),
        appointmentId: Number(formData.appointmentId),
      };
      if (editingId) {
        await api.put(`/api/bills/${editingId}`, payload);
        toast.success("Bill updated successfully!");
      } else {
        await api.post("/api/bills", payload);
        toast.success("Invoice created successfully!");
      }
      setFormData({ amount: "", appointmentId: "" });
      setEditingId(null);
      setShowForm(false);
      await fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to save bill");
    }
  };

  const handlePatientPay = async (id) => {
    try {
      await api.patch(`/api/bills/${id}/pay`);
      toast.success("Payment successful! Invoice marked as PAID.");
      await fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to process payment");
    }
  };

  const handleAdminStatus = async (id, status) => {
    try {
      await api.patch(`/api/bills/${id}/status`, { status });
      toast.success(`Invoice marked as ${status}`);
      await fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update status");
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await api.delete(`/api/bills/${id}`);
      toast.info("Invoice archived.");
      await fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to archive bill");
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.patch(`/api/bills/${id}/restore`);
      toast.success("Invoice restored.");
      await fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to restore bill");
    }
  };

  const filteredBills = bills.filter((b) => {
    if (statusFilter === "ALL") return true;
    return b.paymentStatus === statusFilter;
  });

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-6 text-[var(--text)] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1360px] space-y-6">
        {/* HEADER */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-[#22d3ee]">
              BILLING & INVOICES
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--heading)]">
              {isAdmin ? "Hospital Billing" : "My Bills & Receipts"}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {isAdmin
                ? "Generate, track, and reconcile patient invoices."
                : "Review itemized consultation bills, pay pending balances, and download receipts."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchBills}
              disabled={loading}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--heading)] transition hover:border-blue-600 dark:hover:border-cyan-400"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ amount: "", appointmentId: "" });
                  setShowForm((v) => !v);
                }}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-5 text-xs font-bold text-white shadow-sm transition hover:from-blue-800 hover:to-cyan-700"
              >
                <Plus className="h-4 w-4" />
                {showForm ? "Close" : "Create Bill"}
              </button>
            )}
          </div>
        </section>

        {/* STATS */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Total Invoices
            </p>
            <p className="m-0 mt-1 text-2xl font-extrabold text-[var(--heading)]">
              {stats.totalCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-amber-600">
              Pending Due ({stats.pendingCount})
            </p>
            <p className="m-0 mt-1 text-2xl font-extrabold text-[var(--heading)]">
              ₹{stats.pendingAmount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-[#22d3ee]">
              Total Paid
            </p>
            <p className="m-0 mt-1 text-2xl font-extrabold text-[var(--heading)]">
              ₹{stats.paidAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </section>

        {/* ADMIN CREATE/EDIT FORM */}
        {showForm && isAdmin && (
          <form
            onSubmit={handleSubmit}
            className="grid gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 md:grid-cols-3 md:items-end"
          >
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                Appointment
              </label>
              <select
                value={formData.appointmentId}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, appointmentId: e.target.value }))
                }
                required
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
              >
                <option value="">Select appointment</option>
                {appointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    #{a.id} · {a.patientName} — {a.doctorName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--heading)]">
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                value={formData.amount}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, amount: e.target.value }))
                }
                required
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--heading)]"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-xl bg-[#1d4ed8] px-6 text-xs font-bold text-white"
            >
              {editingId ? "Update Bill" : "Generate Invoice"}
            </button>
          </form>
        )}

        {/* FILTER BAR */}
        <div className="flex flex-wrap gap-2">
          {["ALL", "PENDING", "PAID", "CANCELLED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                statusFilter === st
                  ? "bg-[#1d4ed8] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* BILL LIST */}
        <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          {loading ? (
            <div className="p-10 text-center text-sm text-[var(--muted)]">
              Loading invoices...
            </div>
          ) : filteredBills.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="mx-auto h-10 w-10 text-[var(--muted)]" />
              <p className="mt-3 text-sm font-bold text-[var(--heading)]">
                No invoices found
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {filteredBills.map((bill) => (
                <div
                  key={bill.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[var(--surface-soft)] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-[var(--heading)]">
                        Invoice #{bill.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          bill.paymentStatus === "PAID"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : bill.paymentStatus === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {bill.paymentStatus === "PAID" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {bill.paymentStatus}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-xs text-[var(--muted)]">
                      {bill.doctorName} · Patient: {bill.patientName} · Date: {bill.billDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-lg font-extrabold text-[var(--heading)]">
                      ₹{Number(bill.amount || 0).toLocaleString("en-IN")}
                    </span>

                    <button
                      type="button"
                      onClick={() => setReceiptBill(bill)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--heading)] hover:border-[#1d4ed8]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Receipt
                    </button>

                    {!isAdmin && bill.paymentStatus === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handlePatientPay(bill.id)}
                        className="rounded-xl bg-[#1d4ed8] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#0b132b]"
                      >
                        Pay Now
                      </button>
                    )}

                    {isAdmin && (
                      <>
                        {bill.paymentStatus === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => handleAdminStatus(bill.id, "PAID")}
                            className="rounded-xl bg-[#1d4ed8] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(bill.id);
                            setFormData({
                              amount: bill.amount,
                              appointmentId: bill.appointmentId,
                            });
                            setShowForm(true);
                          }}
                          className="rounded-xl border border-[var(--border)] p-1.5 text-[var(--heading)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {bill.active ? (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(bill.id)}
                            className="rounded-xl border border-[var(--border)] p-1.5 text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRestore(bill.id)}
                            className="rounded-xl border border-[var(--border)] p-1.5 text-[#1d4ed8]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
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

      {/* RECEIPT MODAL */}
      {receiptBill && (
        <div className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div>
                <p className="m-0 text-[10px] font-bold uppercase tracking-widest text-[#1d4ed8]">
                  MEDICARE OFFICIAL RECEIPT
                </p>
                <h3 className="m-0 mt-0.5 text-lg font-extrabold text-[var(--heading)]">
                  Invoice #{receiptBill.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBill(null)}
                className="rounded-xl p-1.5 text-[var(--muted)] hover:bg-[var(--surface-soft)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Patient</span>
                <strong className="text-[var(--heading)]">{receiptBill.patientName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Doctor</span>
                <strong className="text-[var(--heading)]">{receiptBill.doctorName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Bill Date</span>
                <strong className="text-[var(--heading)]">{receiptBill.billDate}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Status</span>
                <strong className="text-[#1d4ed8]">{receiptBill.paymentStatus}</strong>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-3 text-base">
                <span className="font-bold text-[var(--heading)]">Total Amount</span>
                <strong className="text-[#1d4ed8]">
                  ₹{Number(receiptBill.amount || 0).toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold text-white"
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Bills;
