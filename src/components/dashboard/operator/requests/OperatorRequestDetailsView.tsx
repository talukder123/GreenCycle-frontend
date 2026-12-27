"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CircleAlert,
  ClipboardList,
  ImageIcon,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { AdminRequestItemsSection } from "@/components/admin/requests/AdminRequestItemsSection";
import { RequestTimeline } from "@/components/dashboard/customer/requests/detail/RequestTimeline";
import { OperatorCollectionFormCard } from "@/components/dashboard/operator/requests/OperatorCollectionFormCard";
import { OperatorPickupScheduleCard } from "@/components/dashboard/operator/requests/OperatorPickupScheduleCard";
import {
  OperatorFinalFeeCard,
  OperatorRecordedCollectionCard,
} from "@/components/dashboard/operator/requests/OperatorRecordSections";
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
import { useOperatorRequestDetails } from "@/hooks/use-operator-request-details";
import {
  formatDate,
  formatDateTime,
  type CollectionRequest,
  type RequestDetails,
  type RequestStatus,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const primaryLinkClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function getReadOnlyStatusMessage(status: RequestStatus): string {
  switch (status) {
    case "REQUESTED":
      return "This request has not been approved for operator work yet. Scheduling and collection actions are unavailable.";
    case "REJECTED":
      return "This request was rejected and is read-only for the assigned operator.";
    case "CANCELLED":
      return "This request was cancelled and is read-only for the assigned operator.";
    case "COLLECTED":
      return "Waste collection has been recorded and scheduling or collection entry is closed. Collection details are shown below.";
    case "AWAITING_PAYMENT":
      return "Waste collection has been recorded and the request is awaiting customer payment. Scheduling and collection entry are closed.";
    case "PAID":
      return "Payment has been confirmed. Collection and payment details are read-only.";
    case "COMPLETED":
      return "This request has been completed. All request details are read-only.";
    default:
      return "This request is read-only in its current status.";
  }
}

function OperatorRequestDetailsSkeleton() {
  return (
    <div aria-busy="true" className="mt-6 space-y-6">
      <span className="sr-only">Loading request details...</span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-3 w-44" />
          <div className="flex gap-4 pt-1">
            <Skeleton className="h-6 w-24 rounded-md" />
            <Skeleton className="h-6 w-20 rounded-md" />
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

function PickupDetailsCard({
  request,
}: {
  request: RequestDetails;
}) {
  const pickup = request.pickup;

  return (
    <section
      aria-labelledby="operator-pickup-details-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-pickup-details-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Pickup Details
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Pickup location, schedule, and customer notes.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
        >
          <MapPin className="size-5" />
        </span>
      </div>

      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className={labelClasses}>Pickup Address</dt>
          <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
            {pickup?.address?.trim() || "—"}
            {pickup?.areaNameSnapshot?.trim() ? (
              <span className="mt-1 block font-sans text-xs text-ink/55">
                Area: {pickup.areaNameSnapshot}
              </span>
            ) : null}
          </dd>
        </div>

        <div>
          <dt className={labelClasses}>Preferred Pickup Date</dt>
          <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
            {formatDate(pickup?.preferredDate)}
            {pickup?.preferredTimeSlot
              ? ` · ${pickup.preferredTimeSlot}`
              : ""}
          </dd>
        </div>

        <div>
          <dt className={labelClasses}>Confirmed Pickup Schedule</dt>
          <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
            {pickup?.scheduledDate
              ? `${formatDate(pickup.scheduledDate)}${
                  pickup.scheduledTimeSlot
                    ? ` · ${pickup.scheduledTimeSlot}`
                    : ""
                }`
              : "Not scheduled yet"}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className={labelClasses}>
            Customer Instructions
          </dt>
          <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
            {pickup?.instructions?.trim() ||
              "No additional instructions were provided."}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className={labelClasses}>Description</dt>
          <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
            {request.description?.trim() ||
              "No description was provided."}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function CustomerWasteImageCard({
  request,
}: {
  request: RequestDetails;
}) {
  return (
    <section
      aria-labelledby="operator-waste-image-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-waste-image-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Customer Waste Image
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Image uploaded by the customer with their request.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-midnight"
        >
          <ImageIcon className="size-5" />
        </span>
      </div>

      {request.wasteImageUrl ? (
        <div className="relative mt-4 aspect-[16/10] w-full max-w-md overflow-hidden rounded-md border border-border bg-slate-50">
          <Image
            src={request.wasteImageUrl}
            alt="Customer uploaded waste image"
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 448px"
            className="object-cover"
          />
        </div>
      ) : (
        <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-5 font-sans text-sm leading-6 text-ink/55">
          No waste image was uploaded by the customer.
        </p>
      )}
    </section>
  );
}

function CustomerInformationCard({
  request,
}: {
  request: RequestDetails;
}) {
  const customerName = request.customer?.name?.trim() ?? "";
  const customerPhone = request.customer?.phone?.trim() ?? "";
  const hasCustomerInfo = Boolean(customerName || customerPhone);

  return (
    <section
      aria-labelledby="operator-customer-info-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2
        id="operator-customer-info-heading"
        className="font-heading text-lg font-bold tracking-tight text-midnight"
      >
        Customer Information
      </h2>
      <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
        Customer contact details for this assigned request.
      </p>

      {hasCustomerInfo ? (
        <dl className="mt-4 space-y-3">
          <div>
            <dt className={labelClasses}>Customer Name</dt>
            <dd className="mt-1 break-words font-heading text-sm font-semibold text-midnight">
              {customerName || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className={labelClasses}>Customer Phone</dt>
            <dd className="mt-1 break-words font-sans text-sm text-ink/75">
              {customerPhone || "Not provided"}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-4 font-sans text-sm leading-6 text-ink/60">
          Customer information is currently unavailable.
        </p>
      )}
    </section>
  );
}

export function OperatorRequestDetailsView({
  requestId,
}: {
  requestId: string;
}) {
  const {
    request,
    setRequest,
    isLoading,
    isRefreshing,
    error,
    notFound,
    retry,
    refresh,
  } = useOperatorRequestDetails(requestId);

  function handleRequestUpdated(
    updated: CollectionRequest,
    refreshAfter: boolean
  ) {
    setRequest((current) => {
      if (current) {
        return {
          ...current,
          ...updated,
          assignedOperator: current.assignedOperator ?? null,
        };
      }

      return {
        ...updated,
        assignedOperator: null,
      };
    });

    if (refreshAfter) {
      refresh();
    }
  }

  if (isLoading) {
    return <OperatorRequestDetailsSkeleton />;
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
              Assigned request not found
            </EmptyTitle>
            <EmptyDescription>
              This collection request does not exist or is not
              assigned to your operator account.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/operator/requests"
              className={primaryLinkClasses}
            >
              <ArrowLeft
                className="size-4"
                aria-hidden="true"
              />
              Back to My Assigned Requests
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
            href="/operator/requests"
            className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-deep-green/15 bg-white px-2.5 font-heading text-sm font-semibold text-ink transition-colors hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back to My Assigned Requests
          </Link>
        </div>
      </div>
    );
  }

  const items = Array.isArray(request.items) ? request.items : [];
  const hasActualWeights = items.some(
    (item) =>
      typeof item.actualWeightKg === "number" &&
      Number.isFinite(item.actualWeightKg)
  );
  const canSchedule = request.status === "APPROVED";
  const canRecordCollection = request.status === "SCHEDULED";
  const showRecordedCollection =
    request.status === "COLLECTED" ||
    request.status === "AWAITING_PAYMENT" ||
    request.status === "PAID" ||
    request.status === "COMPLETED" ||
    hasActualWeights ||
    Boolean(request.collectedAt) ||
    Boolean(request.collectionNotes?.trim()) ||
    Boolean(request.collectionProofImageUrl);

  return (
    <div
      className="mt-6 space-y-6"
      aria-busy={isRefreshing}
    >
      <section
        aria-labelledby="operator-request-summary-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-forest"
            />
            Assigned request
          </p>
          <h2
            id="operator-request-summary-heading"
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
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-6">
          <AdminRequestItemsSection request={request} />

          <PickupDetailsCard request={request} />

          <CustomerWasteImageCard request={request} />

          {canSchedule ? (
            <OperatorPickupScheduleCard
              request={request}
              onSaved={handleRequestUpdated}
            />
          ) : canRecordCollection ? (
            <OperatorCollectionFormCard
              request={request}
              onSaved={handleRequestUpdated}
            />
          ) : (
            <section
              aria-labelledby="operator-request-actions-heading"
              className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="operator-request-actions-heading"
                className="font-heading text-lg font-bold tracking-tight text-midnight"
              >
                Request Actions
              </h2>
              <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
                Available operator actions depend on the current
                request status.
              </p>
              <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-4 font-sans text-sm leading-6 text-ink/65">
                {getReadOnlyStatusMessage(request.status)}
              </p>
            </section>
          )}

          {showRecordedCollection ? (
            <OperatorRecordedCollectionCard request={request} />
          ) : null}
        </div>

        <div className="space-y-6">
          <CustomerInformationCard request={request} />
          <OperatorFinalFeeCard request={request} />
          <RequestTimeline request={request} />
        </div>
      </div>
    </div>
  );
}
