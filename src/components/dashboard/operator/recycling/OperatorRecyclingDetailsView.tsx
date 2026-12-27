"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Recycle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/dashboard/customer/request-pickup/FormField";
import {
  inputClasses,
  selectTriggerClasses,
  textareaClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestStatusBadge } from "@/components/requests/RequestStatusBadge";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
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
import { Textarea } from "@/components/ui/textarea";
import { useOperatorRecyclingDetails } from "@/hooks/use-operator-recycling-details";
import { getApiErrorMessage } from "@/lib/api/client";
import { recyclingApi } from "@/lib/api/recycling";
import { recyclingCentersApi } from "@/lib/api/recycling-centers";
import {
  MAX_PROCESSING_NOTES_LENGTH,
  getProcessingStatusMeta,
  getRecyclingProgress,
  hasValidActualWeight,
  parseRecyclingWeightInput,
  recyclingWeightsMatchActual,
  roundRecyclingWeight,
  type RecyclingItemInput,
  type RecyclingRequest,
} from "@/lib/recycling";
import type { RecyclingCenter } from "@/lib/recycling-centers";
import {
  formatDate,
  formatDateTime,
  formatWeightKg,
  getRequestPickupDate,
  type ItemProcessingStatus,
  type OperatorAssignedCustomerSummary,
  type RequestItem,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const backButtonClasses =
  "inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

const primaryActionClasses =
  "h-11 rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none";

type ItemDraft = {
  recyclableWeightKg: string;
  nonRecyclableWeightKg: string;
  recyclingCenterId: string;
  processingNotes: string;
};

type ItemFieldErrors = {
  recyclableWeightKg?: string;
  nonRecyclableWeightKg?: string;
  processingNotes?: string;
  actualWeight?: string;
  weightSum?: string;
};

type FormErrors = {
  items: Record<string, ItemFieldErrors>;
  form?: string;
};

const EMPTY_DRAFT: ItemDraft = {
  recyclableWeightKg: "",
  nonRecyclableWeightKg: "",
  recyclingCenterId: "",
  processingNotes: "",
};

const NO_CENTER_VALUE = "none";

function getCenterName(
  centerId: string | null | undefined,
  centers: RecyclingCenter[]
): string | null {
  if (typeof centerId !== "string" || centerId.length === 0) {
    return null;
  }

  const center = centers.find((item) => item._id === centerId);
  return center ? center.name : null;
}

function getSelectedCenterLabel(
  value: unknown,
  centers: RecyclingCenter[],
  fallbackName?: string | null
): string {
  if (typeof value !== "string" || value === NO_CENTER_VALUE) {
    return "No center";
  }

  const centerName = getCenterName(value, centers);

  if (centerName) {
    return centerName;
  }

  const fallback = fallbackName?.trim();
  return fallback && fallback.length > 0 ? fallback : "No center";
}

function getSavedCenterName(
  item: RequestItem,
  centers: RecyclingCenter[]
): string {
  const snapshot = item.recyclingCentre?.trim();

  if (snapshot) {
    return snapshot;
  }

  return getCenterName(item.recyclingCenterId, centers) ?? "—";
}

function buildInitialDrafts(
  items: RequestItem[]
): Record<string, ItemDraft> {
  return Object.fromEntries(
    items.map((item) => [
      item.categoryId,
      {
        recyclableWeightKg:
          typeof item.recyclableWeightKg === "number" &&
          Number.isFinite(item.recyclableWeightKg)
            ? String(item.recyclableWeightKg)
            : "",
        nonRecyclableWeightKg:
          typeof item.nonRecyclableWeightKg === "number" &&
          Number.isFinite(item.nonRecyclableWeightKg)
            ? String(item.nonRecyclableWeightKg)
            : "",
        recyclingCenterId:
          typeof item.recyclingCenterId === "string"
            ? item.recyclingCenterId
            : "",
        processingNotes: item.processingNotes ?? "",
      },
    ])
  );
}

function ProcessingStatusBadge({
  status,
}: {
  status: ItemProcessingStatus;
}) {
  const meta = getProcessingStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] ${meta.badgeClass}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${meta.dotClass}`}
      />
      {meta.label}
    </span>
  );
}

function formatOptionalWeight(
  value: number | null | undefined
): string {
  return hasValidActualWeight(value)
    ? formatWeightKg(value)
    : "—";
}

function RecyclingDetailsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only">
        Loading recycling request details...
      </span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-3 w-44" />
          <div className="flex gap-4 pt-1">
            <Skeleton className="h-6 w-24 rounded-md" />
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>
        </div>
      </div>

      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
        >
          <Skeleton className="h-6 w-48" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((__, fieldIndex) => (
              <div key={fieldIndex} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function buildValidation(
  request: RecyclingRequest,
  drafts: Record<string, ItemDraft>
): {
  itemErrors: Record<string, ItemFieldErrors>;
  payloadItems: RecyclingItemInput[];
} {
  const itemErrors: Record<string, ItemFieldErrors> = {};
  const payloadItems: RecyclingItemInput[] = [];

  for (const item of request.items) {
    if (item.processingStatus === "PROCESSED") {
      continue;
    }

    const draft = drafts[item.categoryId] ?? EMPTY_DRAFT;
    const errors: ItemFieldErrors = {};

    const actual = item.actualWeightKg;

    if (!hasValidActualWeight(actual)) {
      errors.actualWeight = "Actual weight unavailable.";
    }

    const recyclable = parseRecyclingWeightInput(
      draft.recyclableWeightKg
    );
    const nonRecyclable = parseRecyclingWeightInput(
      draft.nonRecyclableWeightKg
    );

    if (!recyclable.ok) {
      errors.recyclableWeightKg = recyclable.error;
    }

    if (!nonRecyclable.ok) {
      errors.nonRecyclableWeightKg = nonRecyclable.error;
    }

    const notes = draft.processingNotes.trim();

    if (notes.length > MAX_PROCESSING_NOTES_LENGTH) {
      errors.processingNotes = `Processing notes must be ${MAX_PROCESSING_NOTES_LENGTH} characters or fewer.`;
    }

    if (
      recyclable.ok &&
      nonRecyclable.ok &&
      hasValidActualWeight(actual) &&
      !recyclingWeightsMatchActual(
        actual,
        recyclable.weightKg,
        nonRecyclable.weightKg
      )
    ) {
      errors.weightSum = `Weights must add up to actual weight (${formatWeightKg(
        actual
      )}).`;
    }

    if (Object.keys(errors).length > 0) {
      itemErrors[item.categoryId] = errors;
    }

    payloadItems.push({
      categoryId: item.categoryId,
      recyclableWeightKg: recyclable.ok
        ? recyclable.weightKg
        : 0,
      nonRecyclableWeightKg: nonRecyclable.ok
        ? nonRecyclable.weightKg
        : 0,
      recyclingCenterId:
        draft.recyclingCenterId.trim().length > 0
          ? draft.recyclingCenterId.trim()
          : null,
      processingNotes: notes.length > 0 ? notes : null,
    });
  }

  return { itemErrors, payloadItems };
}

function RecyclingItemCard({
  item,
  editable,
  draft,
  errors,
  centers,
  centersLoading,
  centersError,
  onRetryCenters,
  onDraftChange,
}: {
  item: RequestItem;
  editable: boolean;
  draft: ItemDraft;
  errors?: ItemFieldErrors;
  centers: RecyclingCenter[];
  centersLoading: boolean;
  centersError: string | null;
  onRetryCenters: () => void;
  onDraftChange: (
    categoryId: string,
    patch: Partial<ItemDraft>
  ) => void;
}) {
  const categoryName =
    item.categoryNameSnapshot?.trim() || "Category";
  const actual = item.actualWeightKg;
  const hasActual = hasValidActualWeight(actual);

  const recyclableParse = parseRecyclingWeightInput(
    draft.recyclableWeightKg
  );
  const nonRecyclableParse = parseRecyclingWeightInput(
    draft.nonRecyclableWeightKg
  );
  const liveCombinedWeight =
    recyclableParse.ok && nonRecyclableParse.ok
      ? roundRecyclingWeight(
          recyclableParse.weightKg +
            nonRecyclableParse.weightKg
        )
      : null;
  const liveMatches =
    recyclableParse.ok &&
    nonRecyclableParse.ok &&
    hasActual
      ? recyclingWeightsMatchActual(
          actual,
          recyclableParse.weightKg,
          nonRecyclableParse.weightKg
        )
      : null;

  return (
    <li className="rounded-md border border-border bg-slate-50/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words font-heading text-sm font-semibold text-midnight">
            {categoryName}
          </p>
          <p className="mt-1 font-sans text-xs text-ink/55">
            Actual Weight:{" "}
            <span className="font-heading font-semibold text-ink tabular-nums">
              {formatOptionalWeight(actual)}
            </span>
          </p>
        </div>
        <ProcessingStatusBadge status={item.processingStatus} />
      </div>

      {errors?.actualWeight ? (
        <p
          role="alert"
          className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 font-sans text-xs font-medium text-destructive"
        >
          {errors.actualWeight}
        </p>
      ) : null}

      {editable ? (
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id={`recyclable-weight-${item.categoryId}`}
              label="Recyclable Weight"
              required
              error={errors?.recyclableWeightKg}
            >
              <div className="relative">
                <Input
                  id={`recyclable-weight-${item.categoryId}`}
                  name={`recyclableWeightKg-${item.categoryId}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.001"
                  value={draft.recyclableWeightKg}
                  onChange={(event) =>
                    onDraftChange(item.categoryId, {
                      recyclableWeightKg: event.target.value,
                    })
                  }
                  aria-invalid={Boolean(
                    errors?.recyclableWeightKg
                  )}
                  aria-describedby={
                    errors?.recyclableWeightKg
                      ? `recyclable-weight-${item.categoryId}-error`
                      : undefined
                  }
                  className={`${inputClasses} pr-10`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-sans text-xs text-ink/50"
                >
                  kg
                </span>
              </div>
            </FormField>

            <FormField
              id={`non-recyclable-weight-${item.categoryId}`}
              label="Non-Recyclable Weight"
              required
              error={errors?.nonRecyclableWeightKg}
            >
              <div className="relative">
                <Input
                  id={`non-recyclable-weight-${item.categoryId}`}
                  name={`nonRecyclableWeightKg-${item.categoryId}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.001"
                  value={draft.nonRecyclableWeightKg}
                  onChange={(event) =>
                    onDraftChange(item.categoryId, {
                      nonRecyclableWeightKg:
                        event.target.value,
                    })
                  }
                  aria-invalid={Boolean(
                    errors?.nonRecyclableWeightKg
                  )}
                  aria-describedby={
                    errors?.nonRecyclableWeightKg
                      ? `non-recyclable-weight-${item.categoryId}-error`
                      : undefined
                  }
                  className={`${inputClasses} pr-10`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-sans text-xs text-ink/50"
                >
                  kg
                </span>
              </div>
            </FormField>
          </div>

          {liveCombinedWeight !== null && hasActual ? (
            <div
              aria-live="polite"
              className={`rounded-md border px-3 py-2 font-sans text-xs leading-5 ${
                liveMatches === true
                  ? "border-forest/25 bg-mint/20 text-deep-green"
                  : "border-amber-500/30 bg-amber-50 text-amber-900"
              }`}
            >
              Total:{" "}
              <strong className="font-heading font-semibold tabular-nums">
                {formatWeightKg(liveCombinedWeight)}
              </strong>{" "}
              / Actual:{" "}
              <strong className="font-heading font-semibold tabular-nums">
                {formatWeightKg(actual)}
              </strong>
              {liveMatches ? "" : " · Mismatch"}
            </div>
          ) : null}

          {errors?.weightSum ? (
            <p
              role="alert"
              className="font-sans text-xs font-medium text-destructive"
            >
              {errors.weightSum}
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id={`recycling-center-${item.categoryId}`}
              label="Recycling Center"
              optional
            >
              {centersLoading ? (
                <div
                  role="status"
                  className="flex h-11 items-center gap-2 rounded-md border border-deep-green/15 bg-surface/70 px-3 font-sans text-sm text-ink/55"
                >
                  <LoaderCircle
                    className="size-4 shrink-0 motion-safe:animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Loading recycling centers...
                </div>
              ) : centersError ? (
                <div className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-1.5 font-sans text-xs text-destructive">
                  <span className="min-w-0 break-words">
                    {centersError}
                  </span>
                  <button
                    type="button"
                    onClick={onRetryCenters}
                    className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-destructive/30 bg-white px-2 font-heading text-[11px] font-semibold text-destructive transition-colors duration-200 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
                  >
                    <RefreshCw
                      className="size-3.5"
                      aria-hidden="true"
                    />
                    Retry
                  </button>
                </div>
              ) : centers.length === 0 ? (
                <div className="flex h-11 items-center rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 font-sans text-xs text-ink/55">
                  No active recycling centers
                </div>
              ) : (
                <Select
                  value={draft.recyclingCenterId || NO_CENTER_VALUE}
                  onValueChange={(value) =>
                    onDraftChange(item.categoryId, {
                      recyclingCenterId:
                        typeof value === "string" &&
                        value !== NO_CENTER_VALUE
                          ? value
                          : "",
                    })
                  }
                >
                  <SelectTrigger
                    id={`recycling-center-${item.categoryId}`}
                    className={selectTriggerClasses}
                  >
                    <SelectValue>
                      {(value: unknown) =>
                        getSelectedCenterLabel(
                          value,
                          centers,
                          item.recyclingCentre
                        )
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-md!">
                    <SelectItem value={NO_CENTER_VALUE}>
                      No center
                    </SelectItem>
                    {centers.map((center) => (
                      <SelectItem
                        key={center._id}
                        value={center._id}
                      >
                        {center.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </FormField>

            <FormField
              id={`processing-notes-${item.categoryId}`}
              label="Processing Notes"
              optional
              error={errors?.processingNotes}
            >
              <Textarea
                id={`processing-notes-${item.categoryId}`}
                name={`processingNotes-${item.categoryId}`}
                maxLength={MAX_PROCESSING_NOTES_LENGTH}
                value={draft.processingNotes}
                onChange={(event) =>
                  onDraftChange(item.categoryId, {
                    processingNotes: event.target.value,
                  })
                }
                aria-invalid={Boolean(errors?.processingNotes)}
                aria-describedby={
                  errors?.processingNotes
                    ? `processing-notes-${item.categoryId}-error`
                    : undefined
                }
                className={`${textareaClasses} min-h-11`}
              />
            </FormField>
          </div>
        </div>
      ) : (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className={labelClasses}>Recyclable Weight</dt>
            <dd className="mt-1 font-sans text-sm text-ink/75 tabular-nums">
              {formatOptionalWeight(item.recyclableWeightKg)}
            </dd>
          </div>
          <div>
            <dt className={labelClasses}>
              Non-Recyclable Weight
            </dt>
            <dd className="mt-1 font-sans text-sm text-ink/75 tabular-nums">
              {formatOptionalWeight(item.nonRecyclableWeightKg)}
            </dd>
          </div>
          <div>
            <dt className={labelClasses}>Recycling Center</dt>
            <dd className="mt-1 break-words font-sans text-sm text-ink/75">
              {getSavedCenterName(item, centers)}
            </dd>
          </div>
          <div>
            <dt className={labelClasses}>Processing Notes</dt>
            <dd className="mt-1 whitespace-pre-line break-words font-sans text-sm leading-6 text-ink/75">
              {item.processingNotes?.trim() || "—"}
            </dd>
          </div>
        </dl>
      )}
    </li>
  );
}

function DetailSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id={id}
          className="font-heading text-lg font-bold tracking-tight text-midnight"
        >
          {title}
        </h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function OperatorRecyclingDetailsView({
  requestId,
  customer,
  onBack,
}: {
  requestId: string;
  customer: OperatorAssignedCustomerSummary | null;
  onBack: () => void;
}) {
  const {
    request,
    setRequest,
    isLoading,
    isRefreshing,
    error,
    notFound,
    retry,
  } = useOperatorRecyclingDetails(requestId);

  const [drafts, setDrafts] = useState<
    Record<string, ItemDraft>
  >({});
  const [errors, setErrors] = useState<FormErrors>({
    items: {},
  });
  const [isSaving, setIsSaving] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<
    string | null
  >(null);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [centersLoading, setCentersLoading] = useState(true);
  const [centersError, setCentersError] = useState<string | null>(
    null
  );
  const [centersReloadKey, setCentersReloadKey] = useState(0);

  const initializedRequestIdRef = useRef<string | null>(null);
  const saveLockRef = useRef(false);
  const completeLockRef = useRef(false);

  useEffect(() => {
    if (!request) {
      return;
    }

    if (initializedRequestIdRef.current === request._id) {
      return;
    }

    initializedRequestIdRef.current = request._id;
    setDrafts(buildInitialDrafts(request.items));
  }, [request]);

  useEffect(() => {
    let cancelled = false;

    recyclingCentersApi
      .getActive()
      .then((items) => {
        if (cancelled) {
          return;
        }

        setCenters(items);
        setCentersError(null);
        setCentersLoading(false);
      })
      .catch((loadError: unknown) => {
        if (cancelled) {
          return;
        }

        setCentersError(
          getApiErrorMessage(
            loadError,
            "Could not load recycling centers."
          )
        );
        setCentersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [centersReloadKey]);

  function handleDraftChange(
    categoryId: string,
    patch: Partial<ItemDraft>
  ) {
    setDrafts((current) => ({
      ...current,
      [categoryId]: {
        ...(current[categoryId] ?? EMPTY_DRAFT),
        ...patch,
      },
    }));
    setErrors((current) => {
      const nextItems = { ...current.items };
      delete nextItems[categoryId];

      return { ...current, items: nextItems, form: undefined };
    });
  }

  function handleRetryCenters() {
    setCentersLoading(true);
    setCentersError(null);
    setCentersReloadKey((current) => current + 1);
  }

  async function handleSave() {
    if (
      !request ||
      request.status !== "PAID" ||
      saveLockRef.current
    ) {
      return;
    }

    const pendingCount = request.items.filter(
      (item) => item.processingStatus !== "PROCESSED"
    ).length;

    if (pendingCount === 0) {
      return;
    }

    const validation = buildValidation(request, drafts);
    setErrors({ items: validation.itemErrors });

    if (Object.keys(validation.itemErrors).length > 0) {
      toast.error("Check recycling details", {
        description: "Fix highlighted fields.",
      });
      return;
    }

    saveLockRef.current = true;
    setIsSaving(true);

    try {
      const updated = await recyclingApi.saveRecords(
        request._id,
        { items: validation.payloadItems }
      );

      setRequest(updated);
      toast.success("Recycling saved", {
        description: `${validation.payloadItems.length} ${
          validation.payloadItems.length === 1
            ? "category"
            : "categories"
        } processed.`,
      });
    } catch (saveError) {
      const message = getApiErrorMessage(
        saveError,
        "Could not save recycling."
      );

      setErrors((current) => ({ ...current, form: message }));
      toast.error("Could not save recycling", {
        description: message,
      });
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleComplete() {
    if (
      !request ||
      request.status !== "PAID" ||
      completeLockRef.current
    ) {
      return;
    }

    completeLockRef.current = true;
    setIsCompleting(true);
    setCompleteError(null);

    try {
      const updated = await recyclingApi.complete(request._id);
      setRequest(updated);
      setCompleteOpen(false);
      toast.success("Request completed", {
        description: `Request ${
          request.requestNumber || "—"
        } completed.`,
      });
    } catch (completeFailure) {
      const message = getApiErrorMessage(
        completeFailure,
        "Could not complete request."
      );

      setCompleteError(message);
      toast.error("Could not complete request", {
        description: message,
      });
    } finally {
      completeLockRef.current = false;
      setIsCompleting(false);
    }
  }

  function handleCompleteOpenChange(open: boolean) {
    if (isCompleting) {
      return;
    }

    setCompleteOpen(open);

    if (!open) {
      setCompleteError(null);
    }
  }

  if (isLoading) {
    return (
      <div className="mt-6 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className={backButtonClasses}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Recycling Work
        </button>
        <RecyclingDetailsSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mt-6 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className={backButtonClasses}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Recycling Work
        </button>
        <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
          <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10">
            <EmptyMedia
              variant="icon"
              className="rounded-md! bg-mint/30 text-forest"
            >
              <Recycle aria-hidden="true" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle className="font-heading text-base font-bold text-midnight">
                Request unavailable
              </EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <ArrowLeft
                  className="size-4"
                  aria-hidden="true"
                />
                Back to Recycling Work
              </Button>
            </EmptyContent>
          </Empty>
        </div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mt-6 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className={backButtonClasses}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Recycling Work
        </button>
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load request
            </AlertTitle>
            <AlertDescription>
              {error ?? "Please try again."}
            </AlertDescription>
          </Alert>

          <Button
            type="button"
            variant="outline"
            onClick={retry}
            className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
          >
            <RefreshCw
              className="size-4"
              aria-hidden="true"
            />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const items = Array.isArray(request.items) ? request.items : [];
  const progress = getRecyclingProgress(items);
  const isPaid = request.status === "PAID";
  const isCompleted = request.status === "COMPLETED";
  const pickup = getRequestPickupDate(request);
  const customerName =
    customer?.name?.trim() ||
    "Customer information unavailable";
  const customerPhone = customer?.phone?.trim() || "";
  const canComplete =
    isPaid &&
    request.paymentStatus === "PAID" &&
    progress.allProcessed &&
    !isSaving;

  return (
    <div
      className="mt-6 space-y-6"
      aria-busy={isRefreshing}
    >
      <button
        type="button"
        onClick={onBack}
        className={backButtonClasses}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Recycling Work
      </button>

      <section
        aria-labelledby="operator-recycling-summary-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="min-w-0">
          <h2
            id="operator-recycling-summary-heading"
            className="break-all font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
          >
            {request.requestNumber || "—"}
          </h2>

          <div className="mt-4 flex flex-wrap gap-4">
            <div>
              <p className={labelClasses}>Request Status</p>
              <div className="mt-1.5">
                <RequestStatusBadge status={request.status} />
              </div>
            </div>
            <div>
              <p className={labelClasses}>Payment Status</p>
              <div className="mt-1.5">
                <PaymentStatusBadge
                  status={request.paymentStatus}
                />
              </div>
            </div>
          </div>

          <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
            <div>
              <dt className={labelClasses}>Customer</dt>
              <dd className="mt-1 break-words font-heading text-sm font-semibold text-midnight">
                {customerName}
              </dd>
              {customerPhone ? (
                <dd className="mt-0.5 font-sans text-xs text-ink/60">
                  {customerPhone}
                </dd>
              ) : null}
            </div>
            <div>
              <dt className={labelClasses}>Pickup Date</dt>
              <dd className="mt-1 font-sans text-sm text-ink/75">
                {formatDate(pickup.date)}
              </dd>
            </div>
            <div>
              <dt className={labelClasses}>Progress</dt>
              <dd className="mt-1 font-heading text-sm font-semibold text-midnight tabular-nums">
                {progress.processed} / {progress.total} processed
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {isCompleted ? (
        <Alert className="rounded-lg border-forest/25 bg-mint/20">
          <CheckCircle2 className="text-forest" aria-hidden="true" />
          <AlertTitle className="font-heading font-semibold text-deep-green">
            Completed
          </AlertTitle>
          {request.completedAt ? (
            <AlertDescription className="font-sans text-ink/70">
              {formatDateTime(request.completedAt)}
            </AlertDescription>
          ) : null}
        </Alert>
      ) : null}

      <DetailSection
        id="operator-recycling-items-heading"
        title="Waste Categories"
      >
        {items.length === 0 ? (
          <p className="rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-6 text-center font-sans text-sm leading-6 text-ink/60">
            No waste categories are recorded for this request.
          </p>
        ) : (
          <ul className="space-y-4">
            {items.map((item, index) => (
              <RecyclingItemCard
                key={`${item.categoryId}-${index}`}
                item={item}
                editable={
                  isPaid &&
                  item.processingStatus !== "PROCESSED"
                }
                draft={drafts[item.categoryId] ?? EMPTY_DRAFT}
                errors={errors.items[item.categoryId]}
                centers={centers}
                centersLoading={centersLoading}
                centersError={centersError}
                onRetryCenters={handleRetryCenters}
                onDraftChange={handleDraftChange}
              />
            ))}
          </ul>
        )}
      </DetailSection>

      {isPaid && progress.pending > 0 ? (
        <DetailSection
          id="operator-recycling-save-heading"
          title="Save Records"
        >
          {errors.form ? (
            <Alert
              variant="destructive"
              className="mb-4 rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not save
              </AlertTitle>
              <AlertDescription>{errors.form}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving || items.length === 0}
              className={primaryActionClasses}
            >
              {isSaving ? (
                <>
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                "Save Recycling"
              )}
            </Button>
          </div>
        </DetailSection>
      ) : null}

      {isPaid ? (
        <DetailSection
          id="operator-recycling-complete-heading"
          title="Complete Request"
        >
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => {
                setCompleteError(null);
                setCompleteOpen(true);
              }}
              disabled={!canComplete}
              className={primaryActionClasses}
            >
              <CheckCircle2
                className="size-4"
                aria-hidden="true"
              />
              Mark Completed
            </Button>
          </div>
        </DetailSection>
      ) : null}

      {!isPaid && !isCompleted ? (
        <DetailSection
          id="operator-recycling-readonly-heading"
          title="Recycling"
        >
          <p className="rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-4 font-sans text-sm leading-6 text-ink/60">
            Unavailable for this status.
          </p>
        </DetailSection>
      ) : null}

      <AlertDialog
        open={completeOpen}
        onOpenChange={handleCompleteOpenChange}
      >
        <AlertDialogContent className="rounded-lg! sm:max-w-md!">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-md bg-mint/30 text-forest">
              <CheckCircle2
                className="size-5"
                aria-hidden="true"
              />
            </AlertDialogMedia>
            <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
              Complete Request?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Mark{" "}
              <strong className="font-semibold text-ink">
                {request.requestNumber || "—"}
              </strong>{" "}
              as completed?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {completeError ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not complete request
              </AlertTitle>
              <AlertDescription>{completeError}</AlertDescription>
            </Alert>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isCompleting}
              className="h-10 rounded-md border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isCompleting}
              onClick={() => void handleComplete()}
              className="h-10 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white hover:bg-deep-green disabled:opacity-60"
            >
              {isCompleting ? (
                <>
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Completing...
                </>
              ) : (
                "Complete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
