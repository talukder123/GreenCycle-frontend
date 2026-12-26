import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  primaryLinkClasses,
  secondaryLinkClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestStatusBadge } from "@/components/requests/RequestStatusBadge";
import { formatCurrency, type CollectionRequest } from "@/lib/requests";

const detailLabelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

export function SubmissionResultStep({
  request,
}: {
  request: CollectionRequest;
}) {
  const requestNumber =
    typeof request.requestNumber === "string" &&
    request.requestNumber.trim().length > 0
      ? request.requestNumber
      : "—";

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center rounded-lg border border-forest/20 bg-mint/20 px-4 py-8 text-center">
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-md bg-forest text-white"
        >
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-4 font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl">
          Request Submitted Successfully
        </h2>
        <p className="mt-2 max-w-md font-sans text-sm leading-6 text-ink/65">
          Your waste collection request has been received. Our team
          will review it and assign an operator for pickup.
        </p>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-deep-green/15 bg-slate-50/60 p-4">
          <dt className={detailLabelClasses}>Request Number</dt>
          <dd className="mt-2 break-all font-heading text-lg font-bold text-midnight">
            {requestNumber}
          </dd>
        </div>

        <div className="rounded-md border border-deep-green/15 bg-slate-50/60 p-4">
          <dt className={detailLabelClasses}>Request Status</dt>
          <dd className="mt-2">
            <RequestStatusBadge status={request.status} />
          </dd>
        </div>

        <div className="rounded-md border border-deep-green/15 bg-slate-50/60 p-4">
          <dt className={detailLabelClasses}>Payment Status</dt>
          <dd className="mt-2">
            <PaymentStatusBadge status={request.paymentStatus} />
          </dd>
        </div>

        <div className="rounded-md border border-deep-green/15 bg-slate-50/60 p-4">
          <dt className={detailLabelClasses}>Estimated Fee</dt>
          <dd className="mt-2 font-heading text-lg font-bold text-forest tabular-nums">
            {formatCurrency(request.estimatedFee)}
          </dd>
        </div>
      </dl>

      <p className="rounded-md border border-border bg-slate-50 px-4 py-3 font-sans text-xs leading-5 text-ink/60">
        No payment is collected at submission. You can track your
        request from My Collection Requests while our team reviews it.
      </p>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/dashboard" className={secondaryLinkClasses}>
          Back to Dashboard
        </Link>
        {request._id ? (
          <Link
            href={`/dashboard/requests/${encodeURIComponent(request._id)}`}
            className={primaryLinkClasses}
          >
            View Request Details
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
