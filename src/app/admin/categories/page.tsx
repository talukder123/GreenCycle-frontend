import type { Metadata } from "next";
import { ManageCategories } from "@/components/admin/categories/ManageCategories";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Manage Waste Categories",
};

export default async function AdminCategoriesPage() {
  await requireRole("admin");

  return <ManageCategories />;
}
