import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  parseAndVerifySessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/authCookie";
import { SchoolLoginView } from "@/components/auth/SchoolLoginView";
import { PrincipalDashboardView } from "@/components/dashboard/PrincipalDashboardView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await parseAndVerifySessionToken(token) : null;

  if (!session) {
    return <SchoolLoginView />;
  }

  if (session.userType === "MASTER_ADMIN") {
    redirect("/master-admin");
  }

  return <PrincipalDashboardView />;
}
