"use client";

import { useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";

const INACTIVITY_MS  = 20 * 60 * 1000; // 20 minutes
const WARNING_MS     = 18 * 60 * 1000; // warn at 18 minutes (2-min countdown)
const ACTIVITY_EVENTS = [
  "mousemove", "mousedown", "keydown",
  "touchstart", "scroll", "click",
];

/**
 * useInactivityLogout
 *
 * Tracks user activity. After INACTIVITY_MS of no interaction:
 *  1. Shows a warning toast at WARNING_MS → "You'll be logged out in 2 minutes"
 *  2. At INACTIVITY_MS → logs out server-side and redirects to /?auth=login&next=<currentPath>
 *
 * @param {function} onWarn  - called when warning threshold is crossed (receive secondsLeft)
 * @param {function} onReset - called when user activity resets the timer
 */
export function useInactivityLogout({ onWarn, onReset } = {}) {
  const router      = useRouter();
  const pathname    = usePathname();
  const warnTimer   = useRef(null);
  const logoutTimer = useRef(null);
  const warned      = useRef(false);

  const clearTimers = useCallback(() => {
    clearTimeout(warnTimer.current);
    clearTimeout(logoutTimer.current);
  }, []);

  const doLogout = useCallback(async () => {
    clearTimers();
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch { /* best effort */ }
    const next = encodeURIComponent(pathname || "/");
    router.push(`/?auth=login&next=${next}`);
    router.refresh();
  }, [router, pathname, clearTimers]);

  const resetTimers = useCallback(() => {
    clearTimers();
    warned.current = false;
    onReset?.();

    // Schedule warning
    warnTimer.current = setTimeout(() => {
      warned.current = true;
      onWarn?.(INACTIVITY_MS - WARNING_MS); // ms remaining
    }, WARNING_MS);

    // Schedule logout
    logoutTimer.current = setTimeout(doLogout, INACTIVITY_MS);
  }, [clearTimers, doLogout, onWarn, onReset]);

  useEffect(() => {
    // Start timers immediately
    resetTimers();

    // Re-start on any activity
    ACTIVITY_EVENTS.forEach((ev) =>
      window.addEventListener(ev, resetTimers, { passive: true })
    );

    return () => {
      clearTimers();
      ACTIVITY_EVENTS.forEach((ev) =>
        window.removeEventListener(ev, resetTimers)
      );
    };
  }, [resetTimers, clearTimers]);
}
