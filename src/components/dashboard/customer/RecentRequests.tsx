import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Eye,
  PackagePlus,
} from "lucide-react";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestStatusBadge } from "@/components/requests/RequestStatusBadge";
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { CollectionRequest } from "@/lib/requests";
import {
  formatCurrency,
  formatDate,
  formatWeightKg,
  getRequestCategoryNames,
  getRequestEstimatedWeightKg,
  getRequestPickupDate,
} from "@/lib/requests";

const tableHeadClass =
  "h-11 px-4 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";
const tableCellClass = "px-4 py-3";

const viewAllLinkClasses =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2 font-heading text-sm font-semibold text-forest underline-offset-4 transition-colors duration-200 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const primaryActionClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const detailsLinkClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-2.5 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function CategoryChips({
  names,
  maxVisible = 2,
}: {
  names: string[];
  maxVisible?: number;
}) {
  if (names.length === 0) {
    return <span className="font-sans text-sm text-ink/50">—</span>;
  }

  const visibleNames = names.slice(0, maxVisible);
  const hiddenNames = names.slice(maxVisible);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visibleNames.map((name, index) => (
        <span
          key={`${name}-${index}`}
          title={name}
          className="inline-block max-w-[150px] truncate rounded-sm border border-forest/15 bg-mint/20 px-1.5 py-0.5 align-middle font-sans text-[11px] font-medium leading-4 text-deep-green"
        >
          {name}
        </span>
      ))}
      {hiddenNames.length > 0 ? (
        <span
          title={hiddenNames.join(", ")}
          className="inline-block rounded-sm border border-border bg-slate-50 px-1.5 py-0.5 align-middle font-heading text-[11px] font-semibold leading-4 text-ink/60"
        >
          +{hiddenNames.length} more
        </span>
      ) : null}
    </div>
  );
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
      href={`/dashboard/requests/${encodeURIComponent(requestId)}`}
      className={detailsLinkClasses}
    >
      <Eye className="size-3.5" aria-hidden="true" />
      Details
      <span className="sr-only"> for {requestNumber}</span>
    </Link>
  );
}

function RecentRequestsSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden border-t border-border xl:block"
      >
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 9 }).map((_, columnIndex) => (
                <TableHead key={columnIndex} className={tableHeadClass}>
                  <Skeleton className="h-3 w-16" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className={tableCellClass}>
                  <Skeleton className="h-4 w-20" />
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
                <TableCell className={`${tableCellClass} text-right`}>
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
            <div className="mt-4 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((__, metricIndex) => (
                <div key={metricIndex} className="space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-16 rounded-sm" />
                <Skeleton className="h-5 w-16 rounded-sm" />
              </div>
            </div>
            <div className="mt-4 flex justify-end border-t border-border pt-3">
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function RecentRequestsEmpty() {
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
          Your pickup requests will appear here once you submit your first
          waste collection request.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/dashboard/request-pickup" className={primaryActionClasses}>
          <PackagePlus className="size-4" aria-hidden="true" />
          Request Waste Pickup
        </Link>
      </EmptyContent>
    </Empty>
  );
}

export function RecentRequests({
  isLoading,
  requests,
}: {
  isLoading: boolean;
  requests: CollectionRequest[];
}) {
  return (
    <section
      aria-labelledby="recent-requests-heading"
      className="mt-6 rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div>
          <h2
            id="recent-requests-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Recent Collection Requests
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Your latest pickup requests and their current status.
          </p>
        </div>
        <Link href="/dashboard/requests" className={viewAllLinkClasses}>
          View All
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <RecentRequestsSkeleton />
      ) : requests.length === 0 ? (
        <RecentRequestsEmpty />
      ) : (
        <>
          <div className="hidden border-t border-border xl:block">
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className={tableHeadClass}>
                    Request Number
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Request Date
                  </TableHead>
                  <TableHead className={tableHeadClass}>
                    Pickup Date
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
                    className={`${tableHeadClass} text-right`}
                  >
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => {
                  const pickup = getRequestPickupDate(request);
                  const categoryNames = getRequestCategoryNames(request);

                  return (
                    <TableRow key={request._id}>
                      <TableCell className={tableCellClass}>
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
                      <TableCell
                        className={`${tableCellClass} font-sans text-sm text-ink/70`}
                      >
                        <span className="block">
                          {formatDate(pickup.date)}
                        </span>
                        {pickup.date ? (
                          <span className="block text-[11px] font-medium text-ink/45">
                            {pickup.source}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell
                        className={`${tableCellClass} whitespace-normal!`}
                      >
                        <CategoryChips
                          names={categoryNames}
                          maxVisible={2}
                        />
                      </TableCell>
                      <TableCell
                        className={`${tableCellClass} font-heading text-sm font-semibold text-ink`}
                      >
                        {formatWeightKg(
                          getRequestEstimatedWeightKg(request)
                        )}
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
                        <PaymentStatusBadge
                          status={request.paymentStatus}
                        />
                      </TableCell>
                      <TableCell
                        className={`${tableCellClass} text-right`}
                      >
                        <DetailsLink
                          requestId={request._id}
                          requestNumber={request.requestNumber}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-border border-t border-border xl:hidden">
            {requests.map((request) => {
              const pickup = getRequestPickupDate(request);
              const categoryNames = getRequestCategoryNames(request);

              return (
                <li key={request._id} className="p-4 sm:p-5">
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

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                        Pickup Date
                      </dt>
                      <dd className="mt-1 font-sans text-sm text-ink/80">
                        {formatDate(pickup.date)}
                        {pickup.date ? (
                          <span className="ml-1.5 text-[11px] text-ink/45">
                            ({pickup.source})
                          </span>
                        ) : null}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                        Payment Status
                      </dt>
                      <dd className="mt-1">
                        <PaymentStatusBadge
                          status={request.paymentStatus}
                        />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                        Estimated Weight
                      </dt>
                      <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                        {formatWeightKg(
                          getRequestEstimatedWeightKg(request)
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                        Estimated Fee
                      </dt>
                      <dd className="mt-1 font-heading text-sm font-semibold text-forest">
                        {formatCurrency(request.estimatedFee)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4">
                    <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                      Waste Categories
                    </p>
                    <div className="mt-1.5">
                      <CategoryChips
                        names={categoryNames}
                        maxVisible={3}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end border-t border-border pt-3">
                    <DetailsLink
                      requestId={request._id}
                      requestNumber={request.requestNumber}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
