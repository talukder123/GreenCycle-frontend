"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  MapPin,
  PowerOff,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { AreaForm } from "@/components/admin/areas/AreaForm";
import { AreaStatusBadge } from "@/components/admin/areas/AreaStatusBadge";
import { AreaStatusDialog } from "@/components/admin/areas/AreaStatusDialog";
import { areasApi } from "@/lib/api/areas";
import {
  ApiError,
  getApiErrorMessage,
} from "@/lib/api/client";
import { formatAreaDate, type Area } from "@/lib/areas";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type AreaDetailsProps = {
  areaId: string;
};

export function AreaDetails({ areaId }: AreaDetailsProps) {
  const [area, setArea] = useState<Area | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(
    null
  );
  const [reloadKey, setReloadKey] = useState(0);
  const [statusTarget, setStatusTarget] = useState<Area | null>(
    null
  );
  const [isUpdatingStatus, setIsUpdatingStatus] =
    useState(false);
  const [statusError, setStatusError] = useState<string | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    areasApi
      .getById(areaId)
      .then((item) => {
        if (cancelled) return;
        setArea(item);
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setArea(null);

        if (error instanceof ApiError && error.status === 404) {
          setLoadError(
            "This service area could not be found. It may have been deleted."
          );
        } else {
          setLoadError(
            getApiErrorMessage(
              error,
              "We could not load this service area. Please try again."
            )
          );
        }

        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [areaId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }

  function openStatusDialog() {
    if (!area || isUpdatingStatus) return;
    setStatusError(null);
    setStatusTarget(area);
  }

  function handleStatusOpenChange(open: boolean) {
    if (!open && isUpdatingStatus) return;
    if (!open) {
      setStatusTarget(null);
      setStatusError(null);
    }
  }

  async function handleConfirmStatus(target: Area) {
    if (isUpdatingStatus) return;

    setIsUpdatingStatus(true);
    setStatusError(null);
    const nextActive = !target.isActive;

    try {
      const updated = await areasApi.updateStatus(
        target._id,
        nextActive
      );

      setArea(updated);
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

      setStatusError(message);
      toast.error(
        nextActive
          ? "Could not activate service area"
          : "Could not deactivate service area",
        { description: message }
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  return (
    <div className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/admin/areas"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Manage Service Areas
          </Link>

          <p className="mt-4 inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-forest"
            />
            Service area details
          </p>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="break-words font-heading text-3xl font-bold tracking-tight text-midnight">
                {area ? area.name : "Service Area Details"}
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
                Review this service area and update its
                information. Activate or deactivate it with a
                confirmation so existing request history stays
                intact.
              </p>
            </div>
            {area ? (
              <AreaStatusBadge isActive={area.isActive} />
            ) : null}
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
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
              <Skeleton className="mt-5 h-10 w-full rounded-md" />
            </div>

            <div className="rounded-lg border border-deep-green/15 bg-white p-6 shadow-sm sm:p-8">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="mt-2 h-4 w-72 max-w-full" />
              <div className="mt-5 space-y-4">
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-28 w-full rounded-md" />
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
                Could not load service area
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
                href="/admin/areas"
                className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-deep-green/15 bg-white px-2.5 font-heading text-sm font-semibold text-ink transition-colors hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Manage Service Areas
              </Link>
            </div>
          </div>
        ) : area ? (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm">
              <p className="inline-flex items-start gap-2 font-sans text-sm leading-6 text-ink/75">
                <MapPin
                  className="mt-1 size-4 shrink-0 text-forest"
                  aria-hidden="true"
                />
                <span>{area.description}</span>
              </p>

              <dl className="mt-4 space-y-3 border-t border-border pt-4">
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    City / District
                  </dt>
                  <dd className="text-right font-heading text-sm font-semibold text-ink">
                    {area.city}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Status
                  </dt>
                  <dd className="text-right">
                    <AreaStatusBadge isActive={area.isActive} />
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Created
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {formatAreaDate(area.createdAt)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Last updated
                  </dt>
                  <dd className="font-heading text-sm font-semibold text-ink">
                    {formatAreaDate(area.updatedAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-border pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={openStatusDialog}
                  disabled={isUpdatingStatus}
                  className={
                    area.isActive
                      ? "h-10 w-full rounded-md border-amber-500/30 bg-amber-50 font-heading text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                      : "h-10 w-full rounded-md border-forest/25 bg-mint/20 font-heading text-sm font-semibold text-deep-green hover:bg-mint/40 disabled:opacity-60"
                  }
                >
                  {area.isActive ? (
                    <PowerOff
                      className="size-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2
                      className="size-4"
                      aria-hidden="true"
                    />
                  )}
                  {area.isActive
                    ? "Deactivate Area"
                    : "Activate Area"}
                </Button>
                <p className="mt-2 font-sans text-xs leading-5 text-ink/55">
                  {area.isActive
                    ? "Deactivating hides this area from new requests while keeping it visible in Admin."
                    : "Activating makes this area selectable for new customer requests."}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-deep-green/15 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-heading text-lg font-bold text-midnight">
                Edit service area
              </h2>
              <p className="mt-1 text-sm leading-6 text-ink/60">
                Update the name, city or district, and short
                description shown to customers when this area is
                active.
              </p>

              <div className="mt-5">
                <AreaForm
                  mode="edit"
                  area={area}
                  onSuccess={(updated) => setArea(updated)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-deep-green/25 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-mint/30 text-forest">
              <MapPin className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-bold text-midnight">
              Service area unavailable
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/65">
              The service area details are not available right now.
              Please return to the service area list.
            </p>
          </div>
        )}
      </section>

      <AreaStatusDialog
        area={statusTarget}
        pending={isUpdatingStatus}
        error={statusTarget ? statusError : null}
        onOpenChange={handleStatusOpenChange}
        onConfirm={(target) => void handleConfirmStatus(target)}
      />
    </div>
  );
}
