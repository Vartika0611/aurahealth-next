"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import InactivityWarning from "@/components/InactivityWarning";

function formatDate(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({ label, value, subtitle, icon, colorClass }) {
  return (
    <div className="rounded-2xl border border-aura-border bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-aura-muted">{label}</p>
          <p className={`mt-2 text-4xl font-extrabold ${colorClass || "text-aura-ink"}`}>{value}</p>
          {subtitle && <p className="mt-1 text-xs text-aura-muted">{subtitle}</p>}
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        role === "admin"
          ? "bg-purple-50 text-purple-700 border border-purple-200"
          : "bg-slate-50 text-slate-600 border border-slate-200"
      }`}
    >
      {role}
    </span>
  );
}

function AvailBadge({ available }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        available
          ? "bg-green-50 text-green-700 border border-green-200"
          : "bg-red-50 text-red-700 border border-red-200"
      }`}
    >
      {available ? "Available" : "Unavailable"}
    </span>
  );
}

const TABS = ["Overview", "Users", "Doctors", "Meetings"];

export default function AdminDashboard({ user }) {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");
  const [warnVisible, setWarnVisible] = useState(false);
  const [warnMs, setWarnMs]           = useState(120000);

  // ── 20-minute inactivity logout ─────────────────────────────────────────
  useInactivityLogout({
    onWarn:  (msLeft) => { setWarnMs(msLeft); setWarnVisible(true); },
    onReset: ()       => setWarnVisible(false),
  });

  // Add doctor modal state
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({ name: "", specialty: "", email: "", available: true });
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [addError, setAddError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/stats");
        if (!res.ok) {
          router.push("/dashboard");
          return;
        }
        const json = await res.json();
        setData(json);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleAddDoctor(e) {
    e.preventDefault();
    setAddingDoctor(true);
    setAddError("");
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doctorForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setAddError(json.error || "Failed to add doctor.");
        return;
      }
      // Refresh data
      const statsRes = await fetch("/api/admin/stats");
      const stats = await statsRes.json();
      setData(stats);
      setShowAddDoctor(false);
      setDoctorForm({ name: "", specialty: "", email: "", available: true });
    } catch {
      setAddError("Network error.");
    } finally {
      setAddingDoctor(false);
    }
  }

  async function handleToggleAvailability(doctor) {
    try {
      await fetch("/api/admin/doctors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: doctor.id, available: !doctor.available }),
      });
      const statsRes = await fetch("/api/admin/stats");
      const stats = await statsRes.json();
      setData(stats);
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-aura-bg">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-aura-primaryLight border-t-aura-primary" />
      </div>
    );
  }

  const { stats, users = [], doctors = [], meetings = [] } = data || {};

  return (
    <div className="min-h-screen bg-aura-bg">
      {/* Header */}
      <header className="border-b border-aura-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              id="admin-back-btn"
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
              <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700">Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-aura-muted sm:inline">{user.email}</span>
            <button
              type="button"
              id="admin-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              className="aura-focus rounded-lg bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-600 disabled:opacity-60"
            >
              {loggingOut ? "Logging out…" : "Log Out"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-aura-ink sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-aura-muted">Platform overview and management</p>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex gap-1 rounded-xl border border-aura-border bg-white p-1 w-fit shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              id={`admin-tab-${tab.toLowerCase()}`}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                activeTab === tab
                  ? "bg-aura-primary text-white shadow-sm"
                  : "text-aura-muted hover:text-aura-ink"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ─────────────────────────────────────────────────── */}
        {activeTab === "Overview" && stats && (
          <div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total Users" value={stats.totalUsers} icon="👥" colorClass="text-aura-primary" subtitle="Registered accounts" />
              <StatCard label="Total Doctors" value={stats.totalDoctors} icon="🩺" colorClass="text-aura-secondary" subtitle={`${stats.availableDoctors} available`} />
              <StatCard label="Total Meetings" value={stats.totalMeetings} icon="📅" colorClass="text-blue-600" subtitle={`${stats.upcomingMeetings} upcoming`} />
              <StatCard label="Site Pages" value={stats.totalPages} icon="📄" colorClass="text-slate-700" subtitle={stats.pages?.join(", ")} />
            </div>

            {/* Quick stats row */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-aura-border bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-aura-ink mb-4">Meetings Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { label: "Completed", value: stats.completedMeetings, color: "bg-green-500" },
                    { label: "Upcoming", value: stats.upcomingMeetings, color: "bg-blue-500" },
                    { label: "Total", value: stats.totalMeetings, color: "bg-aura-primary" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${color}`} />
                      <span className="flex-1 text-sm text-aura-muted">{label}</span>
                      <span className="text-sm font-semibold text-aura-ink">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-aura-border bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-aura-ink mb-4">Doctor Availability</h3>
                <div className="space-y-3">
                  {[
                    { label: "Available", value: stats.availableDoctors, color: "bg-green-500" },
                    { label: "Unavailable", value: stats.totalDoctors - stats.availableDoctors, color: "bg-red-400" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${color}`} />
                      <span className="flex-1 text-sm text-aura-muted">{label}</span>
                      <span className="text-sm font-semibold text-aura-ink">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent meetings preview */}
            <div className="mt-6">
              <h3 className="mb-4 font-semibold text-aura-ink">Recent Meetings</h3>
              <div className="overflow-hidden rounded-2xl border border-aura-border bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead className="border-b border-aura-border bg-aura-bg">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Patient</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Doctor</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-aura-border">
                    {meetings.slice(0, 5).map((m) => (
                      <tr key={m.id} className="transition hover:bg-aura-bg">
                        <td className="px-6 py-3 font-medium text-aura-ink">{m.userName || m.userEmail}</td>
                        <td className="px-6 py-3 text-aura-muted">{m.doctorName}</td>
                        <td className="px-6 py-3 text-aura-muted">{formatDateTime(m.scheduledAt)}</td>
                        <td className="px-6 py-3 text-aura-muted">{m.durationMinutes} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Users Tab ────────────────────────────────────────────────────── */}
        {activeTab === "Users" && (
          <div>
            <h2 className="mb-4 text-xl font-bold text-aura-ink">Registered Users</h2>
            <div className="overflow-hidden rounded-2xl border border-aura-border bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-aura-border bg-aura-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-aura-border">
                  {users.map((u) => (
                    <tr key={u.id} className="transition hover:bg-aura-bg">
                      <td className="px-6 py-4 font-medium text-aura-ink">{u.name || "—"}</td>
                      <td className="px-6 py-4 text-aura-muted">{u.email}</td>
                      <td className="px-6 py-4"><RoleBadge role={u.role} /></td>
                      <td className="px-6 py-4 text-aura-muted">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Doctors Tab ──────────────────────────────────────────────────── */}
        {activeTab === "Doctors" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-aura-ink">Doctors</h2>
              <button
                type="button"
                id="add-doctor-btn"
                onClick={() => setShowAddDoctor(true)}
                className="aura-focus inline-flex items-center gap-2 rounded-xl bg-aura-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-aura-primaryHover"
              >
                + Add Doctor
              </button>
            </div>

            {/* Add Doctor Modal */}
            {showAddDoctor && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-aura">
                  <h3 className="mb-6 text-lg font-bold text-aura-ink">Add New Doctor</h3>
                  <form onSubmit={handleAddDoctor} className="flex flex-col gap-4">
                    <div>
                      <label htmlFor="doc-name" className="mb-1 block text-sm font-medium text-aura-ink">Full Name *</label>
                      <input id="doc-name" type="text" required value={doctorForm.name}
                        onChange={(e) => setDoctorForm((f) => ({ ...f, name: e.target.value }))}
                        className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none"
                        placeholder="Dr. Jane Smith" />
                    </div>
                    <div>
                      <label htmlFor="doc-specialty" className="mb-1 block text-sm font-medium text-aura-ink">Specialty *</label>
                      <input id="doc-specialty" type="text" required value={doctorForm.specialty}
                        onChange={(e) => setDoctorForm((f) => ({ ...f, specialty: e.target.value }))}
                        className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none"
                        placeholder="Cardiology" />
                    </div>
                    <div>
                      <label htmlFor="doc-email" className="mb-1 block text-sm font-medium text-aura-ink">Email</label>
                      <input id="doc-email" type="email" value={doctorForm.email}
                        onChange={(e) => setDoctorForm((f) => ({ ...f, email: e.target.value }))}
                        className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none"
                        placeholder="doctor@aurahealth.com" />
                    </div>
                    <div className="flex items-center gap-2">
                      <input id="doc-available" type="checkbox" checked={doctorForm.available}
                        onChange={(e) => setDoctorForm((f) => ({ ...f, available: e.target.checked }))}
                        className="h-4 w-4 rounded border-aura-border" />
                      <label htmlFor="doc-available" className="text-sm font-medium text-aura-ink">Available for appointments</label>
                    </div>
                    <p role="alert" className="min-h-[1.25rem] text-sm text-red-600">{addError}</p>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => { setShowAddDoctor(false); setAddError(""); }}
                        className="flex-1 rounded-lg border border-aura-border px-4 py-2.5 text-sm font-semibold text-aura-ink hover:bg-aura-bg">
                        Cancel
                      </button>
                      <button type="submit" disabled={addingDoctor}
                        className="aura-focus flex-1 rounded-lg bg-aura-primary py-2.5 text-sm font-semibold text-white hover:bg-aura-primaryHover disabled:opacity-70">
                        {addingDoctor ? "Adding…" : "Add Doctor"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-aura-border bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-aura-border bg-aura-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Specialty</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Joined</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-aura-border">
                  {doctors.map((d) => (
                    <tr key={d.id} className="transition hover:bg-aura-bg">
                      <td className="px-6 py-4 font-medium text-aura-ink">{d.name}</td>
                      <td className="px-6 py-4 text-aura-muted">{d.specialty}</td>
                      <td className="px-6 py-4 text-aura-muted">{d.email || "—"}</td>
                      <td className="px-6 py-4 text-aura-muted">{formatDate(d.joinedAt)}</td>
                      <td className="px-6 py-4"><AvailBadge available={d.available} /></td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(d)}
                          className="text-xs font-medium text-aura-primary hover:underline"
                        >
                          {d.available ? "Mark unavailable" : "Mark available"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Meetings Tab ─────────────────────────────────────────────────── */}
        {activeTab === "Meetings" && (
          <div>
            <h2 className="mb-4 text-xl font-bold text-aura-ink">All Meetings</h2>
            <div className="overflow-hidden rounded-2xl border border-aura-border bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-aura-border bg-aura-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-aura-muted">Patient</th>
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
                      <td className="px-6 py-4">
                        <div className="font-medium text-aura-ink">{m.userName || "—"}</div>
                        <div className="text-xs text-aura-muted">{m.userEmail}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-aura-ink">{m.doctorName}</td>
                      <td className="px-6 py-4 text-aura-muted">{m.specialty || "—"}</td>
                      <td className="px-6 py-4 text-aura-muted">{formatDateTime(m.scheduledAt)}</td>
                      <td className="px-6 py-4 text-aura-muted">{m.durationMinutes} min</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          m.status === "completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : m.status === "upcoming"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-gray-50 text-gray-600 border-gray-200"
                        }`}>
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <InactivityWarning
        visible={warnVisible}
        msRemaining={warnMs}
        onStayLoggedIn={() => setWarnVisible(false)}
      />
    </div>
  );
}
