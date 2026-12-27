"use client";

import {
  ArrowRight,
  CircleAlert,
  Mail,
  Phone,
  RefreshCw,
  Search,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { OperatorStatusBadge } from "@/components/admin/operators/OperatorStatusBadge";
import { Pagination } from "@/components/Pagination";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { OperatorProfile } from "@/lib/operators";
import {
  formatCount,
  formatWeightKg,
} from "@/lib/requests";

const labelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const actionButtonClasses =
  "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none";

function OperatorCard({
  operator,
  onOpen,
}: {
  operator: OperatorProfile;
  onOpen: (operator: OperatorProfile) => void;
}) {
  const stats = operator.stats;
  const assigned =
    stats?.totalAssignedRequests ??
    operator.assignedRequestCount ??
    0;
  const metrics = [
    {
      label: "Assigned Requests",
      value: formatCount(assigned),
    },
    {
      label: "Completed",
      value: formatCount(stats?.completedRequests ?? 0),
    },
    {
      label: "Paid",
      value: formatCount(stats?.paidRequests ?? 0),
    },
    {
      label: "Collected",
      value: formatWeightKg(stats?.totalCollectedWeightKg ?? 0),
    },
    {
      label: "Recycled",
      value: formatWeightKg(stats?.totalRecycledWeightKg ?? 0),
    },
  ];

  return (
    <article className="flex h-full min-w-0 flex-col rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words font-heading text-sm font-semibold text-midnight">
            {operator.name?.trim() || "Unnamed operator"}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-sans text-xs text-ink/60">
            <Mail
              className="size-3.5 shrink-0 text-forest"
              aria-hidden="true"
            />
            <span className="break-all">{operator.email}</span>
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-sans text-xs text-ink/60">
            <Phone
              className="size-3.5 shrink-0 text-forest"
              aria-hidden="true"
            />
            <span>{operator.phone?.trim() || "—"}</span>
          </p>
        </div>
        <OperatorStatusBadge active={!operator.isBlocked} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-md border border-border bg-slate-50/60 p-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="min-w-0">
            <dt className={labelClasses}>{metric.label}</dt>
            <dd className="mt-0.5 font-heading text-sm font-semibold text-midnight tabular-nums">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => onOpen(operator)}
          className={actionButtonClasses}
        >
          View Details
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function OperatorListSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <li
          key={index}
          className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-6 w-16 rounded-md" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-md border border-border bg-slate-50/60 p-3">
            {Array.from({ length: 5 }).map((__, metricIndex) => (
              <div key={metricIndex} className="space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-4 h-9 w-full rounded-md" />
        </li>
      ))}
    </ul>
  );
}

function OperatorListError({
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
            Could not load operators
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

function NoOperatorsEmpty() {
  return (
    <Empty className="m-4 rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10 sm:m-5">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        <UsersRound aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          No operators
        </EmptyTitle>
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
          No matching operators
        </EmptyTitle>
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

export function AdminOperatorListCard({
  isLoading,
  error,
  operators,
  totalItems,
  page,
  limit,
  totalPages,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onOpen,
  onCreate,
  onPageChange,
  onPageSizeChange,
}: {
  isLoading: boolean;
  error: string | null;
  operators: OperatorProfile[];
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onOpen: (operator: OperatorProfile) => void;
  onCreate: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}) {
  return (
    <section
      aria-labelledby="admin-operator-list-heading"
      className="rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            id="admin-operator-list-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Operators
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLoading ? (
            <Skeleton
              aria-hidden="true"
              className="h-6 w-16 rounded-md"
            />
          ) : operators.length > 0 || totalItems > 0 ? (
            <span className="inline-flex h-6 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
              {formatCount(totalItems)}{" "}
              {hasActiveFilters ? "found" : "total"}
            </span>
          ) : null}

          <Button
            type="button"
            onClick={onCreate}
            className="h-9 rounded-md bg-forest px-3 font-heading text-xs font-semibold text-white shadow-sm hover:bg-deep-green"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Create Operator
          </Button>
        </div>
      </div>

      {isLoading ? (
        <>
          <span role="status" className="sr-only">
            Loading operators...
          </span>
          <OperatorListSkeleton />
        </>
      ) : error ? (
        <OperatorListError message={error} onRetry={onRetry} />
      ) : totalItems === 0 ? (
        hasActiveFilters ? (
          <NoResultsEmpty onClearFilters={onClearFilters} />
        ) : (
          <NoOperatorsEmpty />
        )
      ) : operators.length === 0 ? (
        hasActiveFilters ? (
          <NoResultsEmpty onClearFilters={onClearFilters} />
        ) : (
          <NoOperatorsEmpty />
        )
      ) : (
        <ul className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 xl:grid-cols-3">
          {operators.map((operator) => (
            <li key={operator.id} className="min-w-0">
              <OperatorCard
                operator={operator}
                onOpen={onOpen}
              />
            </li>
          ))}
        </ul>
      )}

      {totalItems > 0 ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={limit}
          itemLabel="operators"
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          disabled={isLoading}
        />
      ) : null}
    </section>
  );
}
