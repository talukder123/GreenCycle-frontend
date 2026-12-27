"use client";

import type { ReactNode } from "react";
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
  Recycle,
  Tags,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCompactCurrency,
  formatMonthLabel,
  type AdminDashboardCharts,
  type CollectionRequestStatusDistributionPoint,
  type MonthlyCollectionRequestPoint,
  type MonthlyRevenuePoint,
  type RecycledVsNonRecycledWastePoint,
  type WasteCategoryDistributionPoint,
} from "@/lib/admin-dashboard";
import {
  REQUEST_STATUS_META,
  formatCount,
  formatCurrency,
  formatWeightKg,
  type RequestStatus,
} from "@/lib/requests";

const MONTHLY_REQUESTS_CONFIG: ChartConfig = {
  count: { label: "Collection requests", color: "#166534" },
};

const MONTHLY_REVENUE_CONFIG: ChartConfig = {
  revenue: { label: "Revenue (BDT)", color: "#0f766e" },
};

const WASTE_CATEGORY_CONFIG: ChartConfig = {
  weightKg: { label: "Waste weight (kg)", color: "#166534" },
};

const RECYCLING_CONFIG: ChartConfig = {
  weightKg: { label: "Waste weight (kg)", color: "#166534" },
};

const STATUS_CONFIG: ChartConfig = {
  count: { label: "Requests", color: "#166534" },
};

const CATEGORY_COLORS = [
  "#166534",
  "#0f766e",
  "#0284c7",
  "#d97706",
  "#14532d",
  "#64748b",
  "#65a30d",
  "#b45309",
  "#4f46e5",
] as const;

const RECYCLING_COLORS: Record<
  RecycledVsNonRecycledWastePoint["key"],
  string
> = {
  recycled: "#166534",
  nonRecycled: "#94a3b8",
};

const STATUS_COLORS: Record<RequestStatus, string> = {
  REQUESTED: "#d97706",
  APPROVED: "#0284c7",
  REJECTED: "#dc2626",
  SCHEDULED: "#2563eb",
  COLLECTED: "#0d9488",
  AWAITING_PAYMENT: "#ca8a04",
  PAID: "#166534",
  COMPLETED: "#14532d",
  CANCELLED: "#64748b",
};

const GRID_STROKE = "rgba(5, 46, 22, 0.10)";

function toSafeNonNegativeNumber(value: unknown): number {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
    ? value
    : 0;
}

function ChartSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[280px] flex-col justify-end gap-3"
    >
      <div className="flex flex-1 items-end gap-2">
        {[42, 68, 52, 84, 58, 74, 48].map((height, index) => (
          <Skeleton
            key={index}
            className="w-full flex-1 rounded-sm"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}

function ChartEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-md border border-dashed border-deep-green/20 bg-slate-50/60 px-4 py-8 text-center">
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-md bg-mint/30 text-forest"
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-3 font-heading text-sm font-semibold text-midnight">
        {title}
      </p>
      <p className="mx-auto mt-1 max-w-xs font-sans text-sm leading-6 text-ink/60">
        {description}
      </p>
    </div>
  );
}

function AdminChartCard({
  id,
  title,
  description,
  isLoading,
  isEmpty,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  children,
}: {
  id: string;
  title: string;
  description: string;
  isLoading: boolean;
  isEmpty: boolean;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      aria-busy={isLoading}
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id={id}
          className="font-heading text-lg font-bold tracking-tight text-midnight"
        >
          {title}
        </h2>
        <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
          {description}
        </p>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <ChartSkeleton />
        ) : isEmpty ? (
          <ChartEmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
          />
        ) : (
          children
        )}
      </div>
    </section>
  );
}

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

function WasteCategoryChart({
  points,
}: {
  points: WasteCategoryDistributionPoint[];
}) {
  const data = points
    .map((point, index) => ({
      categoryId: point.categoryId,
      categoryName:
        typeof point.categoryName === "string" &&
        point.categoryName.trim().length > 0
          ? point.categoryName.trim()
          : "Uncategorized",
      weightKg: toSafeNonNegativeNumber(point.weightKg),
      fill:
        CATEGORY_COLORS[index % CATEGORY_COLORS.length] ??
        "#166534",
    }))
    .filter((point) => point.weightKg > 0);

  const totalWeightKg = data.reduce(
    (total, point) => total + point.weightKg,
    0
  );
  const ariaLabel = `Pie chart of actual collected waste by category. Total ${formatWeightKg(
    totalWeightKg
  )} across ${data.length} ${
    data.length === 1 ? "category" : "categories"
  }.`;

  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,250px)_minmax(0,1fr)] sm:items-center">
      <ChartContainer
        config={WASTE_CATEGORY_CONFIG}
        role="img"
        aria-label={ariaLabel}
        className="mx-auto aspect-square w-full max-w-[250px]"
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
            data={data}
            dataKey="weightKg"
            nameKey="categoryName"
            innerRadius="50%"
            outerRadius="78%"
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell
                key={`${entry.categoryId}-${index}`}
                fill={entry.fill}
              />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <ul
        aria-label="Waste category legend"
        className="grid max-h-[250px] gap-2 overflow-y-auto pr-1"
      >
        {data.map((entry, index) => (
          <li
            key={`${entry.categoryId}-legend-${index}`}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex min-w-0 items-center gap-2 font-sans text-sm text-ink/75">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: entry.fill }}
              />
              <span className="truncate">{entry.categoryName}</span>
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

function StatusDistributionChart({
  points,
}: {
  points: CollectionRequestStatusDistributionPoint[];
}) {
  const data = points
    .map((point) => {
      const status = point.status;
      const meta = REQUEST_STATUS_META[status];
      const count = Math.max(
        0,
        Math.trunc(toSafeNonNegativeNumber(point.count))
      );

      return {
        status,
        label: meta?.label ?? status,
        count,
        fill: STATUS_COLORS[status] ?? "#64748b",
      };
    })
    .filter((point) => point.count > 0);

  const chartHeight = Math.max(220, data.length * 38 + 56);

  return (
    <ChartContainer
      config={STATUS_CONFIG}
      role="img"
      aria-label={`Horizontal bar chart of collection requests by current status. ${data
        .map((point) => `${point.label}: ${formatCount(point.count)}`)
        .join(", ")}.`}
      className="aspect-auto w-full"
      style={{ height: chartHeight }}
    >
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
        accessibilityLayer
      >
        <CartesianGrid
          horizontal={false}
          stroke={GRID_STROKE}
          strokeDasharray="3 3"
        />
        <XAxis
          type="number"
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => formatCount(Number(value))}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={112}
          tickLine={false}
          axisLine={false}
          interval={0}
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
          radius={[0, 2, 2, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        >
          {data.map((entry) => (
            <Cell key={entry.status} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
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

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminChartCard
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
        </AdminChartCard>

        <AdminChartCard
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
        </AdminChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminChartCard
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
        </AdminChartCard>

        <AdminChartCard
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
        </AdminChartCard>
      </div>

      <AdminChartCard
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
      </AdminChartCard>
    </div>
  );
}
