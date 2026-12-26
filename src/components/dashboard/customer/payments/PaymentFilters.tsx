"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PaymentStatusFilter } from "@/hooks/use-my-payments";
import {
  TRANSACTION_STATUSES,
  isTransactionStatus,
  type PaymentListResult,
} from "@/lib/payments";
import {
  PAYMENT_STATUS_META,
  formatCount,
} from "@/lib/requests";

type PaymentFiltersProps = {
  status: PaymentStatusFilter;
  onStatusChange: (value: PaymentStatusFilter) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  isLoading: boolean;
  result: PaymentListResult | null;
};

const labelClasses =
  "block font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

const selectTriggerClasses =
  "h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 px-3 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function PaymentFilters({
  status,
  onStatusChange,
  hasActiveFilters,
  onClearFilters,
  isLoading,
  result,
}: PaymentFiltersProps) {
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
      aria-label="Filter payment history"
      className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="payment-status-filter"
            className={labelClasses}
          >
            Payment Status
          </label>
          <Select
            value={status}
            onValueChange={(value) => {
              if (value === "all") {
                onStatusChange("all");
                return;
              }

              if (isTransactionStatus(value)) {
                onStatusChange(value);
              }
            }}
          >
            <SelectTrigger
              id="payment-status-filter"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="All statuses">
                {(value: unknown) =>
                  value === "all" || !isTransactionStatus(value)
                    ? "All statuses"
                    : PAYMENT_STATUS_META[value].label
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              <SelectItem value="all">All statuses</SelectItem>
              {TRANSACTION_STATUSES.map((statusOption) => (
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

        <p className="font-sans text-xs text-ink/50 sm:pb-2">
          Transactions are listed newest first.
        </p>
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
              payments
            </span>
          ) : hasActiveFilters ? (
            <span>
              No payments match the selected status filter.
            </span>
          ) : (
            <span>
              No payment transactions have been recorded yet.
            </span>
          )
        ) : (
          <span>
            Filter your payment transactions by payment status.
          </span>
        )}

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="font-sans font-semibold text-forest underline-offset-4 transition-colors duration-200 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 motion-reduce:transition-none"
          >
            Clear filter
          </button>
        ) : null}
      </div>
    </section>
  );
}
