"use client";

import {
  CircleAlert,
  ClipboardList,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { RequestCategoryChips } from "@/components/requests/RequestCategoryChips";
import { RequestPagination } from "@/components/requests/RequestPagination";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

const tableHeadClass =
  "h-11 px-3 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";
const tableCellClass = "px-3 py-3";

const mobileLabelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function customerName(request: OperatorAssignedRequestItem): string {
  const name = request.customer?.name?.trim();

  if (name) {
    return name;
  }

  return request.customerId?.trim() || "—";
}

function RequestListSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden border-t border-border lg:block"
      >
        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 7 }).map((_, index) => (
                <TableHead
                  key={index}
                  className={`${tableHeadClass} ${
                    index === 0 ? "pl-5" : ""
                  } ${index === 6 ? "pr-5" : ""}`}
                >
                  <Skeleton className="h-3 w-16" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {Array.from({ length: 7 }).map((__, cellIndex) => (
                  <TableCell
                    key={cellIndex}
                    className={tableCellClass}
                  >
                    <Skeleton
                      className={`h-4 ${
                        cellIndex === 0
                          ? "w-28"
                          : cellIndex === 2
                            ? "w-32"
                            : cellIndex === 3
                              ? "w-20"
                              : cellIndex === 6
                                ? "w-20 rounded-md"
                                : "w-20"
                      }`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul
        aria-hidden="true"
        className="divide-y divide-border border-t border-border lg:hidden"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <li key={index} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((__, metricIndex) => (
                <div key={metricIndex} className="space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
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

function RequestTableRow({
  request,
}: {
  request: OperatorAssignedRequestItem;
}) {
  const categoryNames = getRequestCategoryNames(request);
  const preferredDate = request.pickup?.preferredDate;
  const preferredTimeSlot = request.pickup?.preferredTimeSlot;
  const customer = customerName(request);

  return (
    <TableRow>
      <TableCell className={`${tableCellClass} pl-5`}>
        <span
          title={request.requestNumber}
          className="block max-w-[170px] truncate font-heading text-xs font-semibold text-midnight"
        >
          {request.requestNumber}
        </span>
      </TableCell>
      <TableCell className="max-w-[180px] whitespace-normal!">
        <span
          title={customer}
          className="block truncate font-sans text-sm font-medium text-ink/80"
        >
          {customer}
        </span>
      </TableCell>
      <TableCell className="max-w-[240px] whitespace-normal!">
        <span className="block text-sm leading-5 text-ink/70">
          {request.pickup?.address?.trim() || "—"}
        </span>
        {request.pickup?.areaNameSnapshot?.trim() ? (
          <span className="mt-0.5 block text-[11px] text-ink/45">
            Area: {request.pickup.areaNameSnapshot}
          </span>
        ) : null}
      </TableCell>
      <TableCell className="whitespace-normal!">
        <span className="block text-sm text-ink/70">
          {formatDate(preferredDate)}
        </span>
        {preferredTimeSlot ? (
          <span className="mt-0.5 block text-[11px] text-ink/45">
            {preferredTimeSlot}
          </span>
        ) : null}
      </TableCell>
      <TableCell className="whitespace-normal!">
        <RequestCategoryChips
          names={categoryNames}
          maxVisible={2}
          className="max-w-[190px]"
        />
      </TableCell>
      <TableCell>
        <span className="font-heading text-sm font-semibold text-ink">
          {formatWeightKg(
            getRequestEstimatedWeightKg(request)
          )}
        </span>
      </TableCell>
      <TableCell className={`${tableCellClass} pr-5`}>
        <RequestStatusBadge status={request.status} />
      </TableCell>
    </TableRow>
  );
}

function RequestMobileCard({
  request,
}: {
  request: OperatorAssignedRequestItem;
}) {
  const categoryNames = getRequestCategoryNames(request);
  const preferredDate = request.pickup?.preferredDate;
  const preferredTimeSlot = request.pickup?.preferredTimeSlot;
  const customer = customerName(request);

  return (
    <li className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            title={request.requestNumber}
            className="break-all font-heading text-sm font-semibold text-midnight"
          >
            {request.requestNumber}
          </p>
          <p
            title={customer}
            className="mt-1 inline-flex max-w-full items-center gap-1.5 font-sans text-xs text-ink/60"
          >
            <MapPin
              className="size-3.5 shrink-0 text-forest"
              aria-hidden="true"
            />
            <span className="truncate">{customer}</span>
          </p>
        </div>
        <RequestStatusBadge status={request.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="col-span-2">
          <dt className={mobileLabelClasses}>Pickup Address</dt>
          <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-5 text-ink/75">
            {request.pickup?.address?.trim() || "—"}
            {request.pickup?.areaNameSnapshot?.trim() ? (
              <span className="mt-0.5 block text-[11px] text-ink/45">
                Area: {request.pickup.areaNameSnapshot}
              </span>
            ) : null}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className={mobileLabelClasses}>
            Waste Categories
          </dt>
          <dd className="mt-1.5">
            <RequestCategoryChips
              names={categoryNames}
              maxVisible={3}
            />
          </dd>
        </div>
        <div>
          <dt className={mobileLabelClasses}>
            Preferred Pickup Date
          </dt>
          <dd className="mt-1 font-sans text-sm text-ink/75">
            {formatDate(preferredDate)}
            {preferredTimeSlot ? (
              <span className="block text-[11px] text-ink/45">
                {preferredTimeSlot}
              </span>
            ) : null}
          </dd>
        </div>
        <div>
          <dt className={mobileLabelClasses}>
            Estimated Weight (kg)
          </dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-ink">
            {formatWeightKg(
              getRequestEstimatedWeightKg(request)
            )}
          </dd>
        </div>
      </dl>
    </li>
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
}: {
  isLoading: boolean;
  error: string | null;
  result: OperatorAssignedRequestListResult | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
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
          <div className="hidden border-t border-border lg:block">
            <Table className="min-w-[1040px]">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead
                    className={`${tableHeadClass} pl-5`}
                  >
                    Request Number
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Customer Name
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Pickup Address
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Preferred Pickup Date
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Waste Categories
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Estimated Weight (kg)
                  </TableHead>
                  <TableHead
                    className={`${tableHeadClass} pr-5`}
                  >
                    Current Request Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => (
                  <RequestTableRow
                    key={request._id}
                    request={request}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-border border-t border-border lg:hidden">
            {requests.map((request) => (
              <RequestMobileCard
                key={request._id}
                request={request}
              />
            ))}
          </ul>

          <RequestPagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.totalItems}
            limit={result.limit}
            itemLabel="assigned requests"
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
