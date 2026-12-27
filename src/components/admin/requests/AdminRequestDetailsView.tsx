"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  LoaderCircle,
  Mail,
  Phone,
  RefreshCw,
  Truck,
  UserPlus,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AssignOperatorDialog } from "@/components/admin/requests/AssignOperatorDialog";
import { RejectRequestDialog } from "@/components/admin/requests/RejectRequestDialog";
import { AdminRequestItemsSection } from "@/components/admin/requests/AdminRequestItemsSection";
import { RequestRecyclingSection } from "@/components/dashboard/customer/requests/detail/RequestRecyclingSection";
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
import { useActiveOperators } from "@/hooks/use-active-operators";
import { useAdminRequestDetails } from "@/hooks/use-admin-request-details";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  formatPaymentAmount,
  formatPaymentProvider,
} from "@/lib/payments";
import { requestsApi } from "@/lib/api/requests";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const primaryLinkClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function AdminRequestDetailsSkeleton() {
  return (
    <div aria-busy="true" className="mt-6 space-y-6">
      <span className="sr-only">Loading request details...</span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-3 w-44" />
            <div className="flex gap-4 pt-1">
              <Skeleton className="h-6 w-24 rounded-md" />
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            <Skeleton className="h-10 w-full rounded-md sm:w-40" />
            <Skeleton className="h-10 w-full rounded-md sm:w-40" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
      >
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
            >
              <Skeleton className="h-6 w-44" />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((__, itemIndex) => (
                  <div key={itemIndex} className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-40 max-w-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, index) => (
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

export function AdminRequestDetailsView({
  requestId,
}: {
  requestId: string;
}) {
  const {
    request,
    isLoading,
    isRefreshing,
    error,
    notFound,
    retry,
    refresh,
  } = useAdminRequestDetails(requestId);
  const {
    operators,
    isLoading: operatorsLoading,
    error: operatorsError,
    retry: retryOperators,
  } = useActiveOperators();

  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(
    null
  );
  const [rejectError, setRejectError] = useState<string | null>(
    null
  );
  const [isMutating, setIsMutating] = useState(false);
  const actionLockRef = useRef(false);

  const isBusy = isMutating || isRefreshing;

  function openAssignDialog() {
    if (!request || isBusy) return;
    setAssignError(null);
    setAssignDialogOpen(true);
  }

  function openRejectDialog() {
    if (!request || isBusy) return;
    setRejectError(null);
    setRejectDialogOpen(true);
  }

  function handleAssignOpenChange(open: boolean) {
    if (!open && isMutating) return;
    if (!open) {
      setAssignDialogOpen(false);
      setAssignError(null);
    }
  }

  function handleRejectOpenChange(open: boolean) {
    if (!open && isMutating) return;
    if (!open) {
      setRejectDialogOpen(false);
      setRejectError(null);
    }
  }

  async function handleApprove(operatorId: string) {
    if (!request || actionLockRef.current) return;

    actionLockRef.current = true;
    setIsMutating(true);
    setAssignError(null);

    try {
      await requestsApi.approve(request._id, operatorId);
      setAssignDialogOpen(false);
      toast.success("Request approved and operator assigned", {
        description:
          "Persistent in-app notifications were created for the customer and assigned operator.",
      });
      refresh();
    } catch (actionFailure) {
      const message = getApiErrorMessage(
        actionFailure,
        "We could not approve this request. Please try again."
      );

      setAssignError(message);
      toast.error("Could not approve request", {
        description: message,
      });
    } finally {
      actionLockRef.current = false;
      setIsMutating(false);
    }
  }

  async function handleReassign(operatorId: string) {
    if (!request || actionLockRef.current) return;

    actionLockRef.current = true;
    setIsMutating(true);
    setAssignError(null);
    const wasAssigned = Boolean(request.assignedOperatorId);

    try {
      await requestsApi.assignOperator(request._id, operatorId);
      setAssignDialogOpen(false);
      toast.success(
        wasAssigned ? "Operator reassigned" : "Operator assigned",
        {
          description:
            "Persistent in-app notifications were created for the customer and newly assigned operator.",
        }
      );
      refresh();
    } catch (actionFailure) {
      const message = getApiErrorMessage(
        actionFailure,
        "We could not update the assigned operator. Please try again."
      );

      setAssignError(message);
      toast.error(
        wasAssigned
          ? "Could not reassign operator"
          : "Could not assign operator",
        { description: message }
      );
    } finally {
      actionLockRef.current = false;
      setIsMutating(false);
    }
  }

  async function handleReject(rejectionReason: string) {
    if (!request || actionLockRef.current) return;

    actionLockRef.current = true;
    setIsMutating(true);
    setRejectError(null);

    try {
      await requestsApi.reject(request._id, rejectionReason);
      setRejectDialogOpen(false);
      toast.success("Request rejected", {
        description:
          "A persistent in-app notification was created for the customer with the rejection reason.",
      });
      refresh();
    } catch (actionFailure) {
      const message = getApiErrorMessage(
        actionFailure,
        "We could not reject this request. Please try again."
      );

      setRejectError(message);
      toast.error("Could not reject request", {
        description: message,
      });
    } finally {
      actionLockRef.current = false;
      setIsMutating(false);
    }
  }

  if (isLoading) {
    return <AdminRequestDetailsSkeleton />;
  }

  if (notFound) {
    return (
      <div className="mt-6 rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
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
              This collection request could not be found. It may no
              longer exist.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/admin/requests"
              className={primaryLinkClasses}
            >
              <ArrowLeft
                className="size-4"
                aria-hidden="true"
              />
              Back to Requests
            </Link>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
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

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={retry}
            className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
          >
            <RefreshCw
              className="size-4"
              aria-hidden="true"
            />
            Try again
          </Button>
          <Link
            href="/admin/requests"
            className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-deep-green/15 bg-white px-2.5 font-heading text-sm font-semibold text-ink transition-colors hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  const canApprove = request.status === "REQUESTED";
  const canReject = request.status === "REQUESTED";
  const canReassign =
    request.status === "APPROVED" ||
    request.status === "SCHEDULED";
  const hasAssignedOperator =
    typeof request.assignedOperatorId === "string" &&
    request.assignedOperatorId.trim().length > 0;
  const operator = request.assignedOperator;
  const customer = request.customer;
  const payment = request.payment;
  const hasFinalFee =
    typeof request.finalFee === "number" &&
    Number.isFinite(request.finalFee);

  return (
    <div
      className="mt-6 space-y-6"
      aria-busy={isRefreshing}
    >
      <section
        aria-labelledby="admin-request-summary-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-forest"
              />
              Collection request
            </p>
            <h2
              id="admin-request-summary-heading"
              className="mt-2 break-all font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
            >
              {request.requestNumber || "—"}
            </h2>
            <p className="mt-1 font-sans text-xs text-ink/55">
              Created {formatDateTime(request.createdAt)}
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

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto lg:items-end">
            {canApprove ? (
              <>
                <Button
                  type="button"
                  onClick={openAssignDialog}
                  disabled={isBusy}
                  className="h-10 w-full rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
                >
                  <CheckCircle2
                    className="size-4"
                    aria-hidden="true"
                  />
                  Approve &amp; Assign
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={openRejectDialog}
                  disabled={isBusy}
                  className="h-10 w-full rounded-md border-destructive/30 bg-white px-4 font-heading text-sm font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 disabled:opacity-60 sm:w-auto"
                >
                  <XCircle
                    className="size-4"
                    aria-hidden="true"
                  />
                  Reject Request
                </Button>
              </>
            ) : null}

            {canReassign ? (
              <Button
                type="button"
                onClick={openAssignDialog}
                disabled={isBusy}
                className="h-10 w-full rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
              >
                <UserPlus
                  className="size-4"
                  aria-hidden="true"
                />
                {hasAssignedOperator
                  ? "Reassign Operator"
                  : "Assign Operator"}
              </Button>
            ) : null}
          </div>
        </div>

        {isRefreshing ? (
          <p
            role="status"
            className="mt-3 inline-flex items-center gap-2 font-sans text-xs text-ink/55"
          >
            <LoaderCircle
              className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Refreshing request details...
          </p>
        ) : null}

        {request.rejectionReason ? (
          <Alert
            variant="destructive"
            className="mt-4 rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Rejection reason
            </AlertTitle>
            <AlertDescription className="break-words whitespace-pre-line">
              {request.rejectionReason}
            </AlertDescription>
          </Alert>
        ) : null}

        {request.description?.trim() ? (
          <div className="mt-4 border-t border-border pt-4">
            <p className={labelClasses}>Customer Description</p>
            <p className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/70">
              {request.description.trim()}
            </p>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-6">
          <section
            aria-labelledby="admin-customer-info-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-customer-info-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Customer Information
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Contact details for the customer who submitted this
              request.
            </p>

            {customer ? (
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <UserRound
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>Customer Name</dt>
                    <dd className="mt-1 break-words font-heading text-sm font-semibold text-midnight">
                      {customer.name?.trim() || "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>
                      Email Address
                    </dt>
                    <dd className="mt-1 break-all font-sans text-sm text-ink/75">
                      {customer.email?.trim() || "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>
                      Phone Number
                    </dt>
                    <dd className="mt-1 break-words font-sans text-sm text-ink/75">
                      {customer.phone?.trim() || "—"}
                    </dd>
                  </div>
                </div>
              </dl>
            ) : (
              <p className="mt-3 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-sm leading-6 text-ink/60">
                Customer contact information is unavailable for this
                request.
              </p>
            )}
          </section>

          <AdminRequestItemsSection request={request} />

          <section
            aria-labelledby="admin-pickup-details-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-pickup-details-heading"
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
                </dd>
              </div>

              <div>
                <dt className={labelClasses}>Service Area</dt>
                <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
                  {request.pickup.areaNameSnapshot?.trim() ||
                    "—"}
                </dd>
              </div>

              <div>
                <dt className={labelClasses}>
                  Preferred Pickup Date
                </dt>
                <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
                  {formatDate(
                    request.pickup.preferredDate
                  )}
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
            aria-labelledby="admin-collection-details-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-collection-details-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Collection Details
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Actual collection timestamp, notes, and proof image
              recorded by the assigned operator.
            </p>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className={labelClasses}>Collected At</dt>
                <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
                  {request.collectedAt
                    ? formatDateTime(request.collectedAt)
                    : "Not collected yet"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className={labelClasses}>
                  Collection Notes
                </dt>
                <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
                  {request.collectionNotes?.trim() ||
                    "No collection notes have been recorded yet."}
                </dd>
              </div>
            </dl>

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
          </section>

          <RequestRecyclingSection request={request} />
        </div>

        <div className="space-y-6">
          <section
            aria-labelledby="admin-request-fees-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-request-fees-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Fees &amp; Payment
            </h2>
            <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
              Server-calculated fees and recorded payment
              information.
            </p>

            <dl className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-slate-50/60 px-3 py-2.5">
                <dt className={labelClasses}>
                  Estimated Fee
                </dt>
                <dd className="font-heading text-sm font-semibold text-midnight tabular-nums">
                  {formatCurrency(request.estimatedFee)}
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-forest/20 bg-mint/20 px-3 py-2.5">
                <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
                  Final Fee
                </dt>
                <dd className="font-heading text-sm font-bold text-forest tabular-nums">
                  {hasFinalFee
                    ? formatCurrency(request.finalFee)
                    : "Not calculated yet"}
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-white px-3 py-2.5">
                <dt className={labelClasses}>Payment Status</dt>
                <dd>
                  <PaymentStatusBadge
                    status={request.paymentStatus}
                  />
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-white px-3 py-2.5">
                <dt className={labelClasses}>Paid At</dt>
                <dd className="font-sans text-sm text-ink/75">
                  {request.paidAt
                    ? formatDateTime(request.paidAt)
                    : "Not paid yet"}
                </dd>
              </div>
            </dl>

            <div className="mt-4 border-t border-border pt-4">
              <p className={labelClasses}>
                Payment Transaction
              </p>
              {payment ? (
                <dl className="mt-2 space-y-2.5 rounded-md border border-border bg-slate-50/60 p-3">
                  <div>
                    <dt className={labelClasses}>
                      Transaction ID
                    </dt>
                    <dd className="mt-1 break-all font-mono text-[11px] leading-5 text-ink/75">
                      {payment.paymentId || "—"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className={labelClasses}>Amount</dt>
                    <dd className="font-heading text-sm font-semibold text-forest tabular-nums">
                      {formatPaymentAmount(
                        payment.amountMinor
                      )}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className={labelClasses}>Provider</dt>
                    <dd className="font-sans text-xs text-ink/75">
                      {formatPaymentProvider(payment.provider)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className={labelClasses}>
                      Transaction Status
                    </dt>
                    <dd>
                      <PaymentStatusBadge
                        status={payment.status}
                      />
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className={labelClasses}>
                      Verified At
                    </dt>
                    <dd className="font-sans text-xs text-ink/75">
                      {payment.verifiedAt
                        ? formatDateTime(payment.verifiedAt)
                        : "Not verified yet"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className={labelClasses}>
                      Initiated At
                    </dt>
                    <dd className="font-sans text-xs text-ink/75">
                      {formatDateTime(payment.createdAt)}
                    </dd>
                  </div>
                  {payment.failureReason?.trim() ? (
                    <div>
                      <dt className={labelClasses}>
                        Failure Reason
                      </dt>
                      <dd className="mt-1 break-words font-sans text-xs leading-5 text-destructive">
                        {payment.failureReason.trim()}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="mt-2 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-xs leading-5 text-ink/55">
                  No payment transaction has been initiated for this
                  request yet.
                </p>
              )}
            </div>
          </section>

          <section
            aria-labelledby="admin-assigned-operator-heading"
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-assigned-operator-heading"
              className="font-heading text-lg font-bold tracking-tight text-midnight"
            >
              Assigned Operator
            </h2>

            {operator ? (
              <dl className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <Truck
                    className="mt-0.5 size-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className={labelClasses}>
                      Operator Name
                    </dt>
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
            ) : hasAssignedOperator ? (
              <p className="mt-3 rounded-md border border-border bg-slate-50 px-3 py-3 font-sans text-sm leading-6 text-ink/60">
                An operator has been assigned, but contact details
                are currently unavailable.
              </p>
            ) : (
              <p className="mt-3 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-sm leading-6 text-ink/60">
                No operator has been assigned yet. Approve this
                request with an active operator to assign it.
              </p>
            )}
          </section>
        </div>
      </div>

      {assignDialogOpen && (canApprove || canReassign) ? (
        <AssignOperatorDialog
          mode={canApprove ? "approve" : "reassign"}
          requestNumber={request.requestNumber}
          currentOperatorId={request.assignedOperatorId}
          operators={operators}
          isLoadingOperators={operatorsLoading}
          operatorsError={operatorsError}
          onRetryOperators={retryOperators}
          pending={isMutating}
          error={assignError}
          onOpenChange={handleAssignOpenChange}
          onConfirm={(operatorId) => {
            if (canApprove) {
              void handleApprove(operatorId);
            } else {
              void handleReassign(operatorId);
            }
          }}
        />
      ) : null}

      {rejectDialogOpen && canReject ? (
        <RejectRequestDialog
          requestNumber={request.requestNumber}
          pending={isMutating}
          error={rejectError}
          onOpenChange={handleRejectOpenChange}
          onConfirm={(rejectionReason) =>
            void handleReject(rejectionReason)
          }
        />
      ) : null}
    </div>
  );
}
