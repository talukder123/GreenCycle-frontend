import type {
  CollectionRequest,
  ItemProcessingStatus,
  OperatorAssignedCustomerSummary,
  RequestItem,
} from "@/lib/requests";

export const RECYCLING_WEIGHT_PRECISION = 3;
export const MAX_RECYCLING_WEIGHT_KG = 10000;
export const MAX_RECYCLING_CENTRE_LENGTH = 200;
export const MAX_PROCESSING_NOTES_LENGTH = 1000;

export type RecyclingRequest = CollectionRequest;

export type OperatorRecyclingRequestItem = CollectionRequest & {
  customer?: OperatorAssignedCustomerSummary | null;
};

export type RecyclingItemInput = {
  categoryId: string;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenterId?: string | null;
  recyclingCentre?: string | null;
  processingNotes?: string | null;
};

export type SaveRecyclingInput = {
  items: RecyclingItemInput[];
};

export type RecyclingProcessingStatusFilter =
  | "all"
  | "pending"
  | "processed";

export type RecyclingProgress = {
  total: number;
  processed: number;
  pending: number;
  allProcessed: boolean;
};

export type RecyclingWeightParseResult =
  | { ok: true; weightKg: number }
  | { ok: false; error: string };

export function roundRecyclingWeight(value: number): number {
  return (
    Math.round(value * 10 ** RECYCLING_WEIGHT_PRECISION) /
    10 ** RECYCLING_WEIGHT_PRECISION
  );
}

function toPrecisionUnits(value: number): number {
  return Math.round(value * 10 ** RECYCLING_WEIGHT_PRECISION);
}

export function hasValidActualWeight(
  value: number | null | undefined
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

export function recyclingWeightsMatchActual(
  actualWeightKg: number,
  recyclableWeightKg: number,
  nonRecyclableWeightKg: number
): boolean {
  return (
    toPrecisionUnits(recyclableWeightKg) +
      toPrecisionUnits(nonRecyclableWeightKg) ===
    toPrecisionUnits(actualWeightKg)
  );
}

export function getRecyclingProgress(
  items: RequestItem[]
): RecyclingProgress {
  const list = Array.isArray(items) ? items : [];
  const processed = list.filter(
    (item) => item.processingStatus === "PROCESSED"
  ).length;
  const total = list.length;

  return {
    total,
    processed,
    pending: total - processed,
    allProcessed: total > 0 && processed === total,
  };
}

export function parseRecyclingWeightInput(
  value: string
): RecyclingWeightParseResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return { ok: false, error: "Weight is required." };
  }

  const numeric = Number(trimmed);

  if (!Number.isFinite(numeric)) {
    return {
      ok: false,
      error: "Enter a valid weight in kg.",
    };
  }

  const weightKg = roundRecyclingWeight(numeric);

  if (weightKg < 0) {
    return {
      ok: false,
      error: "Weight cannot be negative.",
    };
  }

  if (weightKg > MAX_RECYCLING_WEIGHT_KG) {
    return {
      ok: false,
      error: "Weight must not exceed 10000 kg",
    };
  }

  return { ok: true, weightKg };
}

export type ProcessingStatusMeta = {
  label: string;
  badgeClass: string;
  dotClass: string;
};

export function getProcessingStatusMeta(
  status: ItemProcessingStatus
): ProcessingStatusMeta {
  return status === "PROCESSED"
    ? {
        label: "Processed",
        badgeClass:
          "border-forest/25 bg-mint/30 text-deep-green",
        dotClass: "bg-forest",
      }
    : {
        label: "Pending",
        badgeClass:
          "border-amber-500/25 bg-amber-50 text-amber-800",
        dotClass: "bg-amber-500",
      };
}

export function matchesProcessingFilter(
  items: RequestItem[],
  filter: RecyclingProcessingStatusFilter
): boolean {
  if (filter === "all") {
    return true;
  }

  const progress = getRecyclingProgress(items);

  return filter === "processed"
    ? progress.allProcessed
    : progress.pending > 0;
}
