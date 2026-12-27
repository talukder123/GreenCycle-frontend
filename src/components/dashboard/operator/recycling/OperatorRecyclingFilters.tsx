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
import type { RecyclingProcessingStatusFilter } from "@/lib/recycling";
import { formatCount } from "@/lib/requests";

type OperatorRecyclingFiltersProps = {
  searchInput: string;
  onSearchChange: (value: string) => void;
  processingStatus: RecyclingProcessingStatusFilter;
  onProcessingStatusChange: (
    value: RecyclingProcessingStatusFilter
  ) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  isLoading: boolean;
  totalCount: number;
  filteredCount: number;
};

const labelClasses =
  "block font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

const searchInputClasses =
  "h-10 w-full rounded-md! border-deep-green/15 bg-surface/70 pl-9 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const selectTriggerClasses =
  "h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 px-3 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15";

const PROCESSING_STATUS_LABELS: Record<
  RecyclingProcessingStatusFilter,
  string
> = {
  all: "All statuses",
  pending: "Pending",
  processed: "Processed",
};

export function OperatorRecyclingFilters({
  searchInput,
  onSearchChange,
  processingStatus,
  onProcessingStatusChange,
  hasActiveFilters,
  onClearFilters,
  isLoading,
  totalCount,
  filteredCount,
}: OperatorRecyclingFiltersProps) {
  return (
    <section
      aria-label="Search and filter recycling requests"
      className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <label
            htmlFor="operator-recycling-search"
            className={labelClasses}
          >
            Search
          </label>
          <div className="relative mt-1.5">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="operator-recycling-search"
              name="search"
              type="search"
              autoComplete="off"
              maxLength={100}
              value={searchInput}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search"
              className={searchInputClasses}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="operator-recycling-processing-filter"
            className={labelClasses}
          >
            Processing Status
          </label>
          <Select
            value={processingStatus}
            onValueChange={(value) => {
              if (
                value === "all" ||
                value === "pending" ||
                value === "processed"
              ) {
                onProcessingStatusChange(value);
              }
            }}
          >
            <SelectTrigger
              id="operator-recycling-processing-filter"
              className={`${selectTriggerClasses} mt-1.5`}
            >
              <SelectValue placeholder="All statuses">
                {(value: unknown) =>
                  typeof value === "string" &&
                  value in PROCESSING_STATUS_LABELS
                    ? PROCESSING_STATUS_LABELS[
                        value as RecyclingProcessingStatusFilter
                      ]
                    : PROCESSING_STATUS_LABELS.all
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              <SelectItem value="all">
                {PROCESSING_STATUS_LABELS.all}
              </SelectItem>
              <SelectItem value="pending">
                {PROCESSING_STATUS_LABELS.pending}
              </SelectItem>
              <SelectItem value="processed">
                {PROCESSING_STATUS_LABELS.processed}
              </SelectItem>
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
        ) : filteredCount > 0 ? (
          <span>
            {hasActiveFilters ? (
              <>
                <strong className="font-semibold text-ink">
                  {formatCount(filteredCount)}
                </strong>{" "}
                of{" "}
                <strong className="font-semibold text-ink">
                  {formatCount(totalCount)}
                </strong>{" "}
                requests
              </>
            ) : (
              <>
                <strong className="font-semibold text-ink">
                  {formatCount(filteredCount)}
                </strong>{" "}
                {filteredCount === 1
                  ? "request"
                  : "requests"}
              </>
            )}
          </span>
        ) : totalCount === 0 ? (
          <span>No requests.</span>
        ) : (
          <span>No matching requests.</span>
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
