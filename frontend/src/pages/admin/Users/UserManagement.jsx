import { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // =========================================================
  // FETCH USERS
  // =========================================================

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/users");
      setUsers(response.data);
    } catch (err) {
      console.error("Fetch Users Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/users")
      .then((response) => {
        if (!cancelled) {
          setUsers(response.data);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Fetch Users Error:", err);
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load users");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // =========================================================
  // DISABLE USER
  // =========================================================

  const handleDisable = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to disable this user?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.patch(`/api/users/${id}/disable`);

      setMessage("User disabled successfully.");

      await fetchUsers();
    } catch (err) {
      console.error("Disable User Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to disable user"
      );
    }
  };

  // =========================================================
  // ENABLE USER
  // =========================================================

  const handleEnable = async (id) => {
    try {
      setError("");
      setMessage("");

      await api.patch(`/api/users/${id}/enable`);

      setMessage("User enabled successfully.");

      await fetchUsers();
    } catch (err) {
      console.error("Enable User Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to enable user"
      );
    }
  };

  // =========================================================
  // SEARCH + FILTER
  // =========================================================

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.username?.toLowerCase().includes(query) ||
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.role?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.enabled) ||
        (statusFilter === "DISABLED" && !user.enabled);

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  // =========================================================
  // CLEAR MESSAGES
  // =========================================================

  const clearMessages = () => {
    setError("");
    setMessage("");
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <span className="text-[10px] font-bold tracking-[0.18em] text-[#1d4ed8] dark:text-[#38bdf8]">
              ADMINISTRATION
            </span>

            <h1 className="mt-2 text-4xl font-bold tracking-[-1.2px] text-[var(--heading)] sm:text-5xl">
              User Management
            </h1>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Manage registered users and control account access.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              clearMessages();
              fetchUsers();
            }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-none bg-[var(--surface)] px-7 text-sm font-semibold text-[#1d4ed8] dark:text-[#38bdf8] border border-[var(--border)] shadow-[0_4px_14px_rgba(16,35,51,0.05)] transition-all hover:border-[#1d4ed8] hover:bg-[var(--surface-soft)]"
          >
            <span className="text-base">↻</span>
            Refresh
          </button>
        </section>

        {/* =================================================
            SUCCESS MESSAGE
        ================================================= */}

        {message && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#dbeafe] font-bold">
              ✓
            </span>

            <span className="font-medium">
              {message}
            </span>
          </div>
        )}

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/35 px-5 py-4 text-sm text-[#a33838]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fbe0e0] font-bold">
              !
            </span>

            <span className="font-medium">
              {error}
            </span>
          </div>
        )}

        {/* =================================================
            STATS
        ================================================= */}

        <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_5px_18px_rgba(16,35,51,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eff6ff] dark:bg-[#172554]/80 text-sm font-bold text-[#1d4ed8] dark:text-[#38bdf8]">
                U
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  Total Users
                </p>

                <p className="mt-1 text-2xl font-bold text-[var(--heading)]">
                  {users.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_5px_18px_rgba(16,35,51,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eff6ff] dark:bg-[#172554]/80 text-sm font-bold text-[#1d4ed8] dark:text-[#22d3ee]">
                ✓
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  Active
                </p>

                <p className="mt-1 text-2xl font-bold text-[var(--heading)]">
                  {users.filter((user) => user.enabled).length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_5px_18px_rgba(16,35,51,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
                !
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  Disabled
                </p>

                <p className="mt-1 text-2xl font-bold text-[var(--heading)]">
                  {users.filter((user) => !user.enabled).length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_5px_18px_rgba(16,35,51,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#edf1fb] text-sm font-bold text-[#536ba8]">
                A
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  Admin Accounts
                </p>

                <p className="mt-1 text-2xl font-bold text-[var(--heading)]">
                  {
                    users.filter(
                      (user) => user.role === "ADMIN"
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>

        </section>

        {/* =================================================
            FILTER / SEARCH
        ================================================= */}

        <section className="mb-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_5px_18px_rgba(16,35,51,0.05)] sm:p-6">

          <div className="mb-5">
            <span className="text-[10px] font-bold tracking-[0.16em] text-[#1d4ed8] dark:text-[#38bdf8]">
              USER DIRECTORY
            </span>

            <h2 className="mt-1 text-xl font-bold text-[var(--heading)]">
              Search & Filter
            </h2>
          </div>

          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

            {/* SEARCH */}

            <div className="relative w-full xl:max-w-[600px]">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                ⌕
              </span>

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setMessage("");
                  setError("");
                }}
                placeholder="Search by username, name, email or role..."
                className="h-12 w-full rounded-lg border border-[#dce7e4] bg-[var(--surface)] pl-11 pr-4 text-sm text-[var(--heading)] outline-none transition-all placeholder:text-[var(--muted)] focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10"
              />
            </div>

            {/* STATUS FILTER */}

            <div className="flex flex-wrap gap-2">
              {[
                ["ALL", "All"],
                ["ACTIVE", "Active"],
                ["DISABLED", "Disabled"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(value);
                    setMessage("");
                    setError("");
                  }}
                  className={
                    statusFilter === value
                      ? "h-11 rounded-lg bg-[#1d4ed8] px-6 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(0,107,85,0.18)]"
                      : "h-11 rounded-lg border border-[#dce7e4] bg-[var(--surface)] px-6 text-sm font-medium text-[#536474] transition-all hover:border-[#1d4ed8] hover:text-[#1d4ed8] dark:text-[#38bdf8]"
                  }
                >
                  {label}
                </button>
              ))}
            </div>

          </div>
        </section>

        {/* =================================================
            SUMMARY
        ================================================= */}

        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs text-[var(--muted)]">
            Showing{" "}
            <strong className="font-bold text-[var(--heading)]">
              {filteredUsers.length}
            </strong>{" "}
            user{filteredUsers.length !== 1 ? "s" : ""}
          </p>

          <span className="rounded-full bg-[#eff6ff] dark:bg-[#172554]/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#1d4ed8] dark:text-[#38bdf8]">
            {statusFilter === "ALL"
              ? "All Users"
              : statusFilter === "ACTIVE"
              ? "Active Users"
              : "Disabled Users"}
          </span>
        </div>

        {/* =================================================
            USER TABLE
        ================================================= */}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_25px_rgba(16,35,51,0.06)]">

          {loading ? (

            <div className="flex min-h-[280px] items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#dceae7] border-t-[#1d4ed8]" />

                <p className="text-sm text-[var(--muted)]">
                  Loading users...
                </p>
              </div>
            </div>

          ) : filteredUsers.length === 0 ? (

            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eef7f5] text-xl text-[#1d4ed8] dark:text-[#38bdf8]">
                ⌕
              </div>

              <h3 className="mt-4 text-lg font-bold text-[var(--heading)]">
                No users found
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Try changing your search or status filter.
              </p>
            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="min-w-[1000px] w-full border-collapse">

                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      ID
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      User
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      Role
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      Email
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      Phone
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      Status
                    </th>

                    <th className="px-6 py-5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#647584]">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {filteredUsers.map((user) => (

                    <tr
                      key={user.id}
                      className="border-b border-[var(--border)] transition-colors last:border-b-0 hover:bg-[#f8fbfa]"
                    >

                      {/* ID */}

                      <td className="whitespace-nowrap px-6 py-5 text-sm font-semibold text-[var(--muted)]">
                        #{user.id}
                      </td>

                      {/* USER */}

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] dark:bg-[#172554]/80 text-sm font-bold text-[#1d4ed8] dark:text-[#38bdf8]">
                            {(user.name || user.username || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-[var(--heading)]">
                              {user.name || "Unnamed user"}
                            </div>

                            <div className="mt-1 truncate text-xs text-[var(--muted)]">
                              @{user.username}
                            </div>
                          </div>

                        </div>
                      </td>

                      {/* ROLE */}

                      <td className="px-6 py-5">
                        <span
                          className={
                            user.role === "ADMIN"
                              ? "inline-flex rounded-full bg-[#edf1fb] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#536ba8]"
                              : "inline-flex rounded-full bg-[#eff6ff] dark:bg-[#172554]/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#1d4ed8] dark:text-[#38bdf8]"
                          }
                        >
                          {user.role}
                        </span>
                      </td>

                      {/* EMAIL */}

                      <td className="max-w-[220px] px-6 py-5 text-sm text-[#536474]">
                        <span className="block truncate">
                          {user.email || "—"}
                        </span>
                      </td>

                      {/* PHONE */}

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-[#536474]">
                        {user.phone || "—"}
                      </td>

                      {/* STATUS */}

                      <td className="px-6 py-5">
                        <span
                          className={
                            user.enabled
                              ? "inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : "inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300"
                          }
                        >
                          <span
                            className={
                              user.enabled
                                ? "h-1.5 w-1.5 rounded-full bg-emerald-500"
                                : "h-1.5 w-1.5 rounded-full bg-[#c04444]"
                            }
                          />

                          {user.enabled
                            ? "Active"
                            : "Disabled"}
                        </span>
                      </td>

                      {/* ACTION */}

                      <td className="px-6 py-5">

                        {user.enabled ? (

                          user.role === "ADMIN" ? (

                            <span
                              title="Admin account is protected"
                              className="inline-flex items-center gap-2 rounded-lg border border-[#dce7e4] bg-[#f6f9f8] px-4 py-2 text-xs font-semibold text-[var(--muted)]"
                            >
                              <span className="text-[#1d4ed8] dark:text-[#38bdf8]">
                                ✓
                              </span>
                              Protected
                            </span>

                          ) : (

                            <button
                              type="button"
                              onClick={() =>
                                handleDisable(user.id)
                              }
                              className="rounded-lg border border-red-200 bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-red-600 transition-all hover:bg-red-50 hover:border-red-400 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              Disable
                            </button>

                          )

                        ) : (

                          <button
                            type="button"
                            onClick={() =>
                              handleEnable(user.id)
                            }
                            className="rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(0,107,85,0.15)] transition-all hover:bg-[#0b132b]"
                          >
                            Enable
                          </button>

                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>
    </main>
  );
};

export default UserManagement;