import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import { getAllUsers, getAllDoctors, getAllMeetings } from "@/lib/db";

async function getSession() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

// GET /api/admin/stats — returns aggregate stats (admin-only)
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, doctors, meetings] = await Promise.all([
    getAllUsers(),
    getAllDoctors(),
    getAllMeetings(),
  ]);

  // Pages count = the static sections on the landing page
  const pages = ["Home", "About", "Specialists", "Contact"];

  const completedMeetings = meetings.filter((m) => m.status === "completed").length;
  const upcomingMeetings = meetings.filter((m) => m.status === "upcoming").length;
  const availableDoctors = doctors.filter((d) => d.available).length;

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      totalDoctors: doctors.length,
      availableDoctors,
      totalMeetings: meetings.length,
      completedMeetings,
      upcomingMeetings,
      totalPages: pages.length,
      pages,
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    })),
    doctors,
    meetings: meetings
      .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt))
      .slice(0, 20), // latest 20
  });
}
