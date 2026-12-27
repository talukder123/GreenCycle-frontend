"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ClipboardList,
  Layers,
  MapPin,
  Recycle,
  Tags,
  Wallet,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  DashboardChartCard,
  GRID_STROKE,
  StatusDistributionChart,
  WasteCategoryChart,
  toSafeNonNegativeNumber,
} from "@/components/dashboard/DashboardChartParts";
import {
  formatCompactCurrency,
  formatMonthLabel,
  type AdminDashboardCharts,
  type AreaCollectionStatisticsPoint,
  type MonthlyCollectionRequestPoint,
  type MonthlyRevenuePoint,
  type RecycledVsNonRecycledWastePoint,
  type RecyclingCentrePerformancePoint,
} from "@/lib/admin-dashboard";
import {
  formatCount,
  formatCurrency,
  formatWeightKg,
} from "@/lib/requests";

const MONTHLY_REQUESTS_CONFIG: ChartConfig = {
  count: { label: "Collection requests", color: "#166534" },
};

const MONTHLY_REVENUE_CONFIG: ChartConfig = {
  revenue: { label: "Revenue (BDT)", color: "#0f766e" },
};

const RECYCLING_CONFIG: ChartConfig = {
  weightKg: { label: "Waste weight (kg)", color: "#166534" },
};

const RECYCLING_COLORS: Record<
  RecycledVsNonRecycledWastePoint["key"],
  string
> = {
  recycled: "#166534",
  nonRecycled: "#94a3b8",
};

function MonthlyRequestsChart({
  points,
}: {
  points: MonthlyCollectionRequestPoint[];
}) {
  const data = points
    .map((point) => ({
      month: formatMonthLabel(point.month),
      count: Math.max(
        0,
        Math.trunc(toSafeNonNegativeNumber(point.count))
      ),
    }))
    .filter((point) => point.count > 0);

  const firstMonth = data[0]?.month ?? "";
  const lastMonth = data[data.length - 1]?.month ?? "";
  const ariaLabel =
    data.length > 1
      ? `Bar chart of monthly collection requests from ${firstMonth} to ${lastMonth}`
      : `Bar chart of monthly collection requests for ${firstMonth}`;

  return (
    <ChartContainer
      config={MONTHLY_REQUESTS_CONFIG}
      role="img"
      aria-label={ariaLabel}
      className="aspect-auto h-[280px] w-full"
    >
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        accessibilityLayer
      >
        <CartesianGrid
          vertical={false}
          stroke={GRID_STROKE}
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval="preserveStartEnd"
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(value) => formatCount(Number(value))}
        />
        <ChartTooltip
          cursor={{ fill: "rgba(5, 46, 22, 0.06)" }}
          content={
            <ChartTooltipContent
              formatter={(value) =>
                typeof value === "number"
                  ? `${formatCount(value)} requests`
                  : "—"
              }
            />
          }
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[2, 2, 0, 0]}
          maxBarSize={48}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}

