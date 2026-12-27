"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Layers,
  Plus,
  PowerOff,
  RefreshCw,
  Search,
  Tags,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryDeleteDialog } from "@/components/admin/categories/CategoryDeleteDialog";
import { CategoryListTable } from "@/components/admin/categories/CategoryListTable";
import { CategoryViewDialog } from "@/components/admin/categories/CategoryViewDialog";
import { Pagination } from "@/components/Pagination";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import {
  type Category,
  type CategoryStatusFilter,
} from "@/lib/categories";
import {
  categoriesApi,
  type CategorySortBy,
} from "@/lib/api/categories";
import { getApiErrorMessage } from "@/lib/api/client";
import type { SortOrderParam } from "@/lib/pagination";
import { formatCount } from "@/lib/requests";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_FILTER_LABELS: Record<CategoryStatusFilter, string> = {
  all: "All statuses",
  active: "Active",
  inactive: "Inactive",
};

type CategorySortOption =
  | "name-asc"
  | "name-desc"
  | "price-asc"
  | "price-desc"
  | "created-desc"
  | "created-asc";

const CATEGORY_SORT_LABELS: Record<CategorySortOption, string> = {
  "name-asc": "Name (A-Z)",
  "name-desc": "Name (Z-A)",
  "price-asc": "Price (low to high)",
  "price-desc": "Price (high to low)",
  "created-desc": "Newest first",
  "created-asc": "Oldest first",
};

const CATEGORY_SORT_OPTIONS: CategorySortOption[] = [
  "name-asc",
  "name-desc",
  "price-asc",
  "price-desc",
  "created-desc",
  "created-asc",
];

function getCategorySortParams(
  sort: CategorySortOption
): { sortBy: CategorySortBy; sortOrder: SortOrderParam } {
  switch (sort) {
    case "name-desc":
      return { sortBy: "name", sortOrder: "desc" };
    case "price-asc":
      return { sortBy: "pricePerKg", sortOrder: "asc" };
    case "price-desc":
      return { sortBy: "pricePerKg", sortOrder: "desc" };
    case "created-desc":
      return { sortBy: "createdAt", sortOrder: "desc" };
    case "created-asc":
      return { sortBy: "createdAt", sortOrder: "asc" };
    case "name-asc":
    default:
      return { sortBy: "name", sortOrder: "asc" };
  }
}

const primaryActionClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white transition-colors hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

function SummaryCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "brand" | "active" | "inactive";
}) {
  const iconClasses =
    tone === "active"
      ? "bg-mint/40 text-deep-green"
      : tone === "inactive"
        ? "bg-surface text-ink/55"
        : "bg-mint/25 text-forest";

  return (
    <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
            {label}
          </p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-midnight">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-md [&_svg]:size-5 ${iconClasses}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

function CategoryListLoading() {
  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-8 w-14" />
              </div>
              <Skeleton className="size-10 rounded-md" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-10 flex-1 rounded-md" />
          <Skeleton className="h-10 w-full rounded-md sm:w-44" />
        </div>
      </div>

      <div className="mt-6 space-y-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex items-center gap-4 rounded-md border border-border p-3"
          >
            <Skeleton className="h-12 w-16 shrink-0 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full max-w-md" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-md sm:block" />
          </div>
        ))}
      </div>
    </>
  );
}

function CategoryListAreaLoading() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
    >
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex items-center gap-4 rounded-md border border-border p-3"
        >
          <Skeleton className="h-12 w-16 shrink-0 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full max-w-md" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-md sm:block" />
        </div>
      ))}
    </div>
  );
}

function CategoryListError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
      <Alert
        variant="destructive"
        className="rounded-md border-destructive/20 bg-destructive/5"
      >
        <CircleAlert />
        <AlertTitle className="font-heading font-semibold">
          Could not load categories
        </AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>

      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      ) : null}
    </div>
  );
}

function CategoryEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <Empty className="mt-6 rounded-lg! border border-dashed border-deep-green/25 bg-white py-12 shadow-sm">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        <Tags aria-hidden="true" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className="font-heading text-base font-bold text-midnight">
          {title}
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{action}</EmptyContent>
    </Empty>
  );
}

