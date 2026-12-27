export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type ItemProcessingStatus = "PENDING" | "PROCESSED";

export type RequestItem = {
  categoryId: string;
  categoryNameSnapshot: string;
  pricePerKgSnapshot: number;
  estimatedWeightKg: number;
  actualWeightKg: number | null;
  recyclableWeightKg: number | null;
  nonRecyclableWeightKg: number | null;
  recyclingCenterId?: string | null;
  recyclingCentre?: string | null;
  processingNotes?: string | null;
  processingStatus: ItemProcessingStatus;
};

export type PickupDetails = {
  address: string;
  areaId: string;
  areaNameSnapshot: string;
  preferredDate: string;
  preferredTimeSlot: string;
  scheduledDate: string | null;
  scheduledTimeSlot: string | null;
  instructions: string;
};

export type CollectionRequest = {
  _id: string;
  requestNumber: string;
  customerId: string;
  assignedOperatorId: string | null;
  items: RequestItem[];
  pickup: PickupDetails;
  description: string;
  wasteImageUrl: string | null;
  collectionProofImageUrl: string | null;
  collectionNotes: string | null;
  estimatedFee: number;
  finalFee: number | null;
  currency: "BDT";
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason: string | null;
  collectedAt: string | null;
  paidAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AssignedOperatorSummary = {
  id: string;
  name: string;
  phone: string;
};

export type RequestCustomerSummary = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type RequestPaymentSummary = {
  paymentId: string;
  provider: "stripe";
  amountMinor: number;
  currency: "BDT";
  status: "PENDING" | "PAID" | "FAILED";
  failureReason: string | null;
  paymentIntentId: string | null;
  verifiedAt: string | null;
  createdAt: string;
};

export type RequestDetails = CollectionRequest & {
  assignedOperator: AssignedOperatorSummary | null;
  customer?: RequestCustomerSummary | null;
  payment?: RequestPaymentSummary | null;
};

export type AdminRequestDetails = RequestDetails & {
  customer: RequestCustomerSummary | null;
};

export type RequestListResult = {
  items: CollectionRequest[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type AdminRequestListItem = CollectionRequest & {
  customer: RequestCustomerSummary | null;
};

export type AdminRequestListResult = {
  items: AdminRequestListItem[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type OperatorAssignedCustomerSummary = {
  name: string;
  phone: string;
};

export type OperatorAssignedRequestItem = CollectionRequest & {
  customer?: OperatorAssignedCustomerSummary | null;
};

export type OperatorAssignedRequestListResult = {
  items: OperatorAssignedRequestItem[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type RequestItemInput = {
  categoryId: string;
  estimatedWeightKg: number;
};

export type PickupInput = {
  address: string;
  areaId: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
};

export type CreateRequestInput = {
  items: RequestItemInput[];
  pickup: PickupInput;
  description?: string;
  wasteImageUrl?: string | null;
};

export type SchedulePickupInput = {
  scheduledDate: string;
  scheduledTimeSlot: string;
};

export type CollectionItemInput = {
  categoryId: string;
  actualWeightKg: number;
};

export type RecordCollectionInput = {
  items: CollectionItemInput[];
  collectionProofImageUrl?: string | null;
  collectionNotes?: string | null;
  collectedAt?: string;
};

export type RequestStatusMeta = {
  label: string;
  badgeClass: string;
  dotClass: string;
  barClass: string;
};

export const REQUEST_STATUS_META: Record<RequestStatus, RequestStatusMeta> = {
  REQUESTED: {
    label: "Requested",
    badgeClass: "border-amber-500/25 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: "border-sky-500/25 bg-sky-50 text-sky-800",
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
  },
  SCHEDULED: {
    label: "Scheduled",
    badgeClass: "border-indigo-500/25 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-500",
    barClass: "bg-indigo-500",
  },
  COLLECTED: {
    label: "Collected",
    badgeClass: "border-teal-500/25 bg-teal-50 text-teal-800",
    dotClass: "bg-teal-500",
    barClass: "bg-teal-500",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting Payment",
    badgeClass: "border-orange-500/30 bg-orange-50 text-orange-800",
    dotClass: "bg-orange-500",
    barClass: "bg-orange-500",
  },
  PAID: {
    label: "Paid",
    badgeClass: "border-forest/25 bg-mint/30 text-deep-green",
    dotClass: "bg-forest",
    barClass: "bg-forest",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
    barClass: "bg-emerald-600",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "border-destructive/25 bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
    barClass: "bg-destructive",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "border-border bg-surface text-ink/60",
    dotClass: "bg-ink/40",
    barClass: "bg-ink/40",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  Pick<RequestStatusMeta, "label" | "badgeClass" | "dotClass">
> = {
  UNPAID: {
    label: "Unpaid",
    badgeClass: "border-border bg-surface text-ink/60",
    dotClass: "bg-ink/40",
  },
  PENDING: {
    label: "Pending",
    badgeClass: "border-amber-500/25 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  PAID: {
    label: "Paid",
    badgeClass: "border-forest/25 bg-mint/30 text-deep-green",
    dotClass: "bg-forest",
  },
  FAILED: {
    label: "Failed",
    badgeClass: "border-destructive/25 bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
  },
};

export function isRequestStatus(value: unknown): value is RequestStatus {
  return (
    typeof value === "string" &&
    (REQUEST_STATUSES as readonly string[]).includes(value)
  );
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_STATUSES as readonly string[]).includes(value)
  );
}

function parseDateInput(
  value: string | Date | null | undefined
): Date | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  }

  const date = new Date(trimmed);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | Date | null | undefined): string {
  const date = parseDateInput(value);

  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    date
  );
}

export function formatDateTime(
  value: string | Date | null | undefined
): string {
  const date = parseDateInput(value);

  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatCount(
  value: number | null | undefined
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "0";
  }

  return value.toLocaleString("en-US");
}

export function formatCurrency(
  value: number | null | undefined
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }

  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `৳${formatted}`;
}

export function formatWeightKg(
  value: number | null | undefined
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }

  const formatted = value.toLocaleString("en-US", {
    maximumFractionDigits: 3,
  });

  return `${formatted} kg`;
}

export type RequestPickupDate = {
  date: string | null;
  source: "Scheduled" | "Preferred";
};

export function getRequestPickupDate(
  request: CollectionRequest
): RequestPickupDate {
  const scheduledDate = request.pickup?.scheduledDate;

  if (typeof scheduledDate === "string" && scheduledDate.length > 0) {
    return { date: scheduledDate, source: "Scheduled" };
  }

  const preferredDate = request.pickup?.preferredDate;

  return {
    date:
      typeof preferredDate === "string" && preferredDate.length > 0
        ? preferredDate
        : null,
    source: "Preferred",
  };
}

function sumRequestWeights(
  request: CollectionRequest,
  pickWeight: (item: RequestItem) => number | null
): number {
  if (!Array.isArray(request.items)) {
    return 0;
  }

  return request.items.reduce((total, item) => {
    const weight = pickWeight(item);

    if (typeof weight !== "number" || !Number.isFinite(weight) || weight < 0) {
      return total;
    }

    return total + weight;
  }, 0);
}

export function getRequestEstimatedWeightKg(
  request: CollectionRequest
): number {
  return sumRequestWeights(request, (item) => item.estimatedWeightKg);
}

export function getRequestActualWeightKg(
  request: CollectionRequest
): number {
  return sumRequestWeights(request, (item) => item.actualWeightKg);
}

export function getRequestCategoryNames(
  request: CollectionRequest
): string[] {
  if (!Array.isArray(request.items)) {
    return [];
  }

  return request.items
    .map((item) =>
      typeof item.categoryNameSnapshot === "string"
        ? item.categoryNameSnapshot.trim()
        : ""
    )
    .filter((name) => name.length > 0);
}
