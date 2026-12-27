"use client";

import { Layers, Recycle, Tags } from "lucide-react";
import {
  DashboardChartCard,
  StatusDistributionChart,
  WasteCategoryChart,
  toSafeNonNegativeNumber,
} from "@/components/dashboard/DashboardChartParts";
import { Skeleton } from "@/components/ui/skeleton";
import {
  OPERATOR_DASHBOARD_STATUSES,
  type OperatorDashboardCharts,
} from "@/lib/operator-dashboard";
import { formatWeightKg } from "@/lib/requests";

function TotalCollectedWasteCard({
  isLoading,
  totalCollectedWasteKg,
}: {
  isLoading: boolean;
  totalCollectedWasteKg: number;
}) {
  return (
    <section
      aria-labelledby="total-collected-waste-heading"
      aria-busy={isLoading}
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="total-collected-waste-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Total Collected Waste
          </h2>
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Sum of actual collected weights recorded across your
            assigned requests, measured in kilograms (kg).
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
        >
          <Recycle className="size-5" />
        </span>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div
            aria-hidden="true"
            className="flex min-h-[72px] flex-col justify-center gap-3"
          >
            <Skeleton className="h-10 w-44" />
            <Skeleton className="h-3 w-64" />
          </div>
        ) : (
          <>
            <p className="font-heading text-4xl font-bold leading-tight tracking-tight text-midnight tabular-nums sm:text-5xl">
              {formatWeightKg(totalCollectedWasteKg)}
            </p>
            <p className="mt-2 font-sans text-sm leading-6 text-ink/60">
              {totalCollectedWasteKg > 0
                ? "Actual collected weight from your assigned requests, reported by the API in kilograms (kg)."
                : "No actual collected weight has been recorded on your assigned requests yet."}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export function OperatorDashboardCharts({
  isLoading,
  charts,
}: {
  isLoading: boolean;
  charts: OperatorDashboardCharts | null;
}) {
  const countsByStatus = new Map(
    (charts?.collectionStatistics ?? []).map((point) => [
      point.status,
      toSafeNonNegativeNumber(point.count),
    ])
  );

  const collectionStatistics = OPERATOR_DASHBOARD_STATUSES.map(
    (status) => ({
      status,
      count: countsByStatus.get(status) ?? 0,
    })
  );

  const wasteByCategory = charts?.wasteCategoryDistribution ?? [];
  const totalCollectedWasteKg = toSafeNonNegativeNumber(
    charts?.totalCollectedWasteKg
  );

  const hasCollectionStatistics = collectionStatistics.some(
    (point) => point.count > 0
  );
  const hasWasteByCategory = wasteByCategory.some(
    (point) => toSafeNonNegativeNumber(point.weightKg) > 0
  );

  return (
    <div className="mt-6 space-y-6">
      <TotalCollectedWasteCard
        isLoading={isLoading}
        totalCollectedWasteKg={totalCollectedWasteKg}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardChartCard
          id="operator-collection-statistics-heading"
          title="Collection Statistics"
          description="Your assigned collection requests grouped by current status."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasCollectionStatistics}
          emptyIcon={Layers}
          emptyTitle="No assigned requests yet"
          emptyDescription="Status counts will appear here once collection requests are assigned to you."
        >
          {charts ? (
            <StatusDistributionChart
              points={collectionStatistics}
              includeZeroCounts
            />
          ) : null}
        </DashboardChartCard>

        <DashboardChartCard
          id="operator-waste-category-distribution-heading"
          title="Waste Category Distribution"
          description="Actual collected weight by waste category in kg."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasWasteByCategory}
          emptyIcon={Tags}
          emptyTitle="No collected waste recorded yet"
          emptyDescription="Actual weights recorded when you complete pickups will build this category breakdown."
        >
          {charts ? (
            <WasteCategoryChart points={wasteByCategory} />
          ) : null}
        </DashboardChartCard>
      </div>
    </div>
  );
}
