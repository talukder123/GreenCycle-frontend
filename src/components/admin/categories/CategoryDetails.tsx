"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, RefreshCw, Tags } from "lucide-react";
import { CategoryForm } from "@/components/admin/categories/CategoryForm";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { CategoryStatusBadge } from "@/components/admin/categories/CategoryStatusBadge";
import { categoriesApi } from "@/lib/api/categories";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import {
  formatCategoryDate,
  formatPricePerKg,
  type Category,
} from "@/lib/categories";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type CategoryDetailsProps = {
  categoryId: string;
};

export function CategoryDetails({ categoryId }: CategoryDetailsProps) {
  const [category, setCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    categoriesApi
      .getById(categoryId)
      .then((item) => {
        if (cancelled) return;
        setCategory(item);
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setCategory(null);

        if (error instanceof ApiError && error.status === 404) {
          setLoadError(
            "This category could not be found. It may have been deleted."
          );
        } else {
          setLoadError(
            getApiErrorMessage(
              error,
              "We could not load this category. Please try again."
            )
          );
        }

        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Manage Categories
          </Link>

          <p className="mt-4 inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            Category details
          </p>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-midnight">
                {category ? category.name : "Category Details"}
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
                Review this category and update its details, image, pricing, or
                active status.
              </p>
            </div>
            {category ? (
              <CategoryStatusBadge isActive={category.isActive} />
            ) : null}
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
              <Skeleton className="aspect-[4/3] w-full rounded-md" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
              <div className="mt-4 space-y-3 border-t border-border pt-4">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-3"
                  >
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-deep-green/15 bg-white p-6 shadow-sm sm:p-8">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="mt-2 h-4 w-72 max-w-full" />
              <div className="mt-5 space-y-4">
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-28 w-full rounded-md" />
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-11 w-40 rounded-md" />
              </div>
            </div>
          </div>
        ) : loadError ? (
          <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not load category
              </AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleRetry}
                className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
              <Link
                href="/admin/categories"
                className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-deep-green/15 bg-white px-2.5 font-heading text-sm font-semibold text-ink transition-colors hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Manage Categories
              </Link>
            </div>
          </div>
        ) : category ? (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-surface">
                <CategoryImage
                  src={category.image}
                  alt={`${category.name} category`}
                />
              </div>

              <p className="mt-4 text-sm leading-6 text-ink/70">
                {category.description}
              </p>

              <dl className="mt-4 space-y-3 border-t border-border pt-4">
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Price per kg
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {formatPricePerKg(category.pricePerKg)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Status
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {category.isActive ? "Active" : "Inactive"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Created
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {formatCategoryDate(category.createdAt)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Last updated
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {formatCategoryDate(category.updatedAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-deep-green/15 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-heading text-lg font-bold text-midnight">
                Edit category
              </h2>
              <p className="mt-1 text-sm leading-6 text-ink/60">
                Update the information shown to customers when this category is
                active.
              </p>

              <div className="mt-5">
                <CategoryForm
                  mode="edit"
                  category={category}
                  onSuccess={(updated) => setCategory(updated)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-deep-green/25 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-mint/30 text-forest">
              <Tags className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-bold text-midnight">
              Category unavailable
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/65">
              The category details are not available right now. Please return
              to the category list.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
