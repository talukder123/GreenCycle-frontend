import {
  formatCurrency,
  type RequestStatus,
} from "@/lib/requests";

export type AdminDashboardSummary = {
  totalCustomers: number;
  totalOperators: number;
  totalCollectionRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollectedKg: number;
  totalRecycledWasteKg: number;
  totalRevenue: number;
};

export type MonthlyCollectionRequestPoint = {
  month: string;
  count: number;
};

export type MonthlyRevenuePoint = {
  month: string;
  revenue: number;
};

export type WasteCategoryDistributionPoint = {
  categoryId: string;
  categoryName: string;
  weightKg: number;
};

export type RecycledVsNonRecycledWastePoint = {
  key: "recycled" | "nonRecycled";
  label: string;
  weightKg: number;
};

export type CollectionRequestStatusDistributionPoint = {
  status: RequestStatus;
  count: number;
};

export type AreaCollectionStatisticsPoint = {
  areaId: string;
  areaName: string;
  totalRequests: number;
  totalCollectedWeightKg: number;
};

export type RecyclingCentrePerformancePoint = {
  recyclingCentre: string;
  processedWeightKg: number;
  processedRequests: number;
};

export type AdminDashboardCharts = {
  monthlyCollectionRequests: MonthlyCollectionRequestPoint[];
  monthlyRevenue: MonthlyRevenuePoint[];
  wasteCategoryDistribution: WasteCategoryDistributionPoint[];
  recycledVsNonRecycledWaste: RecycledVsNonRecycledWastePoint[];
  collectionRequestStatusDistribution: CollectionRequestStatusDistributionPoint[];
  areaCollectionStatistics: AreaCollectionStatisticsPoint[];
  recyclingCentrePerformance: RecyclingCentrePerformancePoint[];
};

export type AdminDashboardData = {
  summary: AdminDashboardSummary;
  charts: AdminDashboardCharts;
};

export function formatMonthLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month.trim());

  if (!match) {
    return month;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const date = new Date(Date.UTC(year, monthIndex, 1));

  if (Number.isNaN(date.getTime())) {
    return month;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatCompactCurrency(
  value: number | null | undefined
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }

  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 1_000_000) {
    return `৳${(value / 1_000_000).toLocaleString("en-US", {
      maximumFractionDigits: 1,
    })}M`;
  }

  if (absoluteValue >= 1_000) {
    return `৳${(value / 1_000).toLocaleString("en-US", {
      maximumFractionDigits: 1,
    })}K`;
  }

  return formatCurrency(value);
}

export function formatCompactWeightKg(
  value: number | null | undefined
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }

  return `${value.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} kg`;
}
