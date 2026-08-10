import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata = {
  title: "Admin Dashboard | AuraHealth",
  description: "AuraHealth admin panel — platform metrics, user management, and doctor listings.",
};

export default async function AdminPage() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/?auth=login&next=/admin");
  }

  // Non-admin users get redirected to their own dashboard
  if (session.role !== "admin") {
    redirect("/dashboard");
  }

  const user = {
    id: session.sub,
    email: session.email,
    name: session.name || "",
    role: session.role,
  };

  return <AdminDashboard user={user} />;
}
