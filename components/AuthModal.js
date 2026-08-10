"use client";

import { useEffect, useRef, useState } from "react";

const ALLOWED_DOMAIN = process.env.NEXT_PUBLIC_ALLOWED_DOMAIN || "aurahealth.com";

/**
 * Auth modal — Sign Up / Log In toggle inside ONE modal (REQ-02).
 * States per PRD Screen 02: default / submitting / error / success.
 *
 * Props:
 *  - open: boolean
 *  - initialTab: 'signup' | 'login'
 *  - onClose(): called when the modal should close (backdrop, X, Escape)
 *  - onAuthSuccess(user): called once auth resolves successfully
 */
export default function AuthModal({ open, initialTab = "signup", onClose, onAuthSuccess }) {
  const [tab, setTab] = useState(initialTab);
  const [status, setStatus] = useState("default"); // default | submitting | error | success
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStatus("default");
      setErrorMsg("");
      setForm({ name: "", email: "", password: "" });
    }
  }, [open, initialTab]);

  // Focus the first field when the modal opens, and whenever the tab
  // switches (name field appears/disappears in Sign Up vs Log In).
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => firstFieldRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [open, tab]);

  // Escape closes; Tab is trapped within the dialog.
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button, input, [href], select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isSignup = tab === "signup";

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
    const payload = isSignup
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      onAuthSuccess(data.user);
    } catch (err) {
      setStatus("error");
      setErrorMsg("Network error — please check your connection and try again.");
    }
  }

  const submitting = status === "submitting";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-6 bg-slate-900/50 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative flex h-full w-full flex-col bg-white shadow-aura sm:h-auto sm:max-w-md sm:rounded-2xl sm:p-8 p-6 pt-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="aura-focus absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-aura-muted hover:bg-aura-primaryLight hover:text-aura-primary"
        >
          ✕
        </button>

        <h2 id="auth-modal-title" className="sr-only">
          {isSignup ? "Sign up" : "Log in"} to AuraHealth
        </h2>

        {/* Sign Up / Log In toggle — one modal, two states, never a page nav */}
        <div className="mb-6 grid grid-cols-2 rounded-full bg-aura-bg p-1 text-sm font-semibold">
          <button
            type="button"
            className={`aura-focus rounded-full py-2 transition ${
              isSignup ? "bg-white text-aura-primary shadow-sm" : "text-aura-muted"
            }`}
            onClick={() => setTab("signup")}
          >
            Sign Up
          </button>
          <button
            type="button"
            className={`aura-focus rounded-full py-2 transition ${
              !isSignup ? "bg-white text-aura-primary shadow-sm" : "text-aura-muted"
            }`}
            onClick={() => setTab("login")}
          >
            Log In
          </button>
        </div>

        {isSignup && (
          <p className="mb-4 -mt-2 text-xs text-aura-muted">
            Sign-up is limited to company accounts on{" "}
            <span className="font-medium text-aura-ink">@{ALLOWED_DOMAIN}</span>.
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
          {isSignup && (
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-aura-ink">
                Full name
              </label>
              <input
                id="name"
                ref={firstFieldRef}
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                disabled={submitting}
                className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none disabled:opacity-60"
                placeholder="Jane Doe"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-aura-ink">
              Company email
            </label>
            <input
              id="email"
              ref={!isSignup ? firstFieldRef : undefined}
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              disabled={submitting}
              className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none disabled:opacity-60"
              placeholder={`you@${ALLOWED_DOMAIN}`}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-aura-ink">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={isSignup ? 8 : undefined}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              disabled={submitting}
              className="aura-focus w-full rounded-lg border border-aura-border px-3 py-2.5 outline-none disabled:opacity-60"
              placeholder="••••••••"
            />
          </div>

          {/* Error slot always reserves space so the modal never jumps */}
          <p
            role="alert"
            className="min-h-[1.25rem] text-sm text-red-600"
          >
            {status === "error" ? errorMsg : ""}
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="aura-focus mt-1 w-full rounded-lg bg-aura-primary py-3 font-semibold text-white transition hover:bg-aura-primaryHover disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <span className="inline-flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                {isSignup ? "Creating account…" : "Logging in…"}
              </span>
            ) : isSignup ? (
              "Create account"
            ) : (
              "Log in"
            )}
          </button>

          <p className="text-center text-sm text-aura-muted">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="aura-focus font-semibold text-aura-primary"
                  onClick={() => setTab("login")}
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                New here?{" "}
                <button
                  type="button"
                  className="aura-focus font-semibold text-aura-primary"
                  onClick={() => setTab("signup")}
                >
                  Sign up
                </button>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
