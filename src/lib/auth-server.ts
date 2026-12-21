import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getDashboardPath,
  hasPhoneNumber,
  normalizeRole,
  type UserRole,
} from "@/lib/roles";

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function getRequestSession(request: Request) {
  return auth.api.getSession({ headers: request.headers });
}

export async function requireSession() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(role: UserRole) {
  const session = await requireSession();
  const userRole = normalizeRole(session.user.role);

  if (userRole !== role) {
    redirect(getDashboardPath(userRole));
  }

  if (!hasPhoneNumber(session.user.phone)) {
    redirect("/auth/complete-profile");
  }

  return session;
}
