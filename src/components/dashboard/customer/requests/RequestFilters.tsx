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
  PaymentStatusFilter,
  RequestSortOrder,
  RequestStatusFilter,
} from "@/hooks/use-my-requests";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
  formatCount,
  isPaymentStatus,
  isRequestStatus,
  type RequestListResult,
} from "@/lib/requests";

type RequestFiltersProps = {
  searchInput: string;
  onSearchChange: (value: string) => void;
  status: RequestStatusFilter;
  onStatusChange: (value: RequestStatusFilter) => void;
  paymentStatus: PaymentStatusFilter;
  onPaymentStatusChange: (value: PaymentStatusFilter) => void;
  sortOrder: RequestSortOrder;
  onSortOrderChange: (value: RequestSortOrder) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  isLoading: boolean;
  result: RequestListResult | null;
};

const labelClasses =
  "block font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

const searchInputClasses =
  "h-10 w-full rounded-md! border-deep-green/15 bg-surface/70 pl-9 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const selectTriggerClasses =
  "h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 px-3 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function RequestFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  paymentStatus,
  onPaymentStatusChange,
  sortOrder,
  onSortOrderChange,
  hasActiveFilters,
  onClearFilters,
  isLoading,
  result,
}: RequestFiltersProps) {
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
      aria-label="Search and filter collection requests"
      className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px_160px]">
        <div className="sm:col-span-2 xl:col-span-1">
          <label
            htmlFor="requests-search"
            className={labelClasses}
          >
            Search by Request Number
          </label>
          <div className="relative mt-1.5">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="requests-search"
              name="search"
              type="search"
              autoComplete="off"
              maxLength={100}
              value={searchInput}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="e.g. GC-2026-..."
              className={searchInputClasses}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="request-status-filter"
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
              id="request-status-filter"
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
            htmlFor="payment-status-filter"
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
              id="payment-status-filter"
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
            htmlFor="request-sort-order"
            className={labelClasses}
          >
            Sort by Date
          </label>
          <Select
            value={sortOrder}
            onValueChange={(value) =>
              onSortOrderChange(
                value === "oldest" ? "oldest" : "newest"
              )
            }
          >
            <SelectTrigger
              id="request-sort-order"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="Newest first">
                {(value: unknown) =>
                  value === "oldest"
                    ? "Oldest first"
                    : "Newest first"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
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
            <span>No requests have been submitted yet.</span>
          )
        ) : (
          <span>
            Search and filter your collection requests.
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
