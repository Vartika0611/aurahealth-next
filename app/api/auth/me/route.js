import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";

// GET /api/auth/me -> { user: {...} | null }
// REQ-05: lets client components confirm session state after a refresh.
export async function GET() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);

  if (!payload) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    },
  });
}
