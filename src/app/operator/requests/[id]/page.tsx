import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OperatorRequestDetailsView } from "@/components/dashboard/operator/requests/OperatorRequestDetailsView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Assigned Request Details",
  description:
    "Review an assigned GreenCycle collection request, confirm its pickup schedule, record waste collection, and view the backend-calculated final fee.",
};

export default async function OperatorRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("operator");
  const { id } = await params;

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/operator/requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Assigned Requests
        </Link>

        <div className="mt-4">
          <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-forest"
            />
            Operator dashboard
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
            Request Details
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            Review the request information, confirm the pickup
            schedule, record the actual collected waste, and view the
            backend-calculated final fee.
          </p>
        </div>

        <OperatorRequestDetailsView key={id} requestId={id} />
      </section>
    </div>
  );
}
