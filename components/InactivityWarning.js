"use client";

import { useEffect, useState } from "react";

/**
 * InactivityWarning
 * Shows a countdown toast when the user has been inactive for 18 minutes.
 * Props:
 *  - visible: boolean
 *  - msRemaining: ms until auto-logout fires
 *  - onStayLoggedIn: () => void — resets the inactivity timer
 */
export default function InactivityWarning({ visible, msRemaining, onStayLoggedIn }) {
  const [secondsLeft, setSecondsLeft] = useState(
    Math.ceil((msRemaining || 120000) / 1000)
  );

  // Live countdown
  useEffect(() => {
    if (!visible) return;
    setSecondsLeft(Math.ceil((msRemaining || 120000) / 1000));
    const tick = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(tick);
  }, [visible, msRemaining]);

  if (!visible) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const display = mins > 0
    ? `${mins}m ${String(secs).padStart(2, "0")}s`
    : `${secs}s`;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm"
    >
      <div className="flex items-start gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 shadow-2xl">
        <span className="text-amber-500 text-2xl flex-shrink-0">⏱</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-900">
            Session expiring soon
          </p>
          <p className="mt-0.5 text-xs text-amber-700">
            You&apos;ll be logged out in{" "}
            <span className="font-bold tabular-nums">{display}</span>{" "}
            due to inactivity.
          </p>
        </div>
        <button
          type="button"
          onClick={onStayLoggedIn}
          className="flex-shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600 transition"
        >
          Stay logged in
        </button>
      </div>
    </div>
  );
}
