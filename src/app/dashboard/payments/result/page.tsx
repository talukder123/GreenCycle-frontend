import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PaymentResultView } from "@/components/dashboard/customer/payments/PaymentResultView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Payment Result",
  description:
    "Verify the latest status of your GreenCycle payment after returning from Stripe Checkout.",
};

type PaymentResultPageProps = {
  searchParams: Promise<{
    payment_id?: string | string[];
  }>;
};

export default async function PaymentResultPage({
  searchParams,
}: PaymentResultPageProps) {
  await requireRole("customer");

  const params = await searchParams;
  const rawPaymentId = params.payment_id;
  const paymentId =
    typeof rawPaymentId === "string"
      ? rawPaymentId.trim()
      : "";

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

        <div className="mt-4">
          <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-forest"
            />
            Customer dashboard
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
            Payment Result
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            Review the verified status of your GreenCycle payment.
            Payment confirmation is checked directly with the
            backend.
          </p>
        </div>

        <PaymentResultView
          key={paymentId || "missing"}
          paymentId={paymentId || null}
        />
      </section>
    </div>
  );
}
