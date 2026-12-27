import type {
  CollectionRequestStatusDistributionPoint,
  WasteCategoryDistributionPoint,
} from "@/lib/admin-dashboard";
import type { RequestStatus } from "@/lib/requests";

export const OPERATOR_DASHBOARD_STATUSES: readonly RequestStatus[] = [
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export type OperatorDashboardSummary = {
  totalAssignedRequests: number;
  newAssignedRequests: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
};

export type OperatorDashboardCharts = {
  collectionStatistics: CollectionRequestStatusDistributionPoint[];
  wasteCategoryDistribution: WasteCategoryDistributionPoint[];
  totalCollectedWasteKg: number;
};

export type OperatorDashboardData = {
  summary: OperatorDashboardSummary;
  charts: OperatorDashboardCharts;
};
