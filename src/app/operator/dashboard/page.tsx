import type { Metadata } from "next";
import { RoleDashboard } from "@/components/dashboard/RoleDashboard";
import { requireRole } from "@/lib/auth-server";
import { normalizeRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Operator Dashboard",
};

export default async function OperatorDashboardPage() {
  const session = await requireRole("operator");
  const { user } = session;

  return (
    <RoleDashboard
      roleLabel="Operator"
      heading={`Welcome back, ${user.name.split(" ")[0] || user.name}`}
      description="This is your operator workspace for assigned pickups. Assigned requests, pickup scheduling, collection recording, and recycling updates will appear here."
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: normalizeRole(user.role),
        emailVerified: user.emailVerified,
      }}
    />
  );
}
