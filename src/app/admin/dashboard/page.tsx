import type { Metadata } from "next";
import { RoleDashboard } from "@/components/dashboard/RoleDashboard";
import { requireRole } from "@/lib/auth-server";
import { normalizeRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const session = await requireRole("admin");
  const { user } = session;

  return (
    <RoleDashboard
      roleLabel="Admin"
      heading={`Welcome back, ${user.name.split(" ")[0] || user.name}`}
      description="This is your admin workspace. Manage platform operations and operator accounts from here."
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: normalizeRole(user.role),
        emailVerified: user.emailVerified,
      }}
      links={[
        {
          href: "/admin/operators",
          label: "Manage Operators",
          description:
            "Create Operator accounts with a temporary password and review existing Operators.",
        },
      ]}
    />
  );
}
