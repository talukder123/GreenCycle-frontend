import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminOperatorsView } from "@/components/admin/operators/AdminOperatorsView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Manage Operators",
  description:
    "Create, view, edit, activate, deactivate, and delete GreenCycle operator accounts.",
};

export default async function AdminOperatorsPage() {
  await requireRole("admin");

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Admin Dashboard
          </Link>

          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
            Manage Operators
          </h1>
        </div>

        <AdminOperatorsView />
      </section>
    </div>
  );
}
