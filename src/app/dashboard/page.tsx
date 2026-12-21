import type { Metadata } from "next";
import { RoleDashboard } from "@/components/dashboard/RoleDashboard";
import { requireRole } from "@/lib/auth-server";
import { normalizeRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default async function CustomerDashboardPage() {
  const session = await requireRole("customer");
  const { user } = session;

  return (
    <RoleDashboard
      roleLabel="Customer"
      heading={`Welcome back, ${user.name.split(" ")[0] || user.name}`}
      description="This is your customer workspace. From here you will be able to request waste pickups, track collection requests, review payments, and update your profile."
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