function MonthlyRevenueChart({
  points,
}: {
  points: MonthlyRevenuePoint[];
}) {
  const data = points
    .map((point) => ({
      month: formatMonthLabel(point.month),
      revenue: toSafeNonNegativeNumber(point.revenue),
    }))
    .filter((point) => point.revenue > 0);

  const firstMonth = data[0]?.month ?? "";
  const lastMonth = data[data.length - 1]?.month ?? "";
  const ariaLabel =
    data.length > 1
      ? `Line chart of monthly revenue in BDT from ${firstMonth} to ${lastMonth}`
      : `Line chart of monthly revenue in BDT for ${firstMonth}`;

  return (
    <ChartContainer
      config={MONTHLY_REVENUE_CONFIG}
      role="img"
      aria-label={ariaLabel}
      className="aspect-auto h-[280px] w-full"
    >
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        accessibilityLayer
      >
        <CartesianGrid
          vertical={false}
          stroke={GRID_STROKE}
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval="preserveStartEnd"
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={58}
          tickFormatter={(value) =>
            formatCompactCurrency(Number(value))
          }
        />
        <ChartTooltip
          cursor={{
            stroke: "rgba(5, 46, 22, 0.25)",
            strokeDasharray: "3 3",
          }}
          content={
            <ChartTooltipContent
              formatter={(value) =>
                typeof value === "number"
                  ? formatCurrency(value)
                  : "—"
              }
            />
          }
        />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="var(--color-revenue)"
          strokeWidth={2.5}
          dot={{
            r: 3,
            strokeWidth: 0,
            fill: "var(--color-revenue)",
          }}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

function RecycledWasteChart({
  points,
}: {
  points: RecycledVsNonRecycledWastePoint[];
}) {
  const data = points
    .map((point) => ({
      key: point.key,
      label:
        typeof point.label === "string" &&
        point.label.trim().length > 0
          ? point.label.trim()
          : point.key === "recycled"
            ? "Recycled"
            : "Non-Recycled",
      weightKg: toSafeNonNegativeNumber(point.weightKg),
      fill: RECYCLING_COLORS[point.key] ?? "#64748b",
    }));

  const pieData = data.filter((point) => point.weightKg > 0);

  const ariaLabel = data
    .map(
      (point) =>
        `${point.label}: ${formatWeightKg(point.weightKg)}`
    )
    .join(", ");

  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] sm:items-center">
      <ChartContainer
        config={RECYCLING_CONFIG}
        role="img"
        aria-label={`Pie chart of recycled versus non-recycled waste from processed recycling records. ${ariaLabel}.`}
        className="mx-auto aspect-square w-full max-w-[240px]"
      >
        <PieChart accessibilityLayer>
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="max-w-[150px] truncate text-muted-foreground">
                      {typeof name === "string" && name.trim().length > 0
                        ? name
                        : "Waste"}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {typeof value === "number"
                        ? formatWeightKg(value)
                        : "—"}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Pie
            data={pieData}
            dataKey="weightKg"
            nameKey="label"
            innerRadius="52%"
            outerRadius="80%"
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {pieData.map((entry) => (
              <Cell key={entry.key} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <ul
        aria-label="Recycled versus non-recycled waste legend"
        className="grid gap-3"
      >
        {data.map((entry) => (
          <li
            key={entry.key}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-slate-50/60 px-3 py-2"
          >
            <span className="flex min-w-0 items-center gap-2 font-sans text-sm text-ink/75">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: entry.fill }}
              />
              <span className="truncate">{entry.label}</span>
            </span>
            <span className="shrink-0 font-heading text-xs font-semibold text-midnight tabular-nums">
              {formatWeightKg(entry.weightKg)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const tableHeadLabelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function AreaCollectionStatisticsTable({
  points,
}: {
  points: AreaCollectionStatisticsPoint[];
}) {
  const rows = points
    .map((point) => ({
      areaId:
        typeof point.areaId === "string" ? point.areaId : "",
      areaName:
        typeof point.areaName === "string" &&
        point.areaName.trim().length > 0
          ? point.areaName.trim()
          : "Unknown Area",
      totalRequests: Math.max(
        0,
        Math.trunc(
          toSafeNonNegativeNumber(point.totalRequests)
        )
      ),
      totalCollectedWeightKg: toSafeNonNegativeNumber(
        point.totalCollectedWeightKg
      ),
    }))
    .filter(
      (row) =>
        row.totalRequests > 0 ||
        row.totalCollectedWeightKg > 0
    )
    .sort(
      (left, right) =>
        right.totalCollectedWeightKg -
          left.totalCollectedWeightKg ||
        right.totalRequests - left.totalRequests ||
        left.areaName.localeCompare(right.areaName)
    );

  return (
    <div>
      <div
        aria-hidden="true"
        className="hidden grid-cols-[minmax(0,1fr)_140px_170px] gap-3 border-b border-border px-3 pb-2 sm:grid"
      >
        <span className={tableHeadLabelClasses}>Area</span>
        <span
          className={`${tableHeadLabelClasses} text-right`}
        >
          Requests
        </span>
        <span
          className={`${tableHeadLabelClasses} text-right`}
        >
          Collected
        </span>
      </div>

      <ul
        aria-label="Area collection statistics"
        className="divide-y divide-border"
      >
        {rows.map((row, index) => (
          <li
            key={`${row.areaId}-${index}`}
            className="grid grid-cols-2 gap-x-3 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_140px_170px] sm:items-center sm:gap-3"
          >
            <p className="col-span-2 min-w-0 break-words font-heading text-sm font-semibold text-midnight sm:col-span-1">
              {row.areaName}
            </p>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="font-sans text-[11px] text-ink/45 sm:hidden">
                Requests
              </span>
              <span className="font-heading text-sm font-semibold text-midnight tabular-nums">
                {formatCount(row.totalRequests)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="font-sans text-[11px] text-ink/45 sm:hidden">
                Collected
              </span>
              <span className="font-heading text-sm font-semibold text-forest tabular-nums">
                {formatWeightKg(row.totalCollectedWeightKg)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RecyclingCentrePerformanceTable({
  points,
}: {
  points: RecyclingCentrePerformancePoint[];
}) {
  const rows = points
    .map((point) => ({
      recyclingCentre:
        typeof point.recyclingCentre === "string"
          ? point.recyclingCentre.trim()
          : "",
      processedWeightKg: toSafeNonNegativeNumber(
        point.processedWeightKg
      ),
      processedRequests: Math.max(
        0,
        Math.trunc(
          toSafeNonNegativeNumber(point.processedRequests)
        )
      ),
    }))
    .filter(
      (row) =>
        row.recyclingCentre.length > 0 &&
        row.processedWeightKg > 0
    )
    .sort(
      (left, right) =>
        right.processedWeightKg -
          left.processedWeightKg ||
        left.recyclingCentre.localeCompare(
          right.recyclingCentre
        )
    );

  return (
    <div>
      <div
        aria-hidden="true"
        className="hidden grid-cols-[minmax(0,1fr)_170px_150px] gap-3 border-b border-border px-3 pb-2 sm:grid"
      >
        <span className={tableHeadLabelClasses}>
          Recycling Centre
        </span>
        <span
          className={`${tableHeadLabelClasses} text-right`}
        >
          Processed Waste (kg)
        </span>
        <span
          className={`${tableHeadLabelClasses} text-right`}
        >
          Processed Requests
        </span>
      </div>

      <ul
        aria-label="Recycling centre performance"
        className="divide-y divide-border"
      >
        {rows.map((row, index) => (
          <li
            key={`${row.recyclingCentre}-${index}`}
            className="grid grid-cols-2 gap-x-3 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_170px_150px] sm:items-center sm:gap-3"
          >
            <p className="col-span-2 min-w-0 break-words font-heading text-sm font-semibold text-midnight sm:col-span-1">
              {row.recyclingCentre}
            </p>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="font-sans text-[11px] text-ink/45 sm:hidden">
                Processed Waste (kg)
              </span>
              <span className="font-heading text-sm font-semibold text-forest tabular-nums">
                {formatWeightKg(row.processedWeightKg)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="font-sans text-[11px] text-ink/45 sm:hidden">
                Processed Requests
              </span>
              <span className="font-heading text-sm font-semibold text-midnight tabular-nums">
                {formatCount(row.processedRequests)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdminDashboardCharts({
  isLoading,
  charts,
}: {
  isLoading: boolean;
  charts: AdminDashboardCharts | null;
}) {
  const monthlyRequests = charts?.monthlyCollectionRequests ?? [];
  const monthlyRevenue = charts?.monthlyRevenue ?? [];
  const wasteByCategory = charts?.wasteCategoryDistribution ?? [];
  const recycling = charts?.recycledVsNonRecycledWaste ?? [];
  const statusDistribution =
    charts?.collectionRequestStatusDistribution ?? [];
  const areaStatistics =
    charts?.areaCollectionStatistics ?? [];
  const centrePerformance =
    charts?.recyclingCentrePerformance ?? [];

  const hasMonthlyRequests = monthlyRequests.some(
    (point) => toSafeNonNegativeNumber(point.count) > 0
  );
  const hasMonthlyRevenue = monthlyRevenue.some(
    (point) => toSafeNonNegativeNumber(point.revenue) > 0
  );
  const hasWasteByCategory = wasteByCategory.some(
    (point) => toSafeNonNegativeNumber(point.weightKg) > 0
  );
  const hasRecycling = recycling.some(
    (point) => toSafeNonNegativeNumber(point.weightKg) > 0
  );
  const hasStatusDistribution = statusDistribution.some(
    (point) => toSafeNonNegativeNumber(point.count) > 0
  );
  const hasAreaStatistics = areaStatistics.some(
    (point) =>
      toSafeNonNegativeNumber(point.totalRequests) > 0 ||
      toSafeNonNegativeNumber(point.totalCollectedWeightKg) > 0
  );
  const hasCentrePerformance = centrePerformance.some(
    (point) =>
      toSafeNonNegativeNumber(point.processedWeightKg) > 0
  );

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardChartCard
          id="monthly-collection-requests-heading"
          title="Monthly Collection Requests"
          description="Collection requests created each month (UTC)."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasMonthlyRequests}
          emptyIcon={ClipboardList}
          emptyTitle="No collection requests yet"
          emptyDescription="Monthly request activity will appear here once customers submit collection requests."
        >
          {charts ? (
            <MonthlyRequestsChart
              points={charts.monthlyCollectionRequests}
            />
          ) : null}
        </DashboardChartCard>

        <DashboardChartCard
          id="monthly-revenue-heading"
          title="Monthly Revenue"
          description="Verified paid revenue in BDT by payment verification month (UTC)."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasMonthlyRevenue}
          emptyIcon={Wallet}
          emptyTitle="No verified revenue yet"
          emptyDescription="Verified Stripe payments will be grouped by month here once payments are confirmed."
        >
          {charts ? (
            <MonthlyRevenueChart points={charts.monthlyRevenue} />
          ) : null}
        </DashboardChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardChartCard
          id="waste-category-distribution-heading"
          title="Waste Category Distribution"
          description="Actual collected weight by waste category in kg."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasWasteByCategory}
          emptyIcon={Tags}
          emptyTitle="No collected waste recorded yet"
          emptyDescription="Actual weights recorded when pickups are completed will build this category breakdown."
        >
          {charts ? (
            <WasteCategoryChart
              points={charts.wasteCategoryDistribution}
            />
          ) : null}
        </DashboardChartCard>

        <DashboardChartCard
          id="recycled-waste-heading"
          title="Recycled vs Non-Recycled Waste"
          description="Processed recycling records split between recyclable and non-recyclable weight in kg."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasRecycling}
          emptyIcon={Recycle}
          emptyTitle="No recycling records yet"
          emptyDescription="Recycled and non-recycled weights will appear here after operators process paid requests."
        >
          {charts ? (
            <RecycledWasteChart
              points={charts.recycledVsNonRecycledWaste}
            />
          ) : null}
        </DashboardChartCard>
      </div>

      <DashboardChartCard
        id="request-status-distribution-heading"
        title="Collection Request Status Distribution"
        description="All collection requests grouped by their current status."
        isLoading={isLoading}
        isEmpty={!isLoading && !hasStatusDistribution}
        emptyIcon={Layers}
        emptyTitle="No request status data yet"
        emptyDescription="Status distribution will appear here once collection requests exist."
      >
        {charts ? (
          <StatusDistributionChart
            points={charts.collectionRequestStatusDistribution}
          />
        ) : null}
      </DashboardChartCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardChartCard
          id="area-collection-statistics-heading"
          title="Area-wise Collection Statistics"
          description="Total collection requests and actual collected waste (kg) by pickup area."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasAreaStatistics}
          emptyIcon={MapPin}
          emptyTitle="No area statistics yet"
          emptyDescription="Area-wise collection statistics will appear here once collection requests exist."
        >
          {charts ? (
            <AreaCollectionStatisticsTable
              points={
                charts.areaCollectionStatistics ?? []
              }
            />
          ) : null}
        </DashboardChartCard>

        <DashboardChartCard
          id="recycling-centre-performance-heading"
          title="Recycling Centre Performance"
          description="Total processed waste weight (kg) and processed request count by recycling centre."
          isLoading={isLoading}
          isEmpty={!isLoading && !hasCentrePerformance}
          emptyIcon={Recycle}
          emptyTitle="No recycling centre data yet"
          emptyDescription="Recycling centre performance will appear once processed recycling records include a recycling centre."
        >
          {charts ? (
            <RecyclingCentrePerformanceTable
              points={
                charts.recyclingCentrePerformance ?? []
              }
            />
          ) : null}
        </DashboardChartCard>
      </div>
    </div>
  );
}
