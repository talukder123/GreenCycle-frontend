"use client";

import Link from "next/link";
import {
  CircleAlert,
  ClipboardList,
  Eye,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { Pagination } from "@/components/Pagination";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  AdminRequestListItem,
  AdminRequestListResult,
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

const detailsLinkClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-2.5 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const mobileLabelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function DetailsLink({
  requestId,
  requestNumber,
}: {
  requestId: string;
  requestNumber: string;
}) {
  return (
    <Link
      href={`/admin/requests/${encodeURIComponent(requestId)}`}
      className={detailsLinkClasses}
    >
      <Eye className="size-3.5" aria-hidden="true" />
      View Details
      <span className="sr-only"> for {requestNumber}</span>
    </Link>
  );
}

function customerName(request: AdminRequestListItem): string {
  return request.customer?.name?.trim() || "—";
}

function RequestListSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden border-t border-border xl:block"
      >
        <Table className="min-w-[1240px]">
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 9 }).map((_, index) => (
                <TableHead
                  key={index}
                  className={`${tableHeadClass} ${
                    index === 0 ? "pl-5" : ""
                  } ${index === 8 ? "pr-5" : ""}`}
                >
                  <Skeleton
                    className={`h-3 w-16 ${
                      index === 8 ? "ml-auto" : ""
                    }`}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {Array.from({ length: 9 }).map((__, cellIndex) => (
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
                              : cellIndex === 8
                                ? "ml-auto w-24"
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
        className="divide-y divide-border border-t border-border xl:hidden"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <li key={index} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-28" />
              </div>
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((__, metricIndex) => (
                <div key={metricIndex} className="space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end border-t border-border pt-3">
              <Skeleton className="h-8 w-28 rounded-md" />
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
            Could not load collection requests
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
          No collection requests yet
        </EmptyTitle>
        <EmptyDescription>
          Customer collection requests will appear here once they
          are submitted.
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
          No matching collection requests
        </EmptyTitle>
        <EmptyDescription>
          No requests match your current search or filters. Try a
          different request number, customer name, or clear the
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
  request: AdminRequestListItem;
}) {
  const categoryNames = getRequestCategoryNames(request);
  const preferredDate = request.pickup?.preferredDate;
  const preferredTimeSlot = request.pickup?.preferredTimeSlot;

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
        <span className="font-sans text-sm font-medium text-ink/80">
          {customerName(request)}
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
        <RequestCategoryChips
          names={categoryNames}
          maxVisible={2}
          className="max-w-[190px]"
        />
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
      <TableCell>
        <span className="font-heading text-sm font-semibold text-ink">
          {formatWeightKg(
            getRequestEstimatedWeightKg(request)
          )}
        </span>
      </TableCell>
      <TableCell>
        <RequestStatusBadge status={request.status} />
      </TableCell>
      <TableCell>
        <PaymentStatusBadge status={request.paymentStatus} />
      </TableCell>
      <TableCell className={`${tableCellClass} pr-5 text-right`}>
        <DetailsLink
          requestId={request._id}
          requestNumber={request.requestNumber}
        />
      </TableCell>
    </TableRow>
  );
}

function RequestMobileCard({
  request,
}: {
  request: AdminRequestListItem;
}) {
  const categoryNames = getRequestCategoryNames(request);
  const preferredDate = request.pickup?.preferredDate;
  const preferredTimeSlot = request.pickup?.preferredTimeSlot;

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
          <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-xs text-ink/60">
            <MapPin
              className="size-3.5 shrink-0 text-forest"
              aria-hidden="true"
            />
            {customerName(request)}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge
            status={request.paymentStatus}
          />
        </div>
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
          <dt className={mobileLabelClasses}>Categories</dt>
          <dd className="mt-1.5">
            <RequestCategoryChips
              names={categoryNames}
              maxVisible={3}
            />
          </dd>
        </div>
        <div>
          <dt className={mobileLabelClasses}>Preferred Date</dt>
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
            Estimated Weight
          </dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-ink">
            {formatWeightKg(
              getRequestEstimatedWeightKg(request)
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-end border-t border-border pt-3">
        <DetailsLink
          requestId={request._id}
          requestNumber={request.requestNumber}
        />
      </div>
    </li>
  );
}

export function AdminRequestListCard({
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
  result: AdminRequestListResult | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}) {
  const requests = result?.items ?? [];

  return (
    <section
      aria-labelledby="admin-request-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="admin-request-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Collection Requests
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            All collection requests across customers, operators,
            payments, and recycling stages.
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
            Loading collection requests...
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
          <div className="hidden border-t border-border xl:block">
            <Table className="min-w-[1240px]">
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
                    Categories
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Preferred Date
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Estimated Weight
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Request Status
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Payment Status
                  </TableHead>
                  <TableHead
                    className={`${tableHeadClass} pr-5 text-right`}
                  >
                    Action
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

          <ul className="divide-y divide-border border-t border-border xl:hidden">
            {requests.map((request) => (
              <RequestMobileCard
                key={request._id}
                request={request}
              />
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
