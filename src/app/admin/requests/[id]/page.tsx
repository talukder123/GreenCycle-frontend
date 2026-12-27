import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminRequestDetailsView } from "@/components/admin/requests/AdminRequestDetailsView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Request Details",
  description:
    "Review a GreenCycle collection request, its customer, operator, payment, and workflow actions.",
};

export default async function AdminRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("admin");
  const { id } = await params;

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/admin/requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Manage Requests
        </Link>

        <div className="mt-4">
          <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-forest"
            />
            Admin dashboard
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
            Request Details
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            Review the request, customer, assignment, fees, and
            collection details. Approve or reject pending requests and
            manage operator assignment before collection starts.
          </p>
        </div>

        <AdminRequestDetailsView key={id} requestId={id} />
      </section>
    </div>
  );
}
