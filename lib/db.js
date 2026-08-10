// lib/db.js
//
// Lightweight JSON-file "database" for local dev / take-home evaluation.
//
// This keeps the assignment runnable with zero external services. For a
// real production deploy (see README "Going to production"), swap this
// module for Prisma + Postgres (or any managed provider) without touching
// any of the API route handlers below — they only call getDB()/saveDB()
// and the helper functions exported here.
//
// NOTE: Vercel's filesystem is read-only outside /tmp in production, so
// this file-based store will NOT persist across serverless invocations
// once deployed. It's intentionally scoped to local dev + grading.

import fs from "fs/promises";
import path from "path";

// On Vercel (production), write to /tmp/db.json since project root is read-only
const DB_PATH =
  process.env.NODE_ENV === "production" || process.env.VERCEL
    ? path.join("/tmp", "db.json")
    : path.join(process.cwd(), "data", "db.json");

const DEFAULT_DB = {
  users: [],
  doctors: [],
  meetings: [],
  settings: { allowedDomain: "aurahealth.com" },
};

export async function getDB() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") {
      let initial = DEFAULT_DB;
      try {
        const seedPath = path.join(process.cwd(), "data", "db.json");
        const seedRaw = await fs.readFile(seedPath, "utf-8");
        initial = JSON.parse(seedRaw);
      } catch {
        // Fallback to DEFAULT_DB
      }
      await saveDB(initial);
      return structuredClone(initial);
    }
    throw err;
  }
}

export async function saveDB(db) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

// ─── Users ────────────────────────────────────────────────────────────────

export async function findUserByEmail(email) {
  const db = await getDB();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function findUserById(id) {
  const db = await getDB();
  return db.users.find((u) => u.id === id);
}

export async function createUser(user) {
  const db = await getDB();
  db.users.push(user);
  await saveDB(db);
  return user;
}

export async function getAllUsers() {
  const db = await getDB();
  return db.users || [];
}

export async function getAllowedDomain() {
  // Env var wins if set (keeps client copy and server validation in sync);
  // falls back to the JSON "settings" record otherwise.
  if (process.env.NEXT_PUBLIC_ALLOWED_DOMAIN) {
    return process.env.NEXT_PUBLIC_ALLOWED_DOMAIN;
  }
  const db = await getDB();
  return db.settings?.allowedDomain || "aurahealth.com";
}

// ─── Doctors ──────────────────────────────────────────────────────────────

export async function getAllDoctors() {
  const db = await getDB();
  return db.doctors || [];
}

export async function findDoctorById(id) {
  const db = await getDB();
  return (db.doctors || []).find((d) => d.id === id);
}

export async function createDoctor(doctor) {
  const db = await getDB();
  if (!db.doctors) db.doctors = [];
  db.doctors.push(doctor);
  await saveDB(db);
  return doctor;
}

export async function updateDoctor(id, updates) {
  const db = await getDB();
  if (!db.doctors) db.doctors = [];
  const idx = db.doctors.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  db.doctors[idx] = { ...db.doctors[idx], ...updates };
  await saveDB(db);
  return db.doctors[idx];
}

export async function deleteDoctor(id) {
  const db = await getDB();
  if (!db.doctors) db.doctors = [];
  db.doctors = db.doctors.filter((d) => d.id !== id);
  await saveDB(db);
}

// ─── Meetings ─────────────────────────────────────────────────────────────

export async function getAllMeetings() {
  const db = await getDB();
  return db.meetings || [];
}

export async function getMeetingsByUser(userId) {
  const db = await getDB();
  return (db.meetings || []).filter((m) => m.userId === userId);
}

export async function createMeeting(meeting) {
  const db = await getDB();
  if (!db.meetings) db.meetings = [];
  db.meetings.push(meeting);
  await saveDB(db);
  return meeting;
}
