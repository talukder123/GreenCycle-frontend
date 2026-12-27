import type { Metadata } from "next";
import { OperatorDashboardOverview } from "@/components/dashboard/operator/OperatorDashboardOverview";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Operator Dashboard",
  description:
    "Statistics for your assigned GreenCycle collection requests, pickups, and collected waste.",
};

export default async function OperatorDashboardPage() {
  const session = await requireRole("operator");

  return (
    <OperatorDashboardOverview operatorName={session.user.name} />
  );
}
