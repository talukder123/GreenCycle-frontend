"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Layers,
  MapPin,
  Plus,
  PowerOff,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { AreaDeleteDialog } from "@/components/admin/areas/AreaDeleteDialog";
import { AreaListTable } from "@/components/admin/areas/AreaListTable";
import { AreaStatusDialog } from "@/components/admin/areas/AreaStatusDialog";
import { AreaViewDialog } from "@/components/admin/areas/AreaViewDialog";
import { areasApi } from "@/lib/api/areas";
import {
  ApiError,
  getApiErrorMessage,
} from "@/lib/api/client";
import type { Area, AreaStatusFilter } from "@/lib/areas";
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

const STATUS_FILTER_LABELS: Record<AreaStatusFilter, string> = {
  all: "All statuses",
  active: "Active",
  inactive: "Inactive",
};

const primaryActionClasses =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white transition-colors hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const REFERENCED_AREA_MESSAGE =
  "This service area is referenced by existing collection requests, so it cannot be deleted. Deactivate it instead to hide it from new requests while keeping historical request details intact.";

function getAreaDeleteErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 409) {
    return REFERENCED_AREA_MESSAGE;
  }

  const message = getApiErrorMessage(
    error,
    "We could not delete this service area. Please try again."
  );

  if (
    message ===
    "Area is referenced by existing collection requests"
  ) {
    return REFERENCED_AREA_MESSAGE;
  }

  return message;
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

