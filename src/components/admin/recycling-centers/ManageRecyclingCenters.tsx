"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Plus,
  PowerOff,
  RefreshCw,
  Search,
  Warehouse,
} from "lucide-react";
import { RecyclingCenterFormDialog } from "@/components/admin/recycling-centers/RecyclingCenterFormDialog";
import { RecyclingCenterListTable } from "@/components/admin/recycling-centers/RecyclingCenterListTable";
import { RecyclingCenterStatusDialog } from "@/components/admin/recycling-centers/RecyclingCenterStatusDialog";
import { Pagination } from "@/components/Pagination";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import {
  recyclingCentersApi,
  type RecyclingCenterSortBy,
} from "@/lib/api/recycling-centers";
import { getApiErrorMessage } from "@/lib/api/client";
import type { SortOrderParam } from "@/lib/pagination";
import { formatCount } from "@/lib/requests";
import type {
  RecyclingCenter,
  RecyclingCenterStatusFilter,
} from "@/lib/recycling-centers";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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

const STATUS_FILTER_LABELS: Record<RecyclingCenterStatusFilter, string> = {
  all: "All statuses",
  active: "Active",
  inactive: "Inactive",
};

type RecyclingCenterSortOption =
  | "name-asc"
  | "name-desc"
  | "location-asc"
  | "location-desc"
  | "created-desc"
  | "created-asc";

const RECYCLING_CENTER_SORT_LABELS: Record<
  RecyclingCenterSortOption,
  string
> = {
  "name-asc": "Name (A-Z)",
  "name-desc": "Name (Z-A)",
  "location-asc": "Location (A-Z)",
  "location-desc": "Location (Z-A)",
  "created-desc": "Newest first",
  "created-asc": "Oldest first",
};

const RECYCLING_CENTER_SORT_OPTIONS: RecyclingCenterSortOption[] = [
  "name-asc",
  "name-desc",
  "location-asc",
  "location-desc",
  "created-desc",
  "created-asc",
];

function getRecyclingCenterSortParams(
  sort: RecyclingCenterSortOption
): { sortBy: RecyclingCenterSortBy; sortOrder: SortOrderParam } {
  switch (sort) {
    case "name-desc":
      return { sortBy: "name", sortOrder: "desc" };
    case "location-asc":
      return { sortBy: "location", sortOrder: "asc" };
    case "location-desc":
      return { sortBy: "location", sortOrder: "desc" };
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

function RecyclingCenterListAreaLoading() {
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
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full max-w-md" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-md sm:block" />
          <Skeleton className="hidden h-8 w-24 rounded-md lg:block" />
        </div>
      ))}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: ReactNode;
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
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-midnight tabular-nums">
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

function RecyclingCenterListLoading() {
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
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full max-w-md" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-md sm:block" />
            <Skeleton className="hidden h-8 w-24 rounded-md lg:block" />
          </div>
        ))}
      </div>
    </>
  );
}

function RecyclingCenterListError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
      <Alert
        variant="destructive"
        className="rounded-md border-destructive/20 bg-destructive/5"
      >
        <CircleAlert />
        <AlertTitle className="font-heading font-semibold">
          Could not load recycling centers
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
  );
}

function RecyclingCenterEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <Empty className="mt-6 rounded-lg! border border-dashed border-deep-green/25 bg-white py-12 shadow-sm">
      <EmptyMedia
        variant="icon"
        className="rounded-md! bg-mint/30 text-forest"
      >
        {icon}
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

