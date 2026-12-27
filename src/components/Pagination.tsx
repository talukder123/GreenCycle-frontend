"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination as PaginationPrimitive,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAGE_SIZE_OPTIONS, isPageSize } from "@/lib/pagination";
import { formatCount } from "@/lib/requests";
import { cn } from "@/lib/utils";

type PaginationItemValue = number | "ellipsis";

function buildPaginationItems(
  currentPage: number,
  totalPages: number
): PaginationItemValue[] {
  if (totalPages <= 0) {
    return [];
  }

  if (totalPages <= 5) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  const items: PaginationItemValue[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    items.push("ellipsis");
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < totalPages - 1) {
    items.push("ellipsis");
  }

  items.push(totalPages);

  return items;
}

const navButtonClasses =
  "h-9 rounded-md border border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green shadow-xs transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none";

const pageButtonClasses =
  "h-9 w-9 rounded-md border border-forest/20 bg-white px-0 font-heading text-xs font-semibold text-deep-green shadow-xs transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none";

const activePageButtonClasses =
  "h-9 w-9 rounded-md border border-forest bg-forest px-0 font-heading text-xs font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const selectTriggerClasses =
  "h-9! w-[78px]! rounded-md! border-forest/25 bg-white px-2.5 font-heading text-xs font-semibold text-deep-green shadow-xs focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function Pagination({
  page,
  totalPages,
  totalItems,
  limit,
  onPageChange,
  onPageSizeChange,
  itemLabel = "items",
  className,
  disabled = false,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (limit: number) => void;
  itemLabel?: string;
  className?: string;
  disabled?: boolean;
}) {
  const safeTotalPages = Math.max(totalPages, 1);
  const safePage = Math.min(
    Math.max(page, 1),
    safeTotalPages
  );
  const start =
    totalItems === 0 ? 0 : (safePage - 1) * limit + 1;
  const end =
    totalItems === 0
      ? 0
      : Math.min(safePage * limit, totalItems);
  const items = buildPaginationItems(safePage, safeTotalPages);

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5",
        className
      )}
    >
      <p className="font-sans text-xs leading-5 text-ink/55">
        Page{" "}
        <strong className="font-semibold text-ink">
          {safePage}
        </strong>{" "}
        of{" "}
        <strong className="font-semibold text-ink">
          {safeTotalPages}
        </strong>
        <span className="block sm:inline">
          {" "}
          · Showing {formatCount(start)}–{formatCount(end)} of{" "}
          {formatCount(totalItems)} {itemLabel}
        </span>
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        {onPageSizeChange ? (
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs text-ink/55">
              Rows per page
            </span>
            <Select
              value={String(limit)}
              onValueChange={(value) => {
                const nextLimit = Number(value);

                if (isPageSize(nextLimit)) {
                  onPageSizeChange(nextLimit);
                }
              }}
            >
              <SelectTrigger
                aria-label="Rows per page"
                className={selectTriggerClasses}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-md!">
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <PaginationPrimitive className="mx-0! w-auto! justify-center sm:justify-end">
          <PaginationContent className="gap-1">
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                disabled={disabled || safePage <= 1}
                onClick={() => onPageChange(safePage - 1)}
                aria-label="Go to previous page"
                className={navButtonClasses}
              >
                <ChevronLeft
                  className="size-4"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Previous</span>
              </Button>
            </PaginationItem>

            {items.map((item, index) =>
              item === "ellipsis" ? (
                <PaginationItem
                  key={`ellipsis-${index}`}
                  className="hidden sm:block"
                >
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem
                  key={item}
                  className="hidden sm:block"
                >
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-current={
                      item === safePage ? "page" : undefined
                    }
                    onClick={() => {
                      if (item !== safePage) {
                        onPageChange(item);
                      }
                    }}
                    className={
                      item === safePage
                        ? activePageButtonClasses
                        : pageButtonClasses
                    }
                  >
                    <span className="sr-only">Go to page </span>
                    {item}
                  </Button>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                disabled={disabled || safePage >= safeTotalPages}
                onClick={() => onPageChange(safePage + 1)}
                aria-label="Go to next page"
                className={navButtonClasses}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight
                  className="size-4"
                  aria-hidden="true"
                />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </PaginationPrimitive>
      </div>
    </div>
  );
}
