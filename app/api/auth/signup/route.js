import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  findUserByEmail,
  createUser,
  getAllowedDomain,
} from "@/lib/db";
import {
  hashPassword,
  createSessionToken,
  sessionCookieOptions,
  isAllowedDomain,
  SESSION_COOKIE,
} from "@/lib/auth";

// POST /api/auth/signup  { name, email, password }
// REQ-03: creates a user and authenticates them immediately (no email step).
// Enterprise gate (from the client call): only @<allowedDomain> emails may
// sign up. This applies to every account, admin or user, per the brief.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, password } = body || {};

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const allowedDomain = await getAllowedDomain();
  if (!isAllowedDomain(email, allowedDomain)) {
    return NextResponse.json(
      {
        error: `Sign-up is limited to company accounts on @${allowedDomain}.`,
      },
      { status: 403 }
    );
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = {
    id: randomUUID(),
    name: name || "",
    email,
    passwordHash: await hashPassword(password),
    // All signups are always "user" role. There is exactly one admin account
    // (pre-seeded in db.json). Admin status is never granted through self-service
    // signup — it must be set directly in the database by a system operator.
    role: "user",
    createdAt: new Date().toISOString(),
  };

  await createUser(user);

  const token = await createSessionToken(user);
  const res = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}
