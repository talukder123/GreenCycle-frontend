"use client";

import Link from "next/link";
import {
  CircleAlert,
  ClipboardList,
  Eye,
  ReceiptText,
  RefreshCw,
  Search,
} from "lucide-react";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestPagination } from "@/components/requests/RequestPagination";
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
import {
  formatPaymentAmount,
  formatPaymentProvider,
  type PaymentDto,
  type PaymentListResult,
} from "@/lib/payments";
import {
  formatCount,
  formatDateTime,
} from "@/lib/requests";

const tableHeadClass =
  "h-11 px-3 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";
const tableCellClass = "px-3 py-3";

const primaryActionClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const detailsButtonClasses =
  "h-8 rounded-md border-forest/25 bg-white px-2.5 font-heading text-xs font-semibold text-deep-green shadow-xs transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const mobileLabelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function truncateMiddle(
  value: string,
  startLength = 8,
  endLength = 6
): string {
  if (value.length <= startLength + endLength + 1) {
    return value;
  }

  return `${value.slice(0, startLength)}…${value.slice(-endLength)}`;
}

function ViewDetailsButton({
  payment,
  onViewDetails,
}: {
  payment: PaymentDto;
  onViewDetails: (payment: PaymentDto) => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => onViewDetails(payment)}
      className={detailsButtonClasses}
    >
      <Eye className="size-3.5" aria-hidden="true" />
      View Details
      <span className="sr-only">
        {" "}
        for request {payment.requestNumber || "—"}
      </span>
    </Button>
  );
}

function PaymentListSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden border-t border-border xl:block"
      >
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 7 }).map((_, index) => (
                <TableHead
                  key={index}
                  className={`${tableHeadClass} ${
                    index === 0 ? "pl-5" : ""
                  } ${index === 6 ? "pr-5" : ""}`}
                >
                  <Skeleton
                    className={`h-3 w-16 ${
                      index === 6 ? "ml-auto" : ""
                    }`}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell className={`${tableCellClass} pl-5`}>
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-6 w-20 rounded-md" />
                </TableCell>
                <TableCell
                  className={`${tableCellClass} pr-5 text-right`}
                >
                  <Skeleton className="ml-auto h-8 w-24 rounded-md" />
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
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {Array.from({ length: 2 }).map((__, metricIndex) => (
                <div key={metricIndex} className="space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
              <div className="col-span-2 space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-border pt-3">
              <Skeleton className="h-8 w-28 rounded-md" />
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

function PaymentListError({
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
            Could not load payment history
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

function NoPaymentsEmpty() {
  return (
    <Empty className="m-4 rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10 sm:m-5">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        <ReceiptText aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          No payments yet
        </EmptyTitle>
        <EmptyDescription>
          Your payment transactions will appear here once you complete
          a payment for a collection request.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/dashboard/requests"
          className={primaryActionClasses}
        >
          <ClipboardList className="size-4" aria-hidden="true" />
          View My Requests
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
          No matching payments
        </EmptyTitle>
        <EmptyDescription>
          No payment transactions match the selected status filter.
          Try another status or clear the filter.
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
          Clear filter
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function PaymentTableRow({
  payment,
  onViewDetails,
}: {
  payment: PaymentDto;
  onViewDetails: (payment: PaymentDto) => void;
}) {
  const requestNumber =
    typeof payment.requestNumber === "string" &&
    payment.requestNumber.trim().length > 0
      ? payment.requestNumber
      : "—";
  const paymentId =
    typeof payment.paymentId === "string"
      ? payment.paymentId.trim()
      : "";

  return (
    <TableRow>
      <TableCell className={`${tableCellClass} pl-5`}>
        <span
          title={requestNumber}
          className="block max-w-[150px] truncate font-heading text-xs font-semibold text-midnight"
        >
          {requestNumber}
        </span>
      </TableCell>
      <TableCell className={tableCellClass}>
        <span
          title={paymentId || undefined}
          className="block max-w-[120px] truncate font-mono text-[11px] text-ink/65"
        >
          {paymentId ? truncateMiddle(paymentId) : "—"}
        </span>
      </TableCell>
      <TableCell
        className={`${tableCellClass} font-heading text-sm font-semibold text-forest tabular-nums`}
      >
        {formatPaymentAmount(payment.amountMinor)}
      </TableCell>
      <TableCell
        className={`${tableCellClass} font-sans text-sm text-ink/70`}
      >
        {formatPaymentProvider(payment.provider)}
      </TableCell>
      <TableCell
        className={`${tableCellClass} font-sans text-xs text-ink/70`}
      >
        {formatDateTime(payment.createdAt)}
      </TableCell>
      <TableCell className={tableCellClass}>
        <PaymentStatusBadge status={payment.status} />
      </TableCell>
      <TableCell
        className={`${tableCellClass} pr-5 text-right`}
      >
        <ViewDetailsButton
          payment={payment}
          onViewDetails={onViewDetails}
        />
      </TableCell>
    </TableRow>
  );
}

function PaymentMobileCard({
  payment,
  onViewDetails,
}: {
  payment: PaymentDto;
  onViewDetails: (payment: PaymentDto) => void;
}) {
  const requestNumber =
    typeof payment.requestNumber === "string" &&
    payment.requestNumber.trim().length > 0
      ? payment.requestNumber
      : "—";
  const paymentId =
    typeof payment.paymentId === "string"
      ? payment.paymentId.trim()
      : "";

  return (
    <li className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            title={requestNumber}
            className="break-all font-heading text-sm font-semibold text-midnight"
          >
            {requestNumber}
          </p>
          <p className="mt-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
            Transaction ID
          </p>
          <p
            title={paymentId || undefined}
            className="mt-0.5 break-all font-mono text-[11px] text-ink/60"
          >
            {paymentId ? truncateMiddle(paymentId) : "—"}
          </p>
        </div>
        <PaymentStatusBadge status={payment.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <dt className={mobileLabelClasses}>Payment Amount</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-forest tabular-nums">
            {formatPaymentAmount(payment.amountMinor)}
          </dd>
        </div>
        <div>
          <dt className={mobileLabelClasses}>Payment Method</dt>
          <dd className="mt-1 font-sans text-sm text-ink/75">
            {formatPaymentProvider(payment.provider)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className={mobileLabelClasses}>Payment Date</dt>
          <dd className="mt-1 font-sans text-sm text-ink/75">
            {formatDateTime(payment.createdAt)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-end border-t border-border pt-3">
        <ViewDetailsButton
          payment={payment}
          onViewDetails={onViewDetails}
        />
      </div>
    </li>
  );
}

export function PaymentListCard({
  isLoading,
  error,
  result,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onPageChange,
  onViewDetails,
}: {
  isLoading: boolean;
  error: string | null;
  result: PaymentListResult | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onViewDetails: (payment: PaymentDto) => void;
}) {
  const payments = result?.items ?? [];

  return (
    <section
      aria-labelledby="payment-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="payment-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Payment Transactions
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Your payment attempts and verified transactions for
            collection requests.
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
            Loading payment transactions...
          </span>
          <PaymentListSkeleton />
        </>
      ) : error ? (
        <PaymentListError message={error} onRetry={onRetry} />
      ) : !result || result.totalItems === 0 ? (
        hasActiveFilters ? (
          <NoResultsEmpty onClearFilters={onClearFilters} />
        ) : (
          <NoPaymentsEmpty />
        )
      ) : (
        <>
          <div className="hidden border-t border-border xl:block">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead
                    className={`${tableHeadClass} pl-5`}
                  >
                    Request Number
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Transaction ID
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Payment Amount
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Payment Method
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Payment Date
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
                {payments.map((payment, index) => (
                  <PaymentTableRow
                    key={
                      payment.paymentId ||
                      `${payment.requestId}-${index}`
                    }
                    payment={payment}
                    onViewDetails={onViewDetails}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-border border-t border-border xl:hidden">
            {payments.map((payment, index) => (
              <PaymentMobileCard
                key={
                  payment.paymentId ||
                  `${payment.requestId}-${index}`
                }
                payment={payment}
                onViewDetails={onViewDetails}
              />
            ))}
          </ul>

          <RequestPagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.totalItems}
            limit={result.limit}
            itemLabel="payments"
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
