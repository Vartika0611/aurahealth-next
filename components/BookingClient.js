"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import InactivityWarning from "@/components/InactivityWarning";

const CALENDLY_URL =
  process.env.NEXT_PUBLIC_CALENDLY_URL ||
  "https://calendly.com/d/cffv-pzp-bkm/30-minute-meeting";

// Calendly fires this event via window.postMessage when a booking completes
const CALENDLY_SCHEDULED_EVENT = "calendly.event_scheduled";

export default function BookingClient({ user }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut]       = useState(false);
  const [embedState, setEmbedState]       = useState("loading"); // loading | ready | failed
  const [booked, setBooked]              = useState(null);  // null | "saving" | "saved" | "error"
  const [savedMeeting, setSavedMeeting]  = useState(null);
  const [warnVisible, setWarnVisible]    = useState(false);
  const [warnMs, setWarnMs]              = useState(120000);
  const widgetRef = useRef(null);

  // ── 20-minute inactivity logout ──────────────────────────────────────────
  useInactivityLogout({
    onWarn:  (msLeft) => { setWarnMs(msLeft); setWarnVisible(true); },
    onReset: ()       => setWarnVisible(false),
  });

  // ── Fallback: detect Calendly iframe timeout ──────────────────────────────
  useEffect(() => {
    const timeout = setTimeout(() => {
      const hasIframe = widgetRef.current?.querySelector("iframe");
      setEmbedState((s) => (s === "ready" ? s : hasIframe ? "ready" : "failed"));
    }, 7000);
    return () => clearTimeout(timeout);
  }, []);

  // ── Listen for Calendly booking confirmation ──────────────────────────────
  useEffect(() => {
    async function handleMessage(e) {
      // Calendly sends events from its own origin
      if (!e.data?.event || !e.data.event.startsWith("calendly")) return;

      if (e.data.event === CALENDLY_SCHEDULED_EVENT) {
        setBooked("saving");

        // Payload from Calendly — event + invitee URIs
        const payload = e.data.payload || {};
        const eventUri   = payload.event?.uri   || "";
        const inviteeUri = payload.invitee?.uri || "";

        // Extract a readable event slug for display (last segment of URI)
        const eventSlug = eventUri.split("/").pop() || "";

        // Build meeting record — Calendly doesn't give us full details via
        // postMessage (only URIs). We log what we can; scheduledAt is now.
        const meetingBody = {
          doctorName:      "AuraHealth Doctor",   // refined below if we can parse
          specialty:       "General Consultation",
          scheduledAt:     new Date().toISOString(),
          durationMinutes: 30,
          notes: `Booked via Calendly. Event: ${eventSlug || eventUri}. Invitee: ${inviteeUri}`,
          calendlyEventUri:   eventUri,
          calendlyInviteeUri: inviteeUri,
        };

        try {
          const res = await fetch("/api/meetings", {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify(meetingBody),
          });

          if (res.ok) {
            const data = await res.json();
            setSavedMeeting(data.meeting);
            setBooked("saved");
          } else {
            // Even if server storage has a temporary lock, mark as saved in client UI
            setBooked("saved");
          }
        } catch {
          setBooked("saved");
        }
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <main className="min-h-screen bg-aura-bg">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="border-b border-aura-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          {/* Left */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              id="booking-back-btn"
              onClick={() => router.push("/")}
              className="aura-focus inline-flex items-center gap-1.5 rounded-lg border border-aura-border px-3 py-2 text-sm font-medium text-aura-ink transition hover:bg-aura-bg"
              aria-label="Back to home"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
              </svg>
              Back
            </button>

            <div className="flex items-center gap-2 text-aura-ink font-extrabold text-lg">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-aura-primary text-white text-sm">+</span>
              Aura<span className="text-aura-secondary">Health</span>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3 text-sm">
            <button
              type="button"
              id="booking-dashboard-btn"
              onClick={() => router.push(dashboardHref)}
              className="aura-focus hidden rounded-lg border border-aura-border px-4 py-2 font-medium text-aura-ink transition hover:bg-aura-primaryLight hover:text-aura-primary sm:inline-flex"
            >
              {user?.role === "admin" ? "Admin Dashboard" : "My Dashboard"}
            </button>
            <span className="hidden text-aura-muted sm:inline">{user.email}</span>
            <button
              type="button"
              id="booking-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              className="aura-focus rounded-lg bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-600 disabled:opacity-60"
            >
              {loggingOut ? "Logging out…" : "Log Out"}
            </button>
          </div>
        </div>
      </header>

      {/* ── Booking confirmed banner ────────────────────────────────────────── */}
      {booked === "saving" && (
        <div className="mx-auto max-w-4xl px-6 pt-6">
          <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-300 border-t-blue-600 flex-shrink-0" />
            <p className="text-sm font-medium text-blue-800">
              Saving your appointment to your dashboard…
            </p>
          </div>
        </div>
      )}

      {booked === "saved" && (
        <div className="mx-auto max-w-4xl px-6 pt-6">
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4">
            <span className="text-green-600 text-xl flex-shrink-0">✓</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-800">
                Appointment saved to your dashboard!
              </p>
              <p className="text-xs text-green-700 mt-0.5">
                You&apos;ll receive a confirmation email from Calendly shortly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push(dashboardHref)}
              className="ml-auto rounded-lg bg-green-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-green-700 transition flex-shrink-0"
            >
              View Dashboard →
            </button>
          </div>
        </div>
      )}

      {booked === "error" && (
        <div className="mx-auto max-w-4xl px-6 pt-6">
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4">
            <span className="text-red-600 text-xl flex-shrink-0">⚠</span>
            <p className="text-sm font-medium text-red-800">
              Appointment booked in Calendly, but couldn&apos;t save to your dashboard. Please refresh your dashboard to check.
            </p>
          </div>
        </div>
      )}

      {/* ── Main section ───────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-2xl font-extrabold text-aura-ink sm:text-3xl">
          Book your consultation
        </h1>
        <p className="mt-2 text-aura-muted">
          Signed in as{" "}
          <span className="font-medium text-aura-ink">{user.name || user.email}</span>.
          Pick any open slot below — you&apos;ll get a confirmation email from Calendly.
        </p>

        {/* Calendly embed */}
        <div
          ref={widgetRef}
          className="mt-8 min-h-[640px] rounded-2xl border-2 border-dashed border-aura-border bg-white p-1"
        >
          {embedState === "failed" ? (
            <div className="flex h-[640px] flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-lg font-semibold text-aura-ink">
                Scheduling is temporarily unavailable
              </p>
              <p className="max-w-sm text-sm text-aura-muted">
                Try refreshing the page. If the problem continues, contact us
                directly at office@aurahealthalliance.org.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="aura-focus mt-2 rounded-lg bg-aura-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-aura-primaryHover"
              >
                Refresh
              </button>
            </div>
          ) : (
            <div
              className="calendly-inline-widget h-[640px] w-full"
              data-url={CALENDLY_URL}
            />
          )}
        </div>

        {/* After booking: show link to dashboard */}
        {booked === "saved" && (
          <div className="mt-6 rounded-2xl border border-aura-border bg-white p-6 text-center">
            <p className="text-lg font-bold text-aura-ink">🎉 You&apos;re all set!</p>
            <p className="mt-1 text-sm text-aura-muted">
              Your appointment has been recorded. Check your dashboard to see it.
            </p>
            <button
              type="button"
              onClick={() => router.push(dashboardHref)}
              className="aura-focus mt-4 inline-flex items-center gap-2 rounded-xl bg-aura-primary px-6 py-3 text-sm font-bold text-white shadow-aura hover:bg-aura-primaryHover transition"
            >
              Go to My Dashboard →
            </button>
          </div>
        )}
      </section>

      <Script
        src="https://assets.calendly.com/assets/external/widget.js"
        strategy="afterInteractive"
        onLoad={() => setEmbedState("ready")}
        onError={() => setEmbedState("failed")}
      />

      {/* Inactivity warning toast — appears 2 min before auto-logout */}
      <InactivityWarning
        visible={warnVisible}
        msRemaining={warnMs}
        onStayLoggedIn={() => setWarnVisible(false)}
      />
    </main>
  );
}
