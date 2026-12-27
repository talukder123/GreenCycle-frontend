"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CircleAlert,
  ClipboardList,
  CreditCard,
  Info,
  LoaderCircle,
  Phone,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CancelRequestDialog } from "@/components/dashboard/customer/requests/detail/CancelRequestDialog";
import { RequestItemsSection } from "@/components/dashboard/customer/requests/detail/RequestItemsSection";
import { RequestRecyclingSection } from "@/components/dashboard/customer/requests/detail/RequestRecyclingSection";
import { RequestTimeline } from "@/components/dashboard/customer/requests/detail/RequestTimeline";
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
import { useRequestDetails } from "@/hooks/use-request-details";
import { getApiErrorMessage } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/payments";
import { requestsApi } from "@/lib/api/requests";
import { canCustomerCancelRequest } from "@/lib/request-details";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const primaryLinkClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function PaymentCancelledNotice() {
  return (
    <Alert className="rounded-md border-amber-500/30 bg-amber-50 text-amber-900">
      <Info aria-hidden="true" />
      <AlertTitle className="font-heading font-semibold">
        Checkout cancelled
      </AlertTitle>
      <AlertDescription className="font-sans text-amber-900/80">
        You cancelled Stripe Checkout, so this payment was not
        completed. If this request is still eligible for payment,
        select Pay Now to try again.
      </AlertDescription>
    </Alert>
  );
}

function RequestDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="space-y-6"
    >
      <span className="sr-only">Loading request details...</span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-3 w-40" />
            <div className="flex flex-wrap gap-4 pt-1">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-24 rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
            </div>
          </div>
          <Skeleton className="h-10 w-36 shrink-0 rounded-md" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
      >
        <div className="space-y-6">
          <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="mt-2 h-4 w-64 max-w-full" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 border-b border-border py-3 last:border-b-0"
                >
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="ml-auto h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="hidden h-4 w-16 sm:block" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
            <Skeleton className="h-6 w-36" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-40 max-w-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="mt-3 h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-4/5" />
          </div>
        </div>

        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
            >
              <Skeleton className="h-6 w-40" />
              <div className="mt-4 space-y-3">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-3/4 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RequestDetailsView({
  requestId,
  paymentCancelled = false,
}: {
  requestId: string;
  paymentCancelled?: boolean;
}) {
  const {
    request,
    setRequest,
    isLoading,
    error,
    notFound,
    retry,
  } = useRequestDetails(requestId);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(
    null
  );
  const cancelLockRef = useRef(false);

  const [isInitiatingPayment, setIsInitiatingPayment] =
    useState(false);
  const paymentLockRef = useRef(false);

  useEffect(() => {
    if (!paymentCancelled || typeof window === "undefined") {
      return;
    }

    const url = new URL(window.location.href);

    if (url.searchParams.get("payment") !== "cancelled") {
      return;
    }

    url.searchParams.delete("payment");

    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );

    toast.info("Checkout cancelled", {
      description:
        "Your payment was not completed. You can retry from this request when eligible.",
    });
  }, [paymentCancelled]);

  async function handleInitiatePayment() {
    if (!request || paymentLockRef.current) {
      return;
    }

    paymentLockRef.current = true;
    setIsInitiatingPayment(true);
    let redirectStarted = false;

    try {
      const payment = await paymentsApi.initiate(request._id);
      const checkoutUrl = payment.checkoutUrl;

      if (
        typeof checkoutUrl !== "string" ||
        checkoutUrl.trim().length === 0
      ) {
        throw new Error(
          "The payment session did not return a checkout URL. Please try again."
        );
      }

      redirectStarted = true;
      window.location.assign(checkoutUrl);
    } catch (paymentFailure) {
      redirectStarted = false;
      const message = getApiErrorMessage(
        paymentFailure,
        "We could not start your payment right now. Please try again."
      );

      toast.error("Could not start payment", {
        description: message,
      });
    } finally {
      if (!redirectStarted) {
        paymentLockRef.current = false;
        setIsInitiatingPayment(false);
      }
    }
  }

  function handleCancelOpenChange(open: boolean) {
    if (!open && isCancelling) {
      return;
    }

    setCancelOpen(open);

    if (!open) {
      setCancelError(null);
    }
  }

  async function handleConfirmCancel() {
    if (!request || cancelLockRef.current) {
      return;
    }

    cancelLockRef.current = true;
    setIsCancelling(true);
    setCancelError(null);

    try {
      const updated = await requestsApi.cancel(request._id);

      setRequest({
        ...updated,
        assignedOperator: request.assignedOperator,
      });
      setCancelOpen(false);
      toast.success("Request cancelled", {
        description: `Request ${
          request.requestNumber || "—"
        } has been cancelled.`,
      });
    } catch (cancelFailure) {
      const message = getApiErrorMessage(
        cancelFailure,
        "We could not cancel this request. Please try again."
      );

      setCancelError(message);
      toast.error("Could not cancel request", {
        description: message,
      });
    } finally {
      cancelLockRef.current = false;
      setIsCancelling(false);
    }
  }

  const cancellationNotice = paymentCancelled ? (
    <PaymentCancelledNotice />
  ) : null;

  if (isLoading) {
    return (
      <div className="mt-6 space-y-6">
        {cancellationNotice}
        <RequestDetailsSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mt-6 space-y-6">
        {cancellationNotice}
        <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
          <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10">
            <EmptyMedia
              variant="icon"
              className="rounded-md! bg-mint/30 text-forest"
            >
              <ClipboardList aria-hidden="true" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle className="font-heading text-base font-bold text-midnight">
                Request not found
              </EmptyTitle>
              <EmptyDescription>
                This collection request could not be found, or it
                does not belong to your account.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link
                href="/dashboard/requests"
                className={primaryLinkClasses}
              >
                <ArrowLeft
                  className="size-4"
                  aria-hidden="true"
                />
                Back to My Requests
              </Link>
            </EmptyContent>
          </Empty>
        </div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mt-6 space-y-6">
        {cancellationNotice}
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load request details
            </AlertTitle>
            <AlertDescription>
              {error ??
                "This request is unavailable right now. Please try again."}
            </AlertDescription>
          </Alert>

          <Button
            type="button"
            variant="outline"
            onClick={retry}
            className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const canCancel = canCustomerCancelRequest(request.status);
  const canPayNow =
    request.status === "AWAITING_PAYMENT" &&
    (request.paymentStatus === "UNPAID" ||
      request.paymentStatus === "FAILED");
  const operator = request.assignedOperator;
  const hasFinalFee =
    typeof request.finalFee === "number" &&
    Number.isFinite(request.finalFee);

  return (
    <div className="mt-6 space-y-6">
      {cancellationNotice}
      <section
        aria-labelledby="request-summary-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-forest"
              />
              Collection request
            </p>
            <h2
              id="request-summary-heading"
              className="mt-2 break-all font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
            >
              {request.requestNumber || "—"}
            </h2>
            <p className="mt-1 font-sans text-xs text-ink/55">
              Submitted {formatDateTime(request.createdAt)}
            </p>

            <div className="mt-4 flex flex-wrap gap-4">
              <div>
                <p className={labelClasses}>Collection Status</p>
                <div className="mt-1.5">
                  <RequestStatusBadge status={request.status} />
                </div>
              </div>
              <div>
                <p className={labelClasses}>Payment Status</p>
                <div className="mt-1.5">
                  <PaymentStatusBadge
                    status={request.paymentStatus}
                  />
                </div>
              </div>
            </div>
          </div>

          {canCancel ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCancelError(null);
                setCancelOpen(true);
              }}
              className="h-10 shrink-0 rounded-md border-destructive/30 bg-white px-4 font-heading text-sm font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10"
            >
              <XCircle className="size-4" aria-hidden="true" />
              Cancel Request
            </Button>
          ) : null}

          {canPayNow ? (
            <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-auto sm:items-end">
              <Button
                type="button"
                onClick={() => void handleInitiatePayment()}
                disabled={isInitiatingPayment}
                className="h-10 w-full rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
              >
                {isInitiatingPayment ? (
                  <>
                    <LoaderCircle
                      className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard
                      className="size-4"
                      aria-hidden="true"
                    />
                    Pay Now
                  </>
                )}
              </Button>
              <p className="font-sans text-[11px] leading-4 text-ink/50">
                Secure payment via Stripe Checkout
              </p>
            </div>
          ) : null}
        </div>

        {request.rejectionReason ? (
          <Alert
            variant="destructive"
            className="mt-4 rounded-md border-destructive/20 bg-destructive/5"
          >
            <AlertTitle className="font-heading font-semibold">
              Request rejected
            </AlertTitle>
            <AlertDescription>
              {request.rejectionReason}
            </AlertDescription>
          </Alert>
        ) : null}

        {request.description?.trim() ? (
          <div className="mt-4 border-t border-border pt-4">
            <p className={labelClasses}>Description</p>
            <p className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/70">
              {request.description.trim()}
            </p>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-6">
          <RequestItemsSection request={request} />

          <section
            aria-labelledby="pickup-details-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="pickup-details-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Pickup Details
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Where and when the collection is planned.
            </p>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className={labelClasses}>Pickup Address</dt>
                <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
                  {request.pickup.address?.trim() || "—"}
                  {request.pickup.areaNameSnapshot?.trim() ? (
                    <span className="mt-1 block font-sans text-xs text-ink/55">
                      Area: {request.pickup.areaNameSnapshot}
                    </span>
                  ) : null}
                </dd>
              </div>

              <div>
                <dt className={labelClasses}>
                  Preferred Pickup Date
                </dt>
                <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
                  {formatDate(request.pickup.preferredDate)}
                  {request.pickup.preferredTimeSlot
                    ? ` · ${request.pickup.preferredTimeSlot}`
                    : ""}
                </dd>
              </div>

              <div>
                <dt className={labelClasses}>
                  Scheduled Pickup Date
                </dt>
                <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
                  {request.pickup.scheduledDate
                    ? `${formatDate(
                        request.pickup.scheduledDate
                      )}${
                        request.pickup.scheduledTimeSlot
                          ? ` · ${request.pickup.scheduledTimeSlot}`
                          : ""
                      }`
                    : "Not scheduled yet"}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className={labelClasses}>
                  Additional Instructions
                </dt>
                <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
                  {request.pickup.instructions?.trim() ||
                    "No additional instructions provided."}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="collection-notes-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="collection-notes-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Collection Notes
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Notes recorded by the operator when the waste was
              collected.
            </p>

            <div className="mt-4">
              {request.collectionNotes?.trim() ? (
                <p className="whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
                  {request.collectionNotes.trim()}
                </p>
              ) : (
                <p className="rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-4 font-sans text-xs leading-5 text-ink/55">
                  No collection notes have been recorded yet.
                </p>
              )}

              {request.collectedAt ? (
                <p className="mt-3 font-sans text-xs text-ink/45">
                  Collected on {formatDateTime(request.collectedAt)}
                </p>
              ) : null}

              {request.collectionProofImageUrl ? (
                <div className="mt-4">
                  <p className={labelClasses}>
                    Collection Proof Image
                  </p>
                  <div className="relative mt-2 aspect-[16/10] w-full max-w-sm overflow-hidden rounded-md border border-border bg-slate-50">
                    <Image
                      src={request.collectionProofImageUrl}
                      alt="Collection proof"
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 360px"
                      className="object-cover"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <RequestRecyclingSection request={request} />
        </div>

        <div className="space-y-6">
          <section
            aria-labelledby="request-fees-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="request-fees-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Fees &amp; Payment
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Fees are calculated by GreenCycle from the saved category
              rates.
            </p>

            <dl className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-slate-50/60 px-3 py-2.5">
                <dt className={labelClasses}>
                  Estimated Collection Fee
                </dt>
                <dd className="font-heading text-sm font-semibold text-midnight tabular-nums">
                  {formatCurrency(request.estimatedFee)}
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-forest/20 bg-mint/20 px-3 py-2.5">
                <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
                  Final Collection Fee
                </dt>
                <dd className="font-heading text-sm font-bold text-forest tabular-nums">
                  {hasFinalFee
                    ? formatCurrency(request.finalFee)
                    : "Not calculated yet"}
                </dd>
              </div>
            </dl>

            <p className="mt-3 font-sans text-xs leading-5 text-ink/55">
              Final fee is calculated from the actual collected weight
              and saved category rates.
            </p>
          </section>

          <section
            aria-labelledby="assigned-operator-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="assigned-operator-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Assigned Operator
            </h2>

            {operator ? (
              <dl className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <UserRound
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>Operator Name</dt>
                    <dd className="mt-1 break-words font-heading text-sm font-semibold text-midnight">
                      {operator.name?.trim() || "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>
                      Phone Number
                    </dt>
                    <dd className="mt-1 break-words font-sans text-sm text-ink/75">
                      {operator.phone?.trim() || "Not available"}
                    </dd>
                  </div>
                </div>
              </dl>
            ) : request.assignedOperatorId ? (
              <p className="mt-3 rounded-md border border-border bg-slate-50 px-3 py-3 font-sans text-sm leading-6 text-ink/60">
                An operator has been assigned, but their contact details
                are currently unavailable.
              </p>
            ) : (
              <p className="mt-3 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-sm leading-6 text-ink/60">
                No operator has been assigned yet. An admin will assign
                an operator after reviewing your request.
              </p>
            )}
          </section>

          <RequestTimeline request={request} />
        </div>
      </div>

      <CancelRequestDialog
        open={cancelOpen}
        requestNumber={request.requestNumber}
        isCancelling={isCancelling}
        error={cancelError}
        onOpenChange={handleCancelOpenChange}
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  );
}
