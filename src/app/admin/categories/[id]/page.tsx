import type { Metadata } from "next";
import { CategoryDetails } from "@/components/admin/categories/CategoryDetails";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Category Details",
};

export default async function CategoryDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("admin");

  const { id } = await params;

  return <CategoryDetails categoryId={id} />;
}
