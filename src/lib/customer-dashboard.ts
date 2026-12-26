import type { PaymentDto } from "@/lib/payments";
import {
  getRequestActualWeightKg,
  isRequestStatus,
  type CollectionRequest,
  type RequestStatus,
} from "@/lib/requests";

export type CustomerRequestStatusCounts = Record<RequestStatus, number>;

export type CustomerDashboardSummary = {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollectedKg: number;
  totalAmountPaid: number;
};

export type CustomerDashboardSnapshot = {
  summary: CustomerDashboardSummary;
  statusCounts: CustomerRequestStatusCounts;
  recentRequests: CollectionRequest[];
};

export const RECENT_REQUEST_LIMIT = 5;

export function createEmptyRequestStatusCounts(): CustomerRequestStatusCounts {
  return {
    REQUESTED: 0,
    APPROVED: 0,
    SCHEDULED: 0,
    COLLECTED: 0,
    AWAITING_PAYMENT: 0,
    PAID: 0,
    COMPLETED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  };
}

export function calculateSharePercentage(
  count: number | null | undefined,
  total: number | null | undefined
): number {
  if (
    typeof count !== "number" ||
    typeof total !== "number" ||
    !Number.isFinite(count) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    count <= 0
  ) {
    return 0;
  }

  return Math.min(100, (count / total) * 100);
}

function roundTo(value: number, precision: number): number {
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function getCreatedAtTime(value: string): number {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function buildCustomerDashboardSnapshot(
  requests: CollectionRequest[],
  paidPayments: PaymentDto[]
): CustomerDashboardSnapshot {
  const statusCounts = createEmptyRequestStatusCounts();
  let totalWasteCollectedKg = 0;

  for (const request of requests) {
    if (isRequestStatus(request.status)) {
      statusCounts[request.status] += 1;
    }

    totalWasteCollectedKg += getRequestActualWeightKg(request);
  }

  const totalAmountPaid = paidPayments.reduce((total, payment) => {
    if (payment.status !== "PAID" || !Number.isFinite(payment.amountMinor)) {
      return total;
    }

    return total + payment.amountMinor / 100;
  }, 0);

  const recentRequests = [...requests]
    .sort(
      (first, second) =>
        getCreatedAtTime(second.createdAt) -
        getCreatedAtTime(first.createdAt)
    )
    .slice(0, RECENT_REQUEST_LIMIT);

  return {
    summary: {
      totalRequests: requests.length,
      pendingRequests: statusCounts.REQUESTED,
      scheduledPickups: statusCounts.SCHEDULED,
      completedCollections: statusCounts.COMPLETED,
      totalWasteCollectedKg: roundTo(totalWasteCollectedKg, 3),
      totalAmountPaid: roundTo(totalAmountPaid, 2),
    },
    statusCounts,
    recentRequests,
  };
}
