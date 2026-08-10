// lib/auth.js
//
// Node-runtime auth helpers: password hashing (bcryptjs) + the enterprise
// domain gate. Session/JWT helpers live in lib/session.js instead, since
// that file also needs to be safely importable from Edge middleware.

import bcrypt from "bcryptjs";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/** Company-domain gate: only emails on the configured domain may sign up. */
export function isAllowedDomain(email, allowedDomain) {
  const at = email.lastIndexOf("@");
  if (at === -1) return false;
  const domain = email.slice(at + 1).toLowerCase();
  return domain === allowedDomain.toLowerCase();
}

export { SESSION_COOKIE, createSessionToken, verifySessionToken, sessionCookieOptions } from "./session";
