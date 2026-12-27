import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OperatorRequestsView } from "@/components/dashboard/operator/requests/OperatorRequestsView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "My Assigned Requests",
  description:
    "Collection requests assigned to you, including pickup details, waste categories, estimated weights, and current status.",
};

export default async function OperatorRequestsPage() {
  await requireRole("operator");

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div>
          <Link
            href="/operator/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Operator Dashboard
          </Link>

          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
            My Assigned Requests
          </h1>
          <p className="mt-2 max-w-3xl font-sans text-sm leading-6 text-ink/65">
            Review the collection requests assigned to you, search by
            request number, filter by current status, and browse all
            assigned pickups page by page.
          </p>
        </div>

        <OperatorRequestsView />
      </section>
    </div>
  );
}
