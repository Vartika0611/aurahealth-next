import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import UserDashboard from "@/components/UserDashboard";

export const metadata = {
  title: "My Dashboard | AuraHealth",
  description: "View your AuraHealth appointment history and upcoming consultations.",
};

export default async function DashboardPage() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/?auth=login&next=/dashboard");
  }

  const user = {
    id: session.sub,
    email: session.email,
    name: session.name || "",
    role: session.role || "user",
  };

  return <UserDashboard user={user} />;
}
