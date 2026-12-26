import { PackagePlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
  formatCount,
} from "@/lib/requests";
import type { CustomerRequestStatusCounts } from "@/lib/customer-dashboard";

function RequestStatusOverviewSkeleton() {
  return (
    <div className="mt-5 space-y-4" aria-hidden="true">
      {REQUEST_STATUSES.map((status) => (
        <div key={status} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-sm" />
        </div>
      ))}
    </div>
  );
}

export function RequestStatusOverview({
  isLoading,
  counts,
}: {
  isLoading: boolean;
  counts: CustomerRequestStatusCounts | null;
}) {
  const totalRequests = counts
    ? REQUEST_STATUSES.reduce(
        (total, status) => total + (counts[status] ?? 0),
        0
      )
    : 0;

  return (
    <section
      aria-labelledby="request-status-overview-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="request-status-overview-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Request Status Overview
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            A breakdown of your collection requests by current status.
          </p>
        </div>
        {isLoading ? (
          <Skeleton className="h-6 w-20 shrink-0 rounded-md" />
        ) : (
          <span className="inline-flex h-6 shrink-0 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            {formatCount(totalRequests)} total
          </span>
        )}
      </div>

      {isLoading ? (
        <RequestStatusOverviewSkeleton />
      ) : !counts || totalRequests === 0 ? (
        <div className="mt-5 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-8 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex size-10 items-center justify-center rounded-md bg-mint/30 text-forest"
          >
            <PackagePlus className="size-5" />
          </span>
          <p className="mt-3 font-heading text-sm font-semibold text-midnight">
            No request activity yet
          </p>
          <p className="mx-auto mt-1 max-w-xs font-sans text-sm leading-6 text-ink/60">
            Your request status breakdown will appear here after you submit
            your first pickup request.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {REQUEST_STATUSES.map((status) => {
            const meta = REQUEST_STATUS_META[status];
            const count = counts[status] ?? 0;
            const percentage =
              totalRequests > 0
                ? Math.round((count / totalRequests) * 100)
                : 0;
            const width =
              totalRequests > 0 ? (count / totalRequests) * 100 : 0;

            return (
              <li key={status}>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2 font-heading text-xs font-semibold text-ink/80">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${meta.dotClass}`}
                    />
                    <span className="truncate">{meta.label}</span>
                  </span>
                  <span className="shrink-0 font-heading text-xs font-semibold tabular-nums text-midnight">
                    {formatCount(count)}
                    <span className="ml-1.5 font-sans text-[11px] font-normal text-ink/50">
                      {percentage}%
                    </span>
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100"
                >
                  <div
                    className={`h-full rounded-sm ${meta.barClass} motion-safe:transition-[width] motion-safe:duration-300 motion-reduce:transition-none`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