function AreaListLoading() {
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

function AreaListError({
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
          Could not load service areas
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

function AreaEmptyState({
  title,
  description,
  action,
}: {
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
        <MapPin aria-hidden="true" />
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

export function ManageAreas() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<AreaStatusFilter>("all");
  const [viewingArea, setViewingArea] = useState<Area | null>(
    null
  );
  const [statusTarget, setStatusTarget] = useState<Area | null>(
    null
  );
  const [deletingArea, setDeletingArea] = useState<Area | null>(
    null
  );
  const [pendingAction, setPendingAction] = useState<
    "status" | "delete" | null
  >(null);
  const [dialogError, setDialogError] = useState<string | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    areasApi
      .getAll()
      .then((items) => {
        if (cancelled) return;
        setAreas(items);
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(
            error,
            "We could not load the service area list. Please try again."
          )
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const summary = useMemo(
    () => ({
      total: areas.length,
      active: areas.filter((area) => area.isActive).length,
      inactive: areas.filter((area) => !area.isActive).length,
    }),
    [areas]
  );

  const filteredAreas = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return areas.filter((area) => {
      const matchesSearch =
        !query ||
        area.name.toLowerCase().includes(query) ||
        area.city.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active"
          ? area.isActive
          : !area.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [areas, searchTerm, statusFilter]);

  const hasActiveFilters =
    searchTerm.trim().length > 0 || statusFilter !== "all";

  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }

  function clearFilters() {
    setSearchTerm("");
    setStatusFilter("all");
  }

  function openStatusDialog(area: Area) {
    if (pendingAction) return;
    setDialogError(null);
    setStatusTarget(area);
  }

  function handleStatusOpenChange(open: boolean) {
    if (!open && pendingAction) return;
    if (!open) {
      setStatusTarget(null);
      setDialogError(null);
    }
  }

  function openDeleteDialog(area: Area) {
    if (pendingAction) return;
    setDialogError(null);
    setDeletingArea(area);
  }

  function handleDeleteOpenChange(open: boolean) {
    if (!open && pendingAction) return;
    if (!open) {
      setDeletingArea(null);
      setDialogError(null);
    }
  }

  async function handleConfirmStatus(area: Area) {
    if (pendingAction) return;

    setPendingAction("status");
    setDialogError(null);
    const nextActive = !area.isActive;

    try {
      const updated = await areasApi.updateStatus(
        area._id,
        nextActive
      );

      setAreas((current) =>
        current.map((item) =>
          item._id === updated._id ? updated : item
        )
      );
      setStatusTarget(null);
      toast.success(
        nextActive
          ? "Service area activated"
          : "Service area deactivated",
        {
          description: nextActive
            ? `"${updated.name}" is now available for new collection requests.`
            : `"${updated.name}" is now hidden from new collection requests. Existing requests keep their saved area details.`,
        }
      );
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We could not update this service area's status. Please try again."
      );

      setDialogError(message);
      toast.error(
        nextActive
          ? "Could not activate service area"
          : "Could not deactivate service area",
        { description: message }
      );
    } finally {
      setPendingAction(null);
    }
  }

  async function handleDelete(area: Area) {
    if (pendingAction) return;

    setPendingAction("delete");
    setDialogError(null);

    try {
      await areasApi.delete(area._id);
      setAreas((current) =>
        current.filter((item) => item._id !== area._id)
      );
      setDeletingArea(null);
      toast.success("Service area deleted", {
        description: `"${area.name}" was permanently deleted.`,
      });
    } catch (error) {
      const message = getAreaDeleteErrorMessage(error);

      setDialogError(message);
      toast.error("Could not delete service area", {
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
              Manage Service Areas
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              Create, update, and control the service areas available
              for collection requests. Only active areas can be
              selected for new requests; existing requests keep their
              saved area information.
            </p>
          </div>

          <Link
            href="/admin/areas/create"
            className={`${primaryActionClasses} shrink-0 self-start sm:self-auto`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add New Area
          </Link>
        </div>

        {isLoading ? (
          <AreaListLoading />
        ) : loadError ? (
          <AreaListError
            message={loadError}
            onRetry={handleRetry}
          />
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <SummaryCard
                label="Total Service Areas"
                value={summary.total}
                icon={<Layers aria-hidden="true" />}
                tone="brand"
              />
              <SummaryCard
                label="Active Service Areas"
                value={summary.active}
                icon={<CheckCircle2 aria-hidden="true" />}
                tone="active"
              />
              <SummaryCard
                label="Inactive Service Areas"
                value={summary.inactive}
                icon={<PowerOff aria-hidden="true" />}
                tone="inactive"
              />
            </div>

            <div className="mt-6 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="area-search"
                    type="search"
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                    placeholder="Search areas by name or city/district..."
                    aria-label="Search service areas by name or city or district"
                    className="h-10 rounded-md! border-deep-green/15 bg-surface/70 pl-9 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50 sm:inline">
                    Status
                  </span>
                  <Select
                    value={statusFilter}
                    onValueChange={(value) => {
                      setStatusFilter(
                        value === "active" || value === "inactive"
                          ? value
                          : "all"
                      );
                    }}
                  >
                    <SelectTrigger
                      aria-label="Filter service areas by status"
                      className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15 sm:w-44!"
                    >
                      <SelectValue>
                        {(value) =>
                          STATUS_FILTER_LABELS[
                            value as AreaStatusFilter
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
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-ink/55">
                <span>
                  Showing{" "}
                  <strong className="font-semibold text-ink">
                    {filteredAreas.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-semibold text-ink">
                    {areas.length}
                  </strong>{" "}
                  service areas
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

            {areas.length === 0 ? (
              <AreaEmptyState
                title="No service areas yet"
                description="Create the first service area so customers can choose where collection pickups are available."
                action={
                  <Link
                    href="/admin/areas/create"
                    className={primaryActionClasses}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add New Area
                  </Link>
                }
              />
            ) : filteredAreas.length === 0 ? (
              <AreaEmptyState
                title="No matching service areas"
                description="No service areas match your current search or status filter. Try a different name, city, or district, or clear the filters."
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
              <AreaListTable
                areas={filteredAreas}
                onView={setViewingArea}
                onStatusChange={openStatusDialog}
                onDelete={openDeleteDialog}
              />
            )}
          </>
        )}
      </section>

      <AreaViewDialog
        area={viewingArea}
        onOpenChange={(open) => {
          if (!open) setViewingArea(null);
        }}
      />

      <AreaStatusDialog
        area={statusTarget}
        pending={pendingAction === "status"}
        error={statusTarget ? dialogError : null}
        onOpenChange={handleStatusOpenChange}
        onConfirm={(area) => void handleConfirmStatus(area)}
      />

      <AreaDeleteDialog
        area={deletingArea}
        pending={pendingAction === "delete"}
        error={deletingArea ? dialogError : null}
        onOpenChange={handleDeleteOpenChange}
        onConfirm={(area) => void handleDelete(area)}
      />
    </div>
  );
}
