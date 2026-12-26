"use client";

import Link from "next/link";
import {
  CircleAlert,
  ClipboardList,
  Eye,
  PackagePlus,
  RefreshCw,
  Search,
} from "lucide-react";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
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
  CollectionRequest,
  RequestListResult,
} from "@/lib/requests";
import {
  formatCount,
  formatCurrency,
  formatDate,
  formatWeightKg,
  getRequestCategoryNames,
  getRequestEstimatedWeightKg,
} from "@/lib/requests";

const tableHeadClass =
  "h-11 px-3 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";
const tableCellClass = "px-3 py-3";

const primaryActionClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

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
      href={`/dashboard/requests/${encodeURIComponent(requestId)}`}
      className={detailsLinkClasses}
    >
      <Eye className="size-3.5" aria-hidden="true" />
      Details
      <span className="sr-only"> for {requestNumber}</span>
    </Link>
  );
}

function RequestListSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden border-t border-border xl:block"
      >
        <Table className="min-w-[880px]">
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 8 }).map((_, index) => (
                <TableHead
                  key={index}
                  className={`${tableHeadClass} ${
                    index === 0 ? "pl-5" : ""
                  } ${index === 7 ? "pr-5" : ""}`}
                >
                  <Skeleton
                    className={`h-3 w-16 ${
                      index === 7 ? "ml-auto" : ""
                    }`}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell
                  className={`${tableCellClass} pl-5`}
                >
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <div className="flex gap-1.5">
                    <Skeleton className="h-5 w-16 rounded-sm" />
                    <Skeleton className="h-5 w-14 rounded-sm" />
                  </div>
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-12" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-14" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-6 w-20 rounded-md" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-6 w-16 rounded-md" />
                </TableCell>
                <TableCell
                  className={`${tableCellClass} pr-5 text-right`}
                >
                  <Skeleton className="ml-auto h-8 w-16 rounded-md" />
                </TableCell>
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
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>

            <div className="mt-4 space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-16 rounded-sm" />
                <Skeleton className="h-5 w-16 rounded-sm" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {Array.from({ length: 2 }).map((__, metricIndex) => (
                <div key={metricIndex} className="space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5"
      >
        <Skeleton className="h-3 w-40" />
        <div className="flex items-center gap-1">
          <Skeleton className="h-9 w-9 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
          <Skeleton className="h-9 w-9 rounded-md" />
        </div>
      </div>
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
          Your pickup requests will appear here once you submit your
          first waste collection request.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/dashboard/request-pickup"
          className={primaryActionClasses}
        >
          <PackagePlus className="size-4" aria-hidden="true" />
          Request Waste Pickup
        </Link>
      </EmptyContent>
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
          No matching requests
        </EmptyTitle>
        <EmptyDescription>
          No collection requests match your current search or filters.
          Try adjusting them or clear all filters.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          type="button"
          variant="outline"
          onClick={onClearFilters}
          className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function RequestTableRow({
  request,
}: {
  request: CollectionRequest;
}) {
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
      <TableCell
        className={`${tableCellClass} font-sans text-sm text-ink/70`}
      >
        {formatDate(request.createdAt)}
      </TableCell>
      <TableCell className={`${tableCellClass} whitespace-normal!`}>
        <RequestCategoryChips
          names={getRequestCategoryNames(request)}
          maxVisible={2}
        />
      </TableCell>
      <TableCell
        className={`${tableCellClass} font-heading text-sm font-semibold text-ink`}
      >
        {formatWeightKg(getRequestEstimatedWeightKg(request))}
      </TableCell>
      <TableCell
        className={`${tableCellClass} font-heading text-sm font-semibold text-forest`}
      >
        {formatCurrency(request.estimatedFee)}
      </TableCell>
      <TableCell className={tableCellClass}>
        <RequestStatusBadge status={request.status} />
      </TableCell>
      <TableCell className={tableCellClass}>
        <PaymentStatusBadge status={request.paymentStatus} />
      </TableCell>
      <TableCell
        className={`${tableCellClass} pr-5 text-right`}
      >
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
  request: CollectionRequest;
}) {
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
          <p className="mt-1 font-sans text-xs text-ink/55">
            Requested {formatDate(request.createdAt)}
          </p>
        </div>
        <RequestStatusBadge status={request.status} />
      </div>

      <div className="mt-4">
        <p className={mobileLabelClasses}>Waste Categories</p>
        <div className="mt-1.5">
          <RequestCategoryChips
            names={getRequestCategoryNames(request)}
            maxVisible={3}
          />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <dt className={mobileLabelClasses}>Estimated Weight</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-ink">
            {formatWeightKg(getRequestEstimatedWeightKg(request))}
          </dd>
        </div>
        <div>
          <dt className={mobileLabelClasses}>Estimated Fee</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-forest">
            {formatCurrency(request.estimatedFee)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
        <div>
          <p className={mobileLabelClasses}>Payment Status</p>
          <div className="mt-1">
            <PaymentStatusBadge
              status={request.paymentStatus}
            />
          </div>
        </div>

        <DetailsLink
          requestId={request._id}
          requestNumber={request.requestNumber}
        />
      </div>
    </li>
  );
}

export function RequestListCard({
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
  result: RequestListResult | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
}) {
  const requests = result?.items ?? [];

  return (
    <section
      aria-labelledby="requests-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="requests-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Collection Requests
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Every waste pickup request you have submitted.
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
            <Table className="min-w-[880px]">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead
                    className={`${tableHeadClass} pl-5`}
                  >
                    Request Number
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Request Date
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Waste Categories
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Estimated Weight
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Estimated Fee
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
                    Actions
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

          <RequestPagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.totalItems}
            limit={result.limit}
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
