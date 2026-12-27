import type { Metadata } from "next";
import { AdminDashboardOverview } from "@/components/dashboard/admin/AdminDashboardOverview";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Platform-wide GreenCycle statistics for customers, operators, collection requests, recycling, and verified revenue.",
};

export default async function AdminDashboardPage() {
  const session = await requireRole("admin");

  return <AdminDashboardOverview adminName={session.user.name} />;
}
