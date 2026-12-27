import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OperatorRecyclingView } from "@/components/dashboard/operator/recycling/OperatorRecyclingView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Waste Sorting & Recycling",
  description:
    "Sort paid collection requests into recyclable and non-recyclable weights, record recycling details, and complete completed recycling work.",
};

export default async function OperatorRecyclingPage() {
  await requireRole("operator");

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div>
          <Link
            href="/operator/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Operator Dashboard
          </Link>

          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
            Waste Sorting &amp; Recycling
          </h1>
          <p className="mt-2 max-w-3xl font-sans text-sm leading-6 text-ink/65">
            Review paid requests assigned to you, record recyclable
            and non-recyclable weights for each waste category, and
            complete requests once every category has been processed.
          </p>
        </div>

        <OperatorRecyclingView />
      </section>
    </div>
  );
}
