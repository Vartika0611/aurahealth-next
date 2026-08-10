import { NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";

// Protects /booking, /dashboard (any user), /admin (admin-only)
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  // ── /admin — must be logged in AND have admin role ──────────────────────
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "login");
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (session.role !== "admin") {
      // Logged-in but not admin → redirect to their user dashboard
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.searchParams.delete("auth");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ── /dashboard — must be logged in ──────────────────────────────────────
  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "login");
      url.searchParams.set("next", "/dashboard");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ── /booking — must be logged in ────────────────────────────────────────
  if (pathname.startsWith("/booking")) {
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "login");
      url.searchParams.set("next", "/booking");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/booking", "/dashboard", "/dashboard/:path*", "/admin", "/admin/:path*"],
};
