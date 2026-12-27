import {
  formatCurrency,
  formatDate,
  formatWeightKg,
  getRequestActualWeightKg,
  type CollectionRequest,
  type RequestStatus,
} from "@/lib/requests";

export const CANCELLABLE_REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
] as const;

export type CancellableRequestStatus =
  (typeof CANCELLABLE_REQUEST_STATUSES)[number];

export function canCustomerCancelRequest(
  status: RequestStatus
): status is CancellableRequestStatus {
  return (CANCELLABLE_REQUEST_STATUSES as readonly string[]).includes(
    status
  );
}

export type RequestTimelineEntry = {
  key: string;
  label: string;
  timestamp: string | null;
  description?: string;
  state: "completed" | "current";
};

const STATUS_RANK: Partial<Record<RequestStatus, number>> = {
  REQUESTED: 0,
  APPROVED: 1,
  SCHEDULED: 2,
  COLLECTED: 3,
  AWAITING_PAYMENT: 4,
  PAID: 5,
  COMPLETED: 6,
};

function hasActualWeights(request: CollectionRequest): boolean {
  return (
    Array.isArray(request.items) &&
    request.items.some(
      (item) =>
        typeof item.actualWeightKg === "number" &&
        Number.isFinite(item.actualWeightKg)
    )
  );
}

function getScheduledPickupDescription(
  request: CollectionRequest
): string | undefined {
  const scheduledDate = request.pickup?.scheduledDate;

  if (!scheduledDate) {
    return undefined;
  }

  const timeSlot = request.pickup?.scheduledTimeSlot;

  return `Scheduled for ${formatDate(scheduledDate)}${
    timeSlot ? ` · ${timeSlot}` : ""
  }`;
}

export function buildRequestTimeline(
  request: CollectionRequest
): RequestTimelineEntry[] {
  const events: Array<
    Omit<RequestTimelineEntry, "state">
  > = [];

  events.push({
    key: "submitted",
    label: "Request Submitted",
    timestamp: request.createdAt ?? null,
    description: "Your collection request was created.",
  });

  if (request.status === "REJECTED") {
    events.push({
      key: "rejected",
      label: "Request Rejected",
      timestamp: null,
      description: request.rejectionReason?.trim()
        ? `Reason: ${request.rejectionReason.trim()}`
        : undefined,
    });
  } else if (request.status === "CANCELLED") {
    if (request.assignedOperatorId) {
      events.push({
        key: "approved",
        label: "Request Approved",
        timestamp: null,
      });
    }

    const scheduledDescription =
      getScheduledPickupDescription(request);

    if (scheduledDescription) {
      events.push({
        key: "scheduled",
        label: "Pickup Scheduled",
        timestamp: null,
        description: scheduledDescription,
      });
    }

    events.push({
      key: "cancelled",
      label: "Request Cancelled",
      timestamp: request.cancelledAt ?? null,
    });
  } else {
    const rank = STATUS_RANK[request.status] ?? 0;
    const actualWeightsRecorded = hasActualWeights(request);

    if (rank >= 1) {
      events.push({
        key: "approved",
        label: "Request Approved",
        timestamp: null,
      });
    }

    if (rank >= 2) {
      events.push({
        key: "scheduled",
        label: "Pickup Scheduled",
        timestamp: null,
        description: getScheduledPickupDescription(request),
      });
    }

    if (rank >= 3) {
      events.push({
        key: "collected",
        label: "Waste Collected",
        timestamp: request.collectedAt ?? null,
        description: actualWeightsRecorded
          ? `Actual collected weight: ${formatWeightKg(
              getRequestActualWeightKg(request)
            )}`
          : undefined,
      });
    }

    if (rank >= 4) {
      events.push({
        key: "awaiting_payment",
        label: "Awaiting Payment",
        timestamp: null,
        description:
          typeof request.finalFee === "number" &&
          Number.isFinite(request.finalFee)
            ? `Final fee: ${formatCurrency(request.finalFee)}`
            : undefined,
      });
    }

    if (rank >= 5) {
      events.push({
        key: "paid",
        label: "Payment Confirmed",
        timestamp: request.paidAt ?? null,
      });
    }

    if (rank >= 6) {
      events.push({
        key: "completed",
        label: "Request Completed",
        timestamp: request.completedAt ?? null,
      });
    }
  }

  return events.map((event, index) => ({
    ...event,
    state:
      index === events.length - 1 ? "current" : "completed",
  }));
}
