import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { CustomerPaymentsView } from "@/components/dashboard/customer/payments/CustomerPaymentsView";
import { requireRole } from "@/lib/auth-server";

const secondaryActionClasses =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-forest/25 bg-white px-5 font-heading text-sm font-semibold text-deep-green shadow-sm transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 motion-reduce:transition-none";

export const metadata: Metadata = {
  title: "Payment History",
  description:
    "Review your GreenCycle payment transactions, verified amounts, and payment statuses.",
};

export default async function CustomerPaymentsPage() {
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
              Payment History
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              Track your payment transactions, verified paid amounts,
              and pending payment attempts for your collection requests.
            </p>
          </div>

          <Link
            href="/dashboard/requests"
            className={secondaryActionClasses}
          >
            <ClipboardList
              className="size-4"
              aria-hidden="true"
            />
            View My Requests
          </Link>
        </div>

        <CustomerPaymentsView />
      </section>
    </div>
  );
}
