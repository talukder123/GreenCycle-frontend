import type { Metadata } from "next";
import { AreaDetails } from "@/components/admin/areas/AreaDetails";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Service Area Details",
};

export default async function AreaDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("admin");

  const { id } = await params;

  return <AreaDetails areaId={id} />;
}
