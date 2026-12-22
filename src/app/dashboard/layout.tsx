import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/auth-server";
import { normalizeRole } from "@/lib/roles";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole("customer");
  const { user } = session;

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: normalizeRole(user.role),
      }}
    >
      {children}
    </DashboardShell>
  );
}
