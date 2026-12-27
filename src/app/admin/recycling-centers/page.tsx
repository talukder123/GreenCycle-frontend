import type { Metadata } from "next";
import { ManageRecyclingCenters } from "@/components/admin/recycling-centers/ManageRecyclingCenters";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Manage Recycling Centers",
  description:
    "Create, update, activate, and deactivate GreenCycle recycling centers.",
};

export default async function AdminRecyclingCentersPage() {
  await requireRole("admin");

  return <ManageRecyclingCenters />;
}