export function ManageCategories() {
  const [summaryCounts, setSummaryCounts] = useState({
    total: 0,
    active: 0,
  });
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<CategoryStatusFilter>("all");
  const [sort, setSort] =
    useState<CategorySortOption>("name-asc");
  const [viewingCategory, setViewingCategory] = useState<Category | null>(
    null
  );
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "deactivate" | "delete" | null
  >(null);

  const {
    page,
    limit,
    result,
    isLoading,
    error: loadError,
    setPage,
    setLimit,
    resetPage,
    reload,
  } = usePaginatedList<Category>({
    load: ({ page: requestedPage, limit: requestedLimit }) => {
      const sortParams = getCategorySortParams(sort);

      return categoriesApi.getAll({
        page: requestedPage,
        limit: requestedLimit,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        sortBy: sortParams.sortBy,
        sortOrder: sortParams.sortOrder,
      });
    },
    getErrorMessage: (error) =>
      getApiErrorMessage(
        error,
        "We could not load the category list. Please try again."
      ),
    queryKey: `${search}|${statusFilter}|${sort}`,
  });

  const categories = useMemo(
    () => result?.items ?? [],
    [result]
  );
  const totalItems = result?.totalItems ?? 0;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();

      if (trimmed === search) {
        return;
      }

      resetPage();
      setSearch(trimmed);
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, search, resetPage]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      categoriesApi.getActive(),
      categoriesApi.getAll({ page: 1, limit: 1 }),
    ])
      .then(([activeItems, totalResult]) => {
        if (cancelled) return;
        const total = totalResult.totalItems;
        setSummaryCounts({
          total,
          active: Math.min(activeItems.length, total),
        });
      })
      .catch(() => {
        if (cancelled) return;
        setSummaryCounts({ total: 0, active: 0 });
      });

    return () => {
      cancelled = true;
    };
  }, [summaryReloadKey]);

  const summary = useMemo(
    () => ({
      total: summaryCounts.total,
      active: summaryCounts.active,
      inactive: Math.max(
        0,
        summaryCounts.total - summaryCounts.active
      ),
    }),
    [summaryCounts]
  );

  const hasAppliedFilters =
    search.length > 0 || statusFilter !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;
  const rangeStart =
    result && totalItems > 0
      ? (result.page - 1) * result.limit + 1
      : 0;
  const rangeEnd =
    result && totalItems > 0
      ? Math.min(result.page * result.limit, totalItems)
      : 0;

  function handleRetry() {
    reload();
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
  }

  function handleStatusFilterChange(value: CategoryStatusFilter) {
    resetPage();
    setStatusFilter(value);
  }

  function handleSortChange(value: CategorySortOption) {
    resetPage();
    setSort(value);
  }

  function clearFilters() {
    setSearchInput("");
    resetPage();
    setSearch("");
    setStatusFilter("all");
  }

  function openDeleteDialog(category: Category) {
    setDeleteError(null);
    setDeletingCategory(category);
  }

  async function handleDeactivate(category: Category) {
    if (pendingAction) return;

    setPendingAction("deactivate");
    setDeleteError(null);

    try {
      const updated = await categoriesApi.update(category._id, {
        isActive: false,
      });

      setDeletingCategory(null);
      toast.success("Category deactivated", {
        description: `"${updated.name}" is now hidden from new collection requests. Existing request history stays intact.`,
      });
      setSummaryReloadKey((current) => current + 1);
      reload();
    } catch (error) {
      toast.error("Could not deactivate category", {
        description: getApiErrorMessage(error, "Please try again."),
      });
    } finally {
      setPendingAction(null);
    }
  }

  async function handleDelete(category: Category) {
    if (pendingAction) return;

    setPendingAction("delete");
    setDeleteError(null);

    try {
      await categoriesApi.delete(category._id);
      setDeletingCategory(null);
      toast.success("Category deleted", {
        description: `"${category.name}" was permanently deleted.`,
      });
      setSummaryReloadKey((current) => current + 1);

      if (categories.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (error) {
      const message = getApiErrorMessage(error, "Please try again.");
      setDeleteError(message);
      toast.error("Could not delete category", {
        description: message,
      });
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Admin Dashboard
            </Link>

            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
              Manage Waste Categories
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              Create, update, and control the waste categories available for
              collection requests. Deactivate categories with existing history
              instead of deleting them.
            </p>
          </div>

          <Link
            href="/admin/categories/create"
            className={`${primaryActionClasses} shrink-0 self-start sm:self-auto`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add New Category
          </Link>
        </div>

        {isLoading && !result ? (
          <CategoryListLoading />
        ) : loadError ? (
          <CategoryListError message={loadError} onRetry={handleRetry} />
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <SummaryCard
                label="Total Categories"
                value={summary.total}
                icon={<Layers aria-hidden="true" />}
                tone="brand"
              />
              <SummaryCard
                label="Active Categories"
                value={summary.active}
                icon={<CheckCircle2 aria-hidden="true" />}
                tone="active"
              />
              <SummaryCard
                label="Inactive Categories"
                value={summary.inactive}
                icon={<PowerOff aria-hidden="true" />}
                tone="inactive"
              />
            </div>

            <div className="mt-6 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="category-search"
                    type="search"
                    value={searchInput}
                    onChange={(event) =>
                      handleSearchChange(event.target.value)
                    }
                    placeholder="Search categories by name..."
                    aria-label="Search categories by name"
                    className="h-10 rounded-md! border-deep-green/15 bg-surface/70 pl-9 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15"
                  />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <span className="hidden font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50 xl:inline">
                      Status
                    </span>
                    <Select
                      value={statusFilter}
                      onValueChange={(value) => {
                        handleStatusFilterChange(
                          value === "active" || value === "inactive"
                            ? value
                            : "all"
                        );
                      }}
                    >
                      <SelectTrigger
                        aria-label="Filter categories by status"
                        className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15 sm:w-44!"
                      >
                        <SelectValue>
                          {(value) =>
                            STATUS_FILTER_LABELS[
                              value as CategoryStatusFilter
                            ] ?? "All statuses"
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-md!">
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50 xl:inline">
                      Sort
                    </span>
                    <Select
                      value={sort}
                      onValueChange={(value) => {
                        if (
                          typeof value === "string" &&
                          value in CATEGORY_SORT_LABELS
                        ) {
                          handleSortChange(
                            value as CategorySortOption
                          );
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label="Sort categories"
                        className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15 sm:w-48!"
                      >
                        <SelectValue>
                          {(value) =>
                            typeof value === "string" &&
                            value in CATEGORY_SORT_LABELS
                              ? CATEGORY_SORT_LABELS[
                                  value as CategorySortOption
                                ]
                              : CATEGORY_SORT_LABELS["name-asc"]
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-md!">
                        {CATEGORY_SORT_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {CATEGORY_SORT_LABELS[option]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-ink/55">
                <span>
                  Showing{" "}
                  <strong className="font-semibold text-ink">
                    {formatCount(rangeStart)}–{formatCount(rangeEnd)}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-semibold text-ink">
                    {formatCount(totalItems)}
                  </strong>{" "}
                  categories
                </span>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>
            </div>

            {isLoading ? (
              <CategoryListAreaLoading />
            ) : totalItems === 0 && hasAppliedFilters ? (
              <CategoryEmptyState
                title="No matching categories"
                description="No categories match your current search or status filter. Try a different name or clear the filters."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                    className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : totalItems === 0 ? (
              <CategoryEmptyState
                title="No categories yet"
                description="Create the first waste category so customers can request collections."
                action={
                  <Link
                    href="/admin/categories/create"
                    className={primaryActionClasses}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add New Category
                  </Link>
                }
              />
            ) : categories.length === 0 ? (
              <CategoryEmptyState
                title="No matching categories"
                description="No categories match your current search or status filter. Try a different name or clear the filters."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                    className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <CategoryListTable
                categories={categories}
                onView={setViewingCategory}
                onDelete={openDeleteDialog}
              />
            )}

            {totalItems > 0 ? (
              <div className="mt-4 overflow-hidden rounded-lg border border-deep-green/15 bg-white shadow-sm">
                <Pagination
                  className="border-t-0"
                  page={result?.page ?? page}
                  totalPages={result?.totalPages ?? 0}
                  totalItems={totalItems}
                  limit={result?.limit ?? limit}
                  itemLabel="categories"
                  onPageChange={setPage}
                  onPageSizeChange={setLimit}
                  disabled={isLoading}
                />
              </div>
            ) : null}
          </>
        )}
      </section>

      <CategoryViewDialog
        category={viewingCategory}
        onOpenChange={(open) => {
          if (!open) setViewingCategory(null);
        }}
      />

      <CategoryDeleteDialog
        category={deletingCategory}
        error={deleteError}
        pendingAction={pendingAction}
        onOpenChange={(open) => {
          if (!open && !pendingAction) {
            setDeletingCategory(null);
            setDeleteError(null);
          }
        }}
        onDeactivate={handleDeactivate}
        onDelete={handleDelete}
      />
    </div>
  );
}
