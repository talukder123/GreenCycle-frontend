import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PackagePlus } from "lucide-react";
import { CustomerRequestsView } from "@/components/dashboard/customer/requests/CustomerRequestsView";
import { requireRole } from "@/lib/auth-server";

const primaryActionClasses =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 motion-reduce:transition-none";

export const metadata: Metadata = {
  title: "My Collection Requests",
  description:
    "Search, filter, and track your GreenCycle waste collection requests and their current status.",
};

export default async function CustomerRequestsPage() {
  await requireRole("customer");

  return (
    <div className="flex-1 bg-slate-50">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Dashboard
        </Link>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-forest"
              />
              Customer dashboard
            </p>
            <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
              My Collection Requests
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              Search, filter, and track every waste collection request
              you have submitted to GreenCycle.
            </p>
          </div>

          <Link
            href="/dashboard/request-pickup"
            className={primaryActionClasses}
          >
            <PackagePlus className="size-4" aria-hidden="true" />
            Request Waste Pickup
          </Link>
        </div>

        <CustomerRequestsView />
      </section>
    </div>
  );
}
