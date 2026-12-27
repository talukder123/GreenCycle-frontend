"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock,
  LoaderCircle,
  ReceiptText,
  RefreshCw,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestStatusBadge } from "@/components/requests/RequestStatusBadge";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaymentResult } from "@/hooks/use-payment-result";
import {
  formatPaymentAmount,
  isValidPaymentId,
  type PaymentStatusDto,
} from "@/lib/payments";
import {
  formatDateTime,
  isRequestStatus,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const primaryLinkClasses =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none sm:w-auto";

const secondaryLinkClasses =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green shadow-sm transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none sm:w-auto";

const primaryButtonClasses =
  "h-10 w-full rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto";

function PaymentHistoryLink({
  primary = false,
}: {
  primary?: boolean;
}) {
  return (
    <Link
      href="/dashboard/payments"
      className={
        primary ? primaryLinkClasses : secondaryLinkClasses
      }
    >
      <ReceiptText className="size-4" aria-hidden="true" />
      Payment History
    </Link>
  );
}

function RequestListLink() {
  return (
    <Link
      href="/dashboard/requests"
      className={secondaryLinkClasses}
    >
      <ClipboardList className="size-4" aria-hidden="true" />
      My Requests
    </Link>
  );
}

function RequestDetailsLink({
  href,
  label = "Request Details",
  primary = false,
}: {
  href: string | null;
  label?: string;
  primary?: boolean;
}) {
  if (!href) {
    return null;
  }

  return (
    <Link
      href={href}
      className={
        primary ? primaryLinkClasses : secondaryLinkClasses
      }
    >
      <ClipboardList className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

function ResultMessageState({
  icon: Icon,
  tone = "neutral",
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  tone?: "neutral" | "danger";
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-6 max-w-4xl rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-8">
      <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10">
        <EmptyMedia
          variant="icon"
          className={
            tone === "danger"
              ? "rounded-md! bg-destructive/10 text-destructive"
              : "rounded-md! bg-mint/30 text-forest"
          }
        >
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle className="font-heading text-base font-bold text-midnight">
            {title}
          </EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {children ? <EmptyContent>{children}</EmptyContent> : null}
      </Empty>
    </div>
  );
}

function PaymentErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-6 max-w-4xl rounded-lg border border-destructive/20 bg-white p-5 shadow-sm sm:p-6">
      <Alert
        variant="destructive"
        className="rounded-md border-destructive/20 bg-destructive/5"
      >
        <CircleAlert />
        <AlertTitle className="font-heading font-semibold">
          Could not verify payment status
        </AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="h-10 w-full rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40 sm:w-auto"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <PaymentHistoryLink />
      </div>
    </div>
  );
}

function PaymentResultSkeleton() {
  return (
    <div aria-busy="true" className="mt-6 max-w-4xl">
      <span role="status" className="sr-only">
        Loading payment result...
      </span>
      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <Skeleton className="size-12 shrink-0 rounded-md" />
          <div className="w-full space-y-2.5">
            <Skeleton className="h-6 w-56 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-36 max-w-full" />
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
          <Skeleton className="h-10 w-full rounded-md sm:w-40" />
          <Skeleton className="h-10 w-full rounded-md sm:w-40" />
        </div>
      </div>
    </div>
  );
}

function PaymentDetailsGrid({
  status,
  amountLabel = "Payment Amount",
  showPaymentDate = false,
}: {
  status: PaymentStatusDto;
  amountLabel?: string;
  showPaymentDate?: boolean;
}) {
  const requestNumber =
    status.requestNumber?.trim() || "—";
  const paymentDate = status.paidAt ?? status.verifiedAt;

  return (
    <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
      <div>
        <dt className={labelClasses}>Request Number</dt>
        <dd className="mt-1 break-all font-heading text-sm font-semibold text-midnight">
          {requestNumber}
        </dd>
      </div>

      <div>
        <dt className={labelClasses}>{amountLabel}</dt>
        <dd className="mt-1 font-heading text-sm font-semibold text-forest tabular-nums">
          {formatPaymentAmount(status.amountMinor)}
        </dd>
      </div>

      {showPaymentDate ? (
        <div>
          <dt className={labelClasses}>Payment Date</dt>
          <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
            {paymentDate
              ? formatDateTime(paymentDate)
              : "Not recorded"}
          </dd>
        </div>
      ) : null}

      <div>
        <dt className={labelClasses}>Payment Status</dt>
        <dd className="mt-1.5">
          <PaymentStatusBadge
            status={status.transactionStatus}
          />
        </dd>
      </div>

      {isRequestStatus(status.requestStatus) ? (
        <div>
          <dt className={labelClasses}>Collection Status</dt>
          <dd className="mt-1.5">
            <RequestStatusBadge status={status.requestStatus} />
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

export function PaymentResultView({
  paymentId,
}: {
  paymentId: string | null;
}) {
  const normalizedPaymentId =
    typeof paymentId === "string" ? paymentId.trim() : "";
  const hasPaymentId = normalizedPaymentId.length > 0;
  const paymentIdIsValid =
    hasPaymentId && isValidPaymentId(normalizedPaymentId);

  const {
    status,
    isLoading,
    isRefreshing,
    isPolling,
    isTimedOut,
    error,
    notFound,
    retry,
    refresh,
  } = usePaymentResult(
    paymentIdIsValid ? normalizedPaymentId : null
  );

  function handleRefresh() {
    if (isRefreshing || isLoading) {
      return;
    }

    toast.info("Checking payment status", {
      description:
        "Refreshing the latest payment status from GreenCycle.",
    });
    refresh();
  }

  if (!hasPaymentId) {
    return (
      <ResultMessageState
        icon={CircleAlert}
        tone="danger"
        title="Missing payment reference"
        description="This page needs a payment reference to verify a payment. Open your payment history to review your transactions and their latest status."
      >
        <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:justify-center">
          <PaymentHistoryLink primary />
          <RequestListLink />
        </div>
      </ResultMessageState>
    );
  }

  if (!paymentIdIsValid) {
    return (
      <ResultMessageState
        icon={CircleAlert}
        tone="danger"
        title="Invalid payment reference"
        description="The payment reference in this link is not valid. Open your payment history to review your transactions and their latest status."
      >
        <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:justify-center">
          <PaymentHistoryLink primary />
          <RequestListLink />
        </div>
      </ResultMessageState>
    );
  }

  if (isLoading) {
    return <PaymentResultSkeleton />;
  }

  if (notFound) {
    return (
      <ResultMessageState
        icon={ReceiptText}
        title="Payment not found"
        description="We could not find a payment matching this reference, or it does not belong to your account."
      >
        <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:justify-center">
          <PaymentHistoryLink primary />
          <RequestListLink />
        </div>
      </ResultMessageState>
    );
  }

  if (error) {
    return <PaymentErrorState message={error} onRetry={retry} />;
  }

  if (!status) {
    return (
      <PaymentErrorState
        message="We could not load the current payment status. Please try again."
        onRetry={retry}
      />
    );
  }

  const requestDetailsHref = status.requestId?.trim()
    ? `/dashboard/requests/${encodeURIComponent(
        status.requestId.trim()
      )}`
    : null;

  if (status.transactionStatus === "PAID") {
    return (
      <section
        aria-labelledby="payment-result-heading"
        className="mt-6 max-w-4xl rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
          >
            <CheckCircle2 className="size-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="payment-result-heading"
              className="font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
            >
              Payment Successful
            </h2>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              GreenCycle has confirmed this payment. A record of
              the transaction is available in your payment history.
            </p>
          </div>
        </div>

        <PaymentDetailsGrid
          status={status}
          amountLabel="Amount Paid"
          showPaymentDate
        />

        <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap">
          <RequestDetailsLink
            href={requestDetailsHref}
            primary
          />
          <PaymentHistoryLink />
        </div>
      </section>
    );
  }

  if (status.transactionStatus === "FAILED") {
    const failureReason = status.failureReason?.trim();
    const canRetry =
      status.requestStatus === "AWAITING_PAYMENT" &&
      (status.paymentStatus === "FAILED" ||
        status.paymentStatus === "UNPAID");

    return (
      <section
        aria-labelledby="payment-result-heading"
        className="mt-6 max-w-4xl rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
          >
            <XCircle className="size-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="payment-result-heading"
              className="font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
            >
              Payment Failed
            </h2>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              GreenCycle recorded this payment attempt as failed.
              No payment has been confirmed for this transaction.
            </p>
          </div>
        </div>

        {failureReason ? (
          <Alert
            variant="destructive"
            className="mt-5 rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Failure reason
            </AlertTitle>
            <AlertDescription className="break-words whitespace-pre-line">
              {failureReason}
            </AlertDescription>
          </Alert>
        ) : (
          <p className="mt-5 rounded-md border border-dashed border-destructive/25 bg-destructive/5 px-4 py-3 font-sans text-xs leading-5 text-ink/65">
            The payment provider did not return a failure reason
            for this attempt.
          </p>
        )}

        <PaymentDetailsGrid
          status={status}
          amountLabel="Attempted Amount"
        />

        <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap">
          <RequestDetailsLink
            href={requestDetailsHref}
            label={
              canRetry ? "Retry Payment" : "View Request Details"
            }
            primary
          />
          <PaymentHistoryLink />
        </div>

        <p className="mt-3 font-sans text-xs leading-5 text-ink/55">
          {canRetry
            ? "You can retry the payment securely with Stripe Checkout from the related request."
            : "Open the related request to review its current payment and collection status."}
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="payment-result-heading"
      className="mt-6 max-w-4xl rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-700"
        >
          {isTimedOut ? (
            <Clock className="size-6" />
          ) : (
            <LoaderCircle className="size-6 motion-safe:animate-spin motion-reduce:animate-none" />
          )}
        </span>
        <div className="min-w-0" aria-live="polite">
          <h2
            id="payment-result-heading"
            className="font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
          >
            {isTimedOut
              ? "Payment is still pending"
              : "Verifying your payment"}
          </h2>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            {isTimedOut
              ? "We could not confirm this payment within 60 seconds. Stripe may still be processing it. Refresh the status, or open the related request to review your payment options."
              : "We are waiting for Stripe to confirm your payment. This page checks the status automatically every 3 seconds for up to 60 seconds."}
          </p>
        </div>
      </div>

      <PaymentDetailsGrid
        status={status}
        amountLabel="Payment Amount"
      />

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap">
        {isTimedOut ? (
          <Button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={primaryButtonClasses}
          >
            {isRefreshing ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Checking status...
              </>
            ) : (
              <>
                <RefreshCw
                  className="size-4"
                  aria-hidden="true"
                />
                Refresh Status
              </>
            )}
          </Button>
        ) : null}

        <RequestDetailsLink
          href={requestDetailsHref}
          primary={!isTimedOut}
        />
        <PaymentHistoryLink />
      </div>

      {isPolling ? (
        <p
          role="status"
          className="mt-3 inline-flex items-center gap-2 font-sans text-xs text-ink/55"
        >
          <LoaderCircle
            className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Checking payment status automatically...
        </p>
      ) : null}
    </section>
  );
}
