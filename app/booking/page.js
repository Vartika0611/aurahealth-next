import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import BookingClient from "@/components/BookingClient";

// REQ-06, defense in depth: middleware.js already blocks unauthenticated
// requests before this route renders. We re-verify here too, server-side,
// so the page is never reachable even if middleware config ever drifts.
export default async function BookingPage() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/?auth=login&next=/booking");
  }

  const user = {
    name: session.name,
    email: session.email,
    role: session.role,
  };

  return <BookingClient user={user} />;
}
