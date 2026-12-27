"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AdminRequestPaymentStatusFilter,
  AdminRequestSortOption,
  AdminRequestStatusFilter,
} from "@/hooks/use-admin-requests";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
  formatCount,
  isPaymentStatus,
  isRequestStatus,
  type AdminRequestListResult,
} from "@/lib/requests";

type AdminRequestFiltersProps = {
  searchInput: string;
  onSearchChange: (value: string) => void;
  status: AdminRequestStatusFilter;
  onStatusChange: (value: AdminRequestStatusFilter) => void;
  paymentStatus: AdminRequestPaymentStatusFilter;
  onPaymentStatusChange: (
    value: AdminRequestPaymentStatusFilter
  ) => void;
  sort: AdminRequestSortOption;
  onSortChange: (value: AdminRequestSortOption) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  isLoading: boolean;
  result: AdminRequestListResult | null;
};

const SORT_LABELS: Record<AdminRequestSortOption, string> = {
  "created-desc": "Newest first",
  "created-asc": "Oldest first",
  "preferred-asc": "Preferred date (earliest)",
  "preferred-desc": "Preferred date (latest)",
};

const labelClasses =
  "block font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

const searchInputClasses =
  "h-10 w-full rounded-md! border-deep-green/15 bg-surface/70 pl-9 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const selectTriggerClasses =
  "h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 px-3 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15";

const SORT_OPTIONS: AdminRequestSortOption[] = [
  "created-desc",
  "created-asc",
  "preferred-asc",
  "preferred-desc",
];

export function AdminRequestFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  paymentStatus,
  onPaymentStatusChange,
  sort,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
  isLoading,
  result,
}: AdminRequestFiltersProps) {
  const rangeStart =
    result && result.totalItems > 0
      ? (result.page - 1) * result.limit + 1
      : 0;
  const rangeEnd =
    result && result.totalItems > 0
      ? Math.min(result.page * result.limit, result.totalItems)
      : 0;

  return (
    <section
      aria-label="Search, filter, and sort collection requests"
      className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_170px_170px_220px]">
        <div className="sm:col-span-2 xl:col-span-1">
          <label
            htmlFor="admin-requests-search"
            className={labelClasses}
          >
            Search Requests
          </label>
          <div className="relative mt-1.5">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="admin-requests-search"
              name="search"
              type="search"
              autoComplete="off"
              maxLength={100}
              value={searchInput}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search by request number or customer name..."
              className={searchInputClasses}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-request-status-filter"
            className={labelClasses}
          >
            Request Status
          </label>
          <Select
            value={status}
            onValueChange={(value) => {
              if (value === "all") {
                onStatusChange("all");
                return;
              }

              if (isRequestStatus(value)) {
                onStatusChange(value);
              }
            }}
          >
            <SelectTrigger
              id="admin-request-status-filter"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="All statuses">
                {(value: unknown) =>
                  value === "all" || !isRequestStatus(value)
                    ? "All statuses"
                    : REQUEST_STATUS_META[value].label
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              <SelectItem value="all">All statuses</SelectItem>
              {REQUEST_STATUSES.map((statusOption) => (
                <SelectItem
                  key={statusOption}
                  value={statusOption}
                >
                  {REQUEST_STATUS_META[statusOption].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label
            htmlFor="admin-payment-status-filter"
            className={labelClasses}
          >
            Payment Status
          </label>
          <Select
            value={paymentStatus}
            onValueChange={(value) => {
              if (value === "all") {
                onPaymentStatusChange("all");
                return;
              }

              if (isPaymentStatus(value)) {
                onPaymentStatusChange(value);
              }
            }}
          >
            <SelectTrigger
              id="admin-payment-status-filter"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="All payments">
                {(value: unknown) =>
                  value === "all" || !isPaymentStatus(value)
                    ? "All payments"
                    : PAYMENT_STATUS_META[value].label
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              <SelectItem value="all">All payments</SelectItem>
              {PAYMENT_STATUSES.map((statusOption) => (
                <SelectItem
                  key={statusOption}
                  value={statusOption}
                >
                  {PAYMENT_STATUS_META[statusOption].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label
            htmlFor="admin-request-sort"
            className={labelClasses}
          >
            Sort Requests
          </label>
          <Select
            value={sort}
            onValueChange={(value) => {
              if (
                value === "created-desc" ||
                value === "created-asc" ||
                value === "preferred-asc" ||
                value === "preferred-desc"
              ) {
                onSortChange(value);
              }
            }}
          >
            <SelectTrigger
              id="admin-request-sort"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="Newest first">
                {(value: unknown) =>
                  typeof value === "string" &&
                  value in SORT_LABELS
                    ? SORT_LABELS[value as AdminRequestSortOption]
                    : SORT_LABELS["created-desc"]
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {SORT_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-ink/55">
        {isLoading ? (
          <Skeleton
            aria-hidden="true"
            className="h-3 w-48"
          />
        ) : result ? (
          result.totalItems > 0 ? (
            <span>
              Showing{" "}
              <strong className="font-semibold text-ink">
                {formatCount(rangeStart)}–{formatCount(rangeEnd)}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-ink">
                {formatCount(result.totalItems)}
              </strong>{" "}
              requests
            </span>
          ) : hasActiveFilters ? (
            <span>
              No requests match the current search and filters.
            </span>
          ) : (
            <span>No collection requests have been submitted yet.</span>
          )
        ) : (
          <span>
            Search, filter, and sort all collection requests.
          </span>
        )}

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="font-sans font-semibold text-forest underline-offset-4 transition-colors duration-200 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 motion-reduce:transition-none"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </section>
  );
}
