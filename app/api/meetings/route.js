import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import { getAllMeetings, getMeetingsByUser, createMeeting } from "@/lib/db";
import { randomUUID } from "crypto";

async function getSession() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

// GET /api/meetings — returns meetings for logged-in user; admin sees all
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const meetings =
    session.role === "admin"
      ? await getAllMeetings()
      : await getMeetingsByUser(session.sub);

  // Sort descending by scheduledAt
  meetings.sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));

  return NextResponse.json({ meetings });
}

// POST /api/meetings — log a new meeting (called after Calendly confirmation)
export async function POST(req) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const {
    doctorId, doctorName, specialty, scheduledAt,
    durationMinutes, notes,
    calendlyEventUri, calendlyInviteeUri,
  } = body || {};

  if (!scheduledAt) {
    return NextResponse.json(
      { error: "scheduledAt is required." },
      { status: 400 }
    );
  }

  const meeting = {
    id: randomUUID(),
    userId: session.sub,
    userName: session.name || "",
    userEmail: session.email,
    doctorId: doctorId || null,
    doctorName: doctorName || "AuraHealth Doctor",
    specialty: specialty || "General Consultation",
    scheduledAt,
    durationMinutes: durationMinutes || 30,
    status: "upcoming",
    notes: notes || "",
    calendlyEventUri:   calendlyEventUri   || null,
    calendlyInviteeUri: calendlyInviteeUri || null,
    createdAt: new Date().toISOString(),
  };

  const created = await createMeeting(meeting);
  return NextResponse.json({ meeting: created }, { status: 201 });
}
