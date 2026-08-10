import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import { getAllDoctors, createDoctor, updateDoctor, deleteDoctor } from "@/lib/db";
import { randomUUID } from "crypto";

async function getSession() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

async function requireAdmin() {
  const session = await getSession();
  if (!session) return { error: "Unauthorized", status: 401 };
  if (session.role !== "admin") return { error: "Forbidden", status: 403 };
  return { session };
}

// GET /api/admin/doctors — list all doctors
export async function GET() {
  const check = await requireAdmin();
  if (check.error) return NextResponse.json({ error: check.error }, { status: check.status });

  const doctors = await getAllDoctors();
  return NextResponse.json({ doctors });
}

// POST /api/admin/doctors — add a doctor
export async function POST(req) {
  const check = await requireAdmin();
  if (check.error) return NextResponse.json({ error: check.error }, { status: check.status });

  let body;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, specialty, email, available } = body || {};
  if (!name || !specialty) {
    return NextResponse.json({ error: "name and specialty are required." }, { status: 400 });
  }

  const doctor = {
    id: randomUUID(),
    name,
    specialty,
    email: email || "",
    available: available !== false,
    joinedAt: new Date().toISOString(),
  };

  const created = await createDoctor(doctor);
  return NextResponse.json({ doctor: created }, { status: 201 });
}

// PATCH /api/admin/doctors — update a doctor
export async function PATCH(req) {
  const check = await requireAdmin();
  if (check.error) return NextResponse.json({ error: check.error }, { status: check.status });

  let body;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { id, ...updates } = body || {};
  if (!id) return NextResponse.json({ error: "id is required." }, { status: 400 });

  const updated = await updateDoctor(id, updates);
  if (!updated) return NextResponse.json({ error: "Doctor not found." }, { status: 404 });

  return NextResponse.json({ doctor: updated });
}

// DELETE /api/admin/doctors — remove a doctor
export async function DELETE(req) {
  const check = await requireAdmin();
  if (check.error) return NextResponse.json({ error: check.error }, { status: check.status });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id query param required." }, { status: 400 });

  await deleteDoctor(id);
  return NextResponse.json({ ok: true });
}
