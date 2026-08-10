"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import InactivityWarning from "@/components/InactivityWarning";

function formatDate(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const map = {
    upcoming: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        map[status] || "bg-gray-50 text-gray-600 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
}

export default function UserDashboard({ user }) {
  const router = useRouter();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [warnVisible, setWarnVisible] = useState(false);
  const [warnMs, setWarnMs]           = useState(120000);

  // ── 20-minute inactivity logout ─────────────────────────────────────────
  useInactivityLogout({
    onWarn:  (msLeft) => { setWarnMs(msLeft); setWarnVisible(true); },
    onReset: ()       => setWarnVisible(false),
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/meetings");
        const data = await res.json();
        setMeetings(data.meetings || []);
      } catch {
        setMeetings([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const upcoming = meetings.filter((m) => m.status === "upcoming");
  const past = meetings.filter((m) => m.status !== "upcoming");

  return (
    <div className="min-h-screen bg-aura-bg">
      {/* Header */}
      <header className="border-b border-aura-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              id="dashboard-back-btn"
              onClick={() => router.push("/")}
              className="aura-focus inline-flex items-center gap-1.5 rounded-lg border border-aura-border px-3 py-2 text-sm font-medium text-aura-ink transition hover:bg-aura-bg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
              </svg>
              Home
            </button>
            <div className="flex items-center gap-2 text-aura-ink font-extrabold text-lg">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-aura-primary text-white text-sm">+</span>
              Aura<span className="text-aura-secondary">Health</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-aura-muted sm:inline">{user.email}</span>
            <button
              type="button"
              id="user-dashboard-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              className="aura-focus rounded-lg bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-600 disabled:opacity-60"
            >
              {loggingOut ? "Logging out…" : "Log Out"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Page heading */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-aura-ink sm:text-3xl">My Dashboard</h1>
            <p className="mt-1 text-aura-muted">
              Welcome back, <span className="font-medium text-aura-ink">{user.name || user.email}</span>
            </p>
          </div>
          <button
            type="button"
            id="book-new-appointment-btn"
            onClick={() => router.push("/booking")}
            className="aura-focus mt-4 inline-flex items-center gap-2 rounded-xl bg-aura-primary px-6 py-3 text-sm font-semibold text-white shadow-aura transition hover:bg-aura-primaryHover sm:mt-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            Book Appointment
          </button>
        </div>

        {/* Summary cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Meetings", value: meetings.length, color: "text-aura-primary" },
            { label: "Upcoming", value: upcoming.length, color: "text-blue-600" },
            { label: "Completed", value: past.filter((m) => m.status === "completed").length, color: "text-green-600" },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl border border-aura-border bg-white p-6 shadow-sm">
              <p className="text-sm text-aura-muted">{label}</p>
              <p className={`mt-2 text-3xl font-extrabold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Meeting history */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-aura-ink">Appointment History</h2>
          <p className="mt-1 text-sm text-aura-muted">All consultations you have scheduled</p>

          {loading ? (
            <div className="mt-8 flex justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-aura-primaryLight border-t-aura-primary" />
            </div>
          ) : meetings.length === 0 ? (
            <div className="mt-8 rounded-2xl border-2 border-dashed border-aura-border bg-white py-16 text-center">
              <p className="text-lg font-semibold text-aura-ink">No appointments yet</p>
              <p className="mt-2 text-sm text-aura-muted">Book your first consultation to get started.</p>
              <button
                type="button"
                onClick={() => router.push("/booking")}
                className="aura-focus mt-6 inline-flex items-center gap-2 rounded-xl bg-aura-primary px-6 py-3 text-sm font-semibold text-white hover:bg-aura-primaryHover"
              >
                Book Now
              </button>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-2xl border border-aura-border bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-aura-border bg-aura-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Doctor</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Specialty</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-aura-border">
                  {meetings.map((m) => (
                    <tr key={m.id} className="transition hover:bg-aura-bg">
                      <td className="px-6 py-4 font-medium text-aura-ink">{m.doctorName}</td>
                      <td className="px-6 py-4 text-aura-muted">{m.specialty || "—"}</td>
                      <td className="px-6 py-4 text-aura-muted">{formatDate(m.scheduledAt)}</td>
                      <td className="px-6 py-4 text-aura-muted">{m.durationMinutes} min</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={m.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <InactivityWarning
        visible={warnVisible}
        msRemaining={warnMs}
        onStayLoggedIn={() => setWarnVisible(false)}
      />
    </div>
  );
}
