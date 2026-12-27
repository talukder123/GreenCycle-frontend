"use client";

import Link from "next/link";
import {
  ArrowRight,
  CircleAlert,
  ClipboardList,
  Phone,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";
import { Pagination } from "@/components/Pagination";
import { RequestCategoryChips } from "@/components/requests/RequestCategoryChips";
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
import type {
  OperatorAssignedRequestItem,
  OperatorAssignedRequestListResult,
} from "@/lib/requests";
import {
  formatCount,
  formatDate,
  formatWeightKg,
  getRequestCategoryNames,
  getRequestEstimatedWeightKg,
} from "@/lib/requests";

const labelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const detailsLinkClasses =
  "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function customerName(request: OperatorAssignedRequestItem): string {
  return (
    request.customer?.name?.trim() ||
    "Customer details unavailable"
  );
}

function customerPhone(request: OperatorAssignedRequestItem): string {
  return request.customer?.phone?.trim() || "";
}

function DetailsLink({
  requestId,
  requestNumber,
}: {
  requestId: string;
  requestNumber: string;
}) {
  return (
    <Link
      href={`/operator/requests/${encodeURIComponent(requestId)}`}
      className={detailsLinkClasses}
    >
      View Details
      <ArrowRight className="size-3.5" aria-hidden="true" />
      <span className="sr-only"> for {requestNumber}</span>
    </Link>
  );
}

function RequestListSkeleton() {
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

          <div className="mt-4 space-y-2 rounded-md border border-border bg-slate-50/60 p-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-24" />
          </div>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>

          <Skeleton className="mt-4 h-9 w-full rounded-md" />
        </li>
      ))}
    </ul>
  );
}

function RequestListError({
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
            Could not load assigned requests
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
        <ClipboardList aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          No assigned requests yet
        </EmptyTitle>
        <EmptyDescription>
          Collection requests assigned to you by an admin will
          appear here.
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
          No matching assigned requests
        </EmptyTitle>
        <EmptyDescription>
          No assigned requests match your current search or status
          filter. Try a different request number or clear the
          filters.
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

function RequestCard({
  request,
}: {
  request: OperatorAssignedRequestItem;
}) {
  const categoryNames = getRequestCategoryNames(request);
  const preferredDate = request.pickup?.preferredDate;
  const preferredTimeSlot = request.pickup?.preferredTimeSlot;
  const address = request.pickup?.address?.trim();
  const areaName = request.pickup?.areaNameSnapshot?.trim();
  const name = customerName(request);
  const phone = customerPhone(request);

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
          <p className={labelClasses}>Current Status</p>
          <RequestStatusBadge status={request.status} />
        </div>
      </div>

      <div className="mt-4 rounded-md border border-border bg-slate-50/60 p-3">
        <p className={labelClasses}>Customer</p>
        <p className="mt-1 flex items-start gap-1.5 font-heading text-sm font-semibold text-midnight">
          <UserRound
            className="mt-0.5 size-4 shrink-0 text-forest"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">{name}</span>
        </p>
        {phone ? (
          <p className="mt-1.5 flex items-center gap-1.5 font-sans text-xs text-ink/65">
            <Phone
              className="size-3.5 shrink-0 text-forest"
              aria-hidden="true"
            />
            <span className="break-words">{phone}</span>
          </p>
        ) : (
          <p className="mt-1.5 font-sans text-xs text-ink/45">
            Phone not available
          </p>
        )}
      </div>

      <dl className="mt-4 flex-1 space-y-3">
        <div>
          <dt className={labelClasses}>Pickup Address</dt>
          <dd className="mt-1 whitespace-pre-line break-words font-sans text-sm leading-5 text-ink/75">
            {address || "—"}
            {areaName ? (
              <span className="mt-0.5 block text-[11px] text-ink/45">
                Area: {areaName}
              </span>
            ) : null}
          </dd>
        </div>

        <div>
          <dt className={labelClasses}>Waste Categories</dt>
          <dd className="mt-1.5">
            <RequestCategoryChips
              names={categoryNames}
              maxVisible={3}
            />
          </dd>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <dt className={labelClasses}>
              Preferred Pickup Date
            </dt>
            <dd className="mt-1 font-sans text-xs leading-5 text-ink/75 sm:text-sm">
              {formatDate(preferredDate)}
              {preferredTimeSlot ? (
                <span className="block text-[11px] text-ink/45">
                  {preferredTimeSlot}
                </span>
              ) : null}
            </dd>
          </div>

          <div>
            <dt className={labelClasses}>
              Estimated Total Weight
            </dt>
            <dd className="mt-1 font-heading text-sm font-semibold text-ink tabular-nums">
              {formatWeightKg(
                getRequestEstimatedWeightKg(request)
              )}
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-4 pt-1">
        <DetailsLink
          requestId={request._id}
          requestNumber={request.requestNumber}
        />
      </div>
    </article>
  );
}

export function OperatorRequestListCard({
  isLoading,
  error,
  result,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onPageChange,
  onPageSizeChange,
}: {
  isLoading: boolean;
  error: string | null;
  result: OperatorAssignedRequestListResult | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}) {
  const requests = result?.items ?? [];

  return (
    <section
      aria-labelledby="operator-request-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="operator-request-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            My Assigned Requests
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Collection requests assigned to you, ordered newest
            first.
          </p>
        </div>

        {isLoading ? (
          <Skeleton
            aria-hidden="true"
            className="h-6 w-20 rounded-md"
          />
        ) : result && result.totalItems > 0 ? (
          <span className="inline-flex h-6 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            {formatCount(result.totalItems)}{" "}
            {hasActiveFilters ? "found" : "total"}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <>
          <span role="status" className="sr-only">
            Loading assigned requests...
          </span>
          <RequestListSkeleton />
        </>
      ) : error ? (
        <RequestListError message={error} onRetry={onRetry} />
      ) : !result || result.totalItems === 0 ? (
        hasActiveFilters ? (
          <NoResultsEmpty onClearFilters={onClearFilters} />
        ) : (
          <NoRequestsEmpty />
        )
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 lg:grid-cols-3">
            {requests.map((request) => (
              <li key={request._id} className="min-w-0">
                <RequestCard request={request} />
              </li>
            ))}
          </ul>

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.totalItems}
            limit={result.limit}
            itemLabel="requests"
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            disabled={isLoading}
          />
        </>
      )}
    </section>
  );
}
