import type { Metadata } from "next";
import { CustomerDashboardOverview } from "@/components/dashboard/customer/CustomerDashboardOverview";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default async function CustomerDashboardPage() {
  const session = await requireRole("customer");

  return (
    <CustomerDashboardOverview customerName={session.user.name} />
  );
}
