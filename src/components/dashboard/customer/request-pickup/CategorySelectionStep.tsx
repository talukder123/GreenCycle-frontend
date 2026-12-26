"use client";

import { Check, CircleAlert, RefreshCw, Tags } from "lucide-react";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { StepErrorBanner } from "@/components/dashboard/customer/request-pickup/StepErrorBanner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { formatPricePerKg, type Category } from "@/lib/categories";
import { cn } from "@/lib/utils";

type CategorySelectionStepProps = {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedCategoryIds: string[];
  onToggleCategory: (categoryId: string) => void;
  errorMessage?: string;
};

function CategoryGridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-lg border border-deep-green/15 bg-white shadow-sm"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex items-center justify-between gap-3 pt-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategorySelectionStep({
  categories,
  isLoading,
  error,
  onRetry,
  selectedCategoryIds,
  onToggleCategory,
  errorMessage,
}: CategorySelectionStepProps) {
  const selectedCount = categories.filter((category) =>
    selectedCategoryIds.includes(category._id)
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-deep-green/15 bg-slate-50 px-3 py-2">
        <p className="font-sans text-sm leading-6 text-ink/65">
          Only active waste categories are shown. Select every category
          included in this pickup.
        </p>
        <span className="inline-flex h-6 shrink-0 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
          {selectedCount} selected
        </span>
      </div>

      {isLoading ? (
        <CategoryGridSkeleton />
      ) : error ? (
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load waste categories
            </AlertTitle>
            <AlertDescription>{error}</AlertDescription>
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
      ) : categories.length === 0 ? (
        <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-white py-10">
          <EmptyMedia
            variant="icon"
            className="rounded-md! bg-mint/30 text-forest"
          >
            <Tags aria-hidden="true" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="font-heading text-base font-bold text-midnight">
              No active waste categories
            </EmptyTitle>
            <EmptyDescription>
              Waste categories are not available for collection right now.
              Please check back later or refresh this list.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh categories
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const isSelected = selectedCategoryIds.includes(
              category._id
            );

            return (
              <li key={category._id} className="h-full">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onToggleCategory(category._id)}
                  className={cn(
                    "group flex h-full w-full flex-col overflow-hidden rounded-lg border bg-white text-left shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none",
                    isSelected
                      ? "border-forest ring-2 ring-forest/25"
                      : "border-deep-green/15 hover:border-forest/30"
                  )}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-deep-green/10 bg-slate-50">
                    <CategoryImage
                      src={category.image}
                      alt={`${category.name} waste category`}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute right-3 top-3 flex size-7 items-center justify-center rounded-md border shadow-sm",
                        isSelected
                          ? "border-forest bg-forest text-white"
                          : "border-white/70 bg-white/85 text-transparent"
                      )}
                    >
                      <Check className="size-4" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span className="block font-heading text-base font-bold tracking-tight text-midnight">
                      {category.name}
                    </span>
                    <span className="mt-1.5 line-clamp-2 font-sans text-sm leading-6 text-ink/65">
                      {category.description ||
                        "No description is available for this category."}
                    </span>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <span className="font-heading text-sm font-semibold text-forest">
                        {formatPricePerKg(category.pricePerKg)}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-[0.1em]",
                          isSelected
                            ? "border-forest/25 bg-mint/30 text-deep-green"
                            : "border-border bg-slate-50 text-ink/50"
                        )}
                      >
                        {isSelected ? "Selected" : "Select"}
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <StepErrorBanner message={errorMessage} />
    </div>
  );
}
