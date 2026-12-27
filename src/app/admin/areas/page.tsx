import type { Metadata } from "next";
import { ManageAreas } from "@/components/admin/areas/ManageAreas";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Manage Service Areas",
  description:
    "Create, update, activate, deactivate, and delete GreenCycle collection service areas.",
};

export default async function AdminAreasPage() {
  await requireRole("admin");

  return <ManageAreas />;
}