export function ManageRecyclingCenters() {
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);
  const [summaryCounts, setSummaryCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<RecyclingCenterStatusFilter>("all");
  const [sort, setSort] =
    useState<RecyclingCenterSortOption>("name-asc");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingCenter, setEditingCenter] =
    useState<RecyclingCenter | null>(null);
  const [statusTarget, setStatusTarget] =
    useState<RecyclingCenter | null>(null);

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
  } = usePaginatedList<RecyclingCenter>({
    load: ({ page: requestedPage, limit: requestedLimit }) => {
      const sortParams = getRecyclingCenterSortParams(sort);

      return recyclingCentersApi.getAll({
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
        "We could not load the recycling center list. Please try again."
      ),
    queryKey: `${search}|${statusFilter}|${sort}`,
  });

  const centers = useMemo(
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

    recyclingCentersApi
      .getAllAcrossPages()
      .then((items) => {
        if (cancelled) return;
        const active = items.filter((center) => center.isActive).length;
        setSummaryCounts({
          total: items.length,
          active,
          inactive: items.length - active,
        });
      })
      .catch(() => {
        if (cancelled) return;
      });

    return () => {
      cancelled = true;
    };
  }, [summaryReloadKey]);

  const summary = useMemo(
    () => ({
      total: summaryCounts.total,
      active: summaryCounts.active,
      inactive: summaryCounts.inactive,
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

  function handleStatusFilterChange(
    value: RecyclingCenterStatusFilter
  ) {
    resetPage();
    setStatusFilter(value);
  }

  function handleSortChange(value: RecyclingCenterSortOption) {
    resetPage();
    setSort(value);
  }

  function clearFilters() {
    setSearchInput("");
    resetPage();
    setSearch("");
    setStatusFilter("all");
  }

  function refreshCenterList() {
    setSummaryReloadKey((current) => current + 1);
    reload();
  }

  function handleCreated() {
    refreshCenterList();
  }

  function handleUpdated() {
    refreshCenterList();
  }

  function handleStatusUpdated() {
    refreshCenterList();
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
              Manage Recycling Centers
            </h1>
          </div>

          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className={`${primaryActionClasses} shrink-0 self-start sm:self-auto`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Center
          </Button>
        </div>

        {isLoading && !result ? (
          <RecyclingCenterListLoading />
        ) : loadError ? (
          <RecyclingCenterListError
            message={loadError}
            onRetry={handleRetry}
          />
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <SummaryCard
                label="Total Recycling Centers"
                value={summary.total}
                icon={<Warehouse aria-hidden="true" />}
                tone="brand"
              />
              <SummaryCard
                label="Active Recycling Centers"
                value={summary.active}
                icon={<CheckCircle2 aria-hidden="true" />}
                tone="active"
              />
              <SummaryCard
                label="Inactive Recycling Centers"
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
                    id="recycling-center-search"
                    type="search"
                    value={searchInput}
                    onChange={(event) =>
                      handleSearchChange(event.target.value)
                    }
                    aria-label="Search recycling centers by name, location, or description"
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
                        aria-label="Filter recycling centers by status"
                        className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15 sm:w-44!"
                      >
                        <SelectValue>
                          {(value) =>
                            STATUS_FILTER_LABELS[
                              value as RecyclingCenterStatusFilter
                            ] ?? "All statuses"
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-md!">
                        <SelectItem value="all">
                          All statuses
                        </SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">
                          Inactive
                        </SelectItem>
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
                          value in RECYCLING_CENTER_SORT_LABELS
                        ) {
                          handleSortChange(
                            value as RecyclingCenterSortOption
                          );
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label="Sort recycling centers"
                        className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15 sm:w-48!"
                      >
                        <SelectValue>
                          {(value) =>
                            typeof value === "string" &&
                            value in RECYCLING_CENTER_SORT_LABELS
                              ? RECYCLING_CENTER_SORT_LABELS[
                                  value as RecyclingCenterSortOption
                                ]
                              : RECYCLING_CENTER_SORT_LABELS["name-asc"]
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-md!">
                        {RECYCLING_CENTER_SORT_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {RECYCLING_CENTER_SORT_LABELS[option]}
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
                  </strong>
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
              <RecyclingCenterListAreaLoading />
            ) : totalItems === 0 && hasAppliedFilters ? (
              <RecyclingCenterEmptyState
                icon={<Search aria-hidden="true" />}
                title="No matching recycling centers"
                description="No recycling centers match your current search or status filter. Try a different search or clear the filters."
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
              <RecyclingCenterEmptyState
                icon={<Warehouse aria-hidden="true" />}
                title="No recycling centers yet"
                description="Add the first recycling center so operators can select it when saving recycling records."
                action={
                  <Button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className={primaryActionClasses}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add Center
                  </Button>
                }
              />
            ) : centers.length === 0 ? (
              <RecyclingCenterEmptyState
                icon={<Search aria-hidden="true" />}
                title="No matching recycling centers"
                description="No recycling centers match your current search or status filter. Try a different search or clear the filters."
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
              <RecyclingCenterListTable
                centers={centers}
                onEdit={setEditingCenter}
                onStatusChange={setStatusTarget}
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
                  itemLabel="recycling centers"
                  onPageChange={setPage}
                  onPageSizeChange={setLimit}
                  disabled={isLoading}
                />
              </div>
            ) : null}
          </>
        )}
      </section>

      {createOpen ? (
        <RecyclingCenterFormDialog
          mode="create"
          onOpenChange={(open) => {
            if (!open) setCreateOpen(false);
          }}
          onSaved={handleCreated}
        />
      ) : null}

      {editingCenter ? (
        <RecyclingCenterFormDialog
          key={editingCenter._id}
          mode="edit"
          center={editingCenter}
          onOpenChange={(open) => {
            if (!open) setEditingCenter(null);
          }}
          onSaved={handleUpdated}
        />
      ) : null}

      {statusTarget ? (
        <RecyclingCenterStatusDialog
          key={statusTarget._id}
          center={statusTarget}
          onOpenChange={(open) => {
            if (!open) setStatusTarget(null);
          }}
          onUpdated={handleStatusUpdated}
        />
      ) : null}
    </div>
  );
}
