import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminRequestsView } from "@/components/admin/requests/AdminRequestsView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Manage Collection Requests",
  description:
    "Search, filter, review, approve, reject, and assign operators for GreenCycle collection requests.",
};

export default async function AdminRequestsPage() {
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
            Manage Collection Requests
          </h1>
          <p className="mt-2 max-w-3xl font-sans text-sm leading-6 text-ink/65">
            Review all customer collection requests, approve or reject
            pending requests, assign or reassign active operators
            before collection starts, and monitor payment and
            recycling progress.
          </p>
        </div>

        <AdminRequestsView />
      </section>
    </div>
  );
}
