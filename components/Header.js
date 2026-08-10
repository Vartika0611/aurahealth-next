"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      id="nav-logout-btn"
      onClick={handleLogout}
      disabled={loading}
      className="aura-focus rounded-full bg-red-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60 flex items-center gap-1.5"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
        <path fillRule="evenodd" d="M19 10a.75.75 0 00-.75-.75H8.704l1.048-.943a.75.75 0 10-1.004-1.114l-2.5 2.25a.75.75 0 000 1.114l2.5 2.25a.75.75 0 101.004-1.114l-1.048-.943h9.546A.75.75 0 0019 10z" clipRule="evenodd" />
      </svg>
      {loading ? "Logging out…" : "Log Out"}
    </button>
  );
}

export default function Header({ user, loadingUser = false, onBookClick }) {
  const router = useRouter();
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-20 w-full border-b border-aura-border bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <a href="#home" className="flex items-center gap-2 text-aura-ink font-extrabold text-xl">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-aura-primary text-white">
            +
          </span>
          Aura<span className="text-aura-secondary">Health</span>
        </a>

        {/* Nav links — always visible on desktop */}
        <nav className="hidden items-center gap-6 text-sm font-semibold text-aura-ink md:flex">
          <a href="#home"        className="transition hover:text-aura-primary">Home</a>
          <a href="#about"       className="transition hover:text-aura-primary">About</a>
          <a href="#specialists" className="transition hover:text-aura-primary">Specialists</a>
          <a href="#contact"     className="transition hover:text-aura-primary">Contact</a>
        </nav>

        {/* Right-side actions */}
        <div className="flex items-center gap-3">
          {loadingUser ? (
            /* Skeleton while session loads — prevents layout jump */
            <div className="h-9 w-24 animate-pulse rounded-full bg-aura-primaryLight" />
          ) : user ? (
            /* ── Logged-in: Dashboard + red Log Out ── */
            <>
              {/* Dashboard button */}
              <button
                type="button"
                id="nav-dashboard-btn"
                onClick={() => router.push(dashboardHref)}
                className="aura-focus hidden rounded-full border border-aura-border px-4 py-2 text-sm font-semibold text-aura-ink transition hover:bg-aura-primaryLight hover:text-aura-primary md:inline-flex items-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                  <path d="M3 4a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 14.846 4.632 17 6.414 17H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 6H6.28l-.31-1.243A1 1 0 005 4H3z" />
                </svg>
                {user.role === "admin" ? "Admin" : "Dashboard"}
              </button>

              <LogoutButton />
            </>
          ) : (
            /* ── Logged-out state ── */
            <>
              <button
                type="button"
                id="nav-login-btn"
                onClick={() => onBookClick?.()}
                className="aura-focus hidden rounded-full border border-aura-border px-4 py-2 text-sm font-semibold text-aura-ink transition hover:bg-aura-bg md:inline-flex"
              >
                Log in
              </button>
              <button
                type="button"
                id="nav-signup-btn"
                onClick={() => onBookClick?.()}
                className="aura-focus rounded-full bg-aura-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-aura-primaryHover"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
