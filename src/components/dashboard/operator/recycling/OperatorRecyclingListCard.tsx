"use client";

import {
  ArrowRight,
  CircleAlert,
  Recycle,
  RefreshCw,
  Search,
} from "lucide-react";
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
import {
  getProcessingStatusMeta,
  getRecyclingProgress,
  type OperatorRecyclingRequestItem,
} from "@/lib/recycling";
import {
  formatCount,
  formatDate,
  getRequestPickupDate,
} from "@/lib/requests";

const labelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const detailsButtonClasses =
  "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none";

function ProcessingStatusBadge({
  status,
}: {
  status: "PROCESSED" | "PENDING";
}) {
  const meta = getProcessingStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] ${meta.badgeClass}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${meta.dotClass}`}
      />
      {meta.label}
    </span>
  );
}

function RecyclingCard({
  request,
  onOpen,
}: {
  request: OperatorRecyclingRequestItem;
  onOpen: (request: OperatorRecyclingRequestItem) => void;
}) {
  const progress = getRecyclingProgress(request.items);
  const pickup = getRequestPickupDate(request);
  const customerName =
    request.customer?.name?.trim() ||
    "Customer information unavailable";
  const progressPercent =
    progress.total > 0
      ? Math.round((progress.processed / progress.total) * 100)
      : 0;
  const status: "PROCESSED" | "PENDING" =
    progress.allProcessed ? "PROCESSED" : "PENDING";

  return (
    <article className="flex h-full min-w-0 flex-col rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={labelClasses}>Request Number</p>
          <p
            title={request.requestNumber}
            className="mt-1 break-all font-heading text-sm font-semibold text-midnight"
          >
            {request.requestNumber}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className={labelClasses}>Request Status</p>
          <RequestStatusBadge status={request.status} />
        </div>
      </div>

      <dl className="mt-4 flex-1 space-y-3">
        <div>
          <dt className={labelClasses}>Customer</dt>
          <dd className="mt-1 break-words font-heading text-sm font-semibold text-midnight">
            {customerName}
          </dd>
        </div>

        <div>
          <dt className={labelClasses}>Pickup Date</dt>
          <dd className="mt-1 font-sans text-sm leading-5 text-ink/75">
            {formatDate(pickup.date)}
            <span className="block text-[11px] text-ink/45">
              {pickup.source} pickup date
            </span>
          </dd>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <dt className={labelClasses}>Processing Progress</dt>
            <dd className="mt-0">
              <ProcessingStatusBadge status={status} />
            </dd>
          </div>
          <dd className="mt-2">
            <div className="flex items-center justify-between gap-2 font-sans text-xs text-ink/65">
              <span>
                <strong className="font-heading font-semibold text-midnight">
                  {formatCount(progress.processed)}
                </strong>{" "}
                of {formatCount(progress.total)} categories processed
              </span>
              <span className="font-heading font-semibold text-midnight tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`Recycling progress for ${request.requestNumber}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              className="mt-2 h-2 w-full overflow-hidden rounded-sm bg-slate-100"
            >
              <div
                className="h-full rounded-sm bg-forest motion-safe:transition-[width] motion-safe:duration-300 motion-reduce:transition-none"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </dd>
        </div>
      </dl>

      <div className="mt-4 pt-1">
        <button
          type="button"
          onClick={() => onOpen(request)}
          className={detailsButtonClasses}
        >
          View Recycling Details
          <ArrowRight className="size-3.5" aria-hidden="true" />
          <span className="sr-only">
            {" "}
            for {request.requestNumber}
          </span>
        </button>
      </div>
    </article>
  );
}

function RecyclingListSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <li
          key={index}
          className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-2 w-full rounded-sm" />
            </div>
          </div>
          <Skeleton className="mt-4 h-9 w-full rounded-md" />
        </li>
      ))}
    </ul>
  );
}

function RecyclingListError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="border-t border-border p-5">
      <div className="rounded-lg border border-destructive/20 bg-white p-5">
        <Alert
          variant="destructive"
          className="rounded-md border-destructive/20 bg-destructive/5"
        >
          <CircleAlert />
          <AlertTitle className="font-heading font-semibold">
            Could not load recycling requests
          </AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>

        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}

function NoRequestsEmpty() {
  return (
    <Empty className="m-4 rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10 sm:m-5">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        <Recycle aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          No paid recycling requests yet
        </EmptyTitle>
        <EmptyDescription>
          Paid requests assigned to you will appear here once
          customer payment is verified.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function NoResultsEmpty({
  onClearFilters,
}: {
  onClearFilters: () => void;
}) {
  return (
    <Empty className="m-4 rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10 sm:m-5">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        <Search aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          No matching recycling requests
        </EmptyTitle>
        <EmptyDescription>
          No recycling requests match your current search or
          processing status filter. Try a different request number,
          customer name, or clear the filters.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          type="button"
          variant="outline"
          onClick={onClearFilters}
          className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
        >
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function OperatorRecyclingListCard({
  isLoading,
  error,
  requests,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onOpen,
}: {
  isLoading: boolean;
  error: string | null;
  requests: OperatorRecyclingRequestItem[];
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onOpen: (request: OperatorRecyclingRequestItem) => void;
}) {
  return (
    <section
      aria-labelledby="operator-recycling-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="operator-recycling-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Paid Recycling Requests
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Successfully paid requests assigned to you that are
            ready for waste sorting and recycling.
          </p>
        </div>

        {isLoading ? (
          <Skeleton
            aria-hidden="true"
            className="h-6 w-20 rounded-md"
          />
        ) : requests.length > 0 ? (
          <span className="inline-flex h-6 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            {formatCount(requests.length)}{" "}
            {hasActiveFilters ? "found" : "total"}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <>
          <span role="status" className="sr-only">
            Loading recycling requests...
          </span>
          <RecyclingListSkeleton />
        </>
      ) : error ? (
        <RecyclingListError message={error} onRetry={onRetry} />
      ) : requests.length === 0 ? (
        hasActiveFilters ? (
          <NoResultsEmpty onClearFilters={onClearFilters} />
        ) : (
          <NoRequestsEmpty />
        )
      ) : (
        <ul className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 lg:grid-cols-3">
          {requests.map((request) => (
            <li key={request._id} className="min-w-0">
              <RecyclingCard
                request={request}
                onOpen={onOpen}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
