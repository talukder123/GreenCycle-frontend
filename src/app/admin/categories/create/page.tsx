import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryForm } from "@/components/admin/categories/CategoryForm";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Create Category",
};

export default async function CreateCategoryPage() {
  await requireRole("admin");

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Manage Categories
          </Link>

          <p className="mt-4 inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            New waste category
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-midnight">
            Create Category
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            Add a waste category with its description, image, price per kg, and
            availability status.
          </p>
        </div>

        <div className="rounded-lg border border-deep-green/15 bg-white p-6 shadow-sm sm:p-8">
          <CategoryForm mode="create" />
        </div>
      </section>
    </div>
  );
}
