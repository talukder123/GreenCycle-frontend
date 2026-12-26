import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Recycle,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  calculateSharePercentage,
  type CustomerDashboardSummary,
} from "@/lib/customer-dashboard";
import {
  formatCount,
  formatCurrency,
  formatWeightKg,
} from "@/lib/requests";

const NEUTRAL_ICON_CLASS = "bg-slate-100 text-midnight";
const AMBER_ICON_CLASS = "bg-amber-50 text-amber-700";
const SKY_ICON_CLASS = "bg-sky-50 text-sky-700";
const GREEN_ICON_CLASS = "bg-mint/30 text-forest";

const AMBER_PILL_CLASS =
  "border-amber-500/25 bg-amber-50 text-amber-800";
const SKY_PILL_CLASS = "border-sky-500/25 bg-sky-50 text-sky-800";
const GREEN_PILL_CLASS =
  "border-forest/25 bg-mint/30 text-deep-green";

type PercentageMetricKey =
  | "pendingRequests"
  | "scheduledPickups"
  | "completedCollections";

type SummaryCardBase = {
  key: string;
  label: string;
  icon: LucideIcon;
  iconClass: string;
  value: (summary: CustomerDashboardSummary) => string;
};

type DistributionCardConfig = SummaryCardBase & {
  kind: "distribution";
};

type PercentageCardConfig = SummaryCardBase & {
  kind: "percentage";
  metricKey: PercentageMetricKey;
  pillClass: string;
  barClass: string;
  description: string;
};

type NoteCardConfig = SummaryCardBase & {
  kind: "note";
  note: (summary: CustomerDashboardSummary) => string;
};

type SummaryCardConfig =
  | DistributionCardConfig
  | PercentageCardConfig
  | NoteCardConfig;

function safeNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function formatPercentage(value: number): string {
  const rounded = Math.round(value * 10) / 10;

  return `${rounded.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })}%`;
}

const SUMMARY_CARDS: readonly SummaryCardConfig[] = [
  {
    key: "totalRequests",
    label: "Total Requests",
    icon: ClipboardList,
    iconClass: NEUTRAL_ICON_CLASS,
    kind: "distribution",
    value: (summary) => formatCount(safeNumber(summary.totalRequests)),
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    icon: Clock,
    iconClass: AMBER_ICON_CLASS,
    kind: "percentage",
    metricKey: "pendingRequests",
    pillClass: AMBER_PILL_CLASS,
    barClass: "bg-amber-500",
    description: "of total requests",
    value: (summary) => formatCount(safeNumber(summary.pendingRequests)),
  },
  {
    key: "scheduledPickups",
    label: "Scheduled Pickups",
    icon: CalendarClock,
    iconClass: SKY_ICON_CLASS,
    kind: "percentage",
    metricKey: "scheduledPickups",
    pillClass: SKY_PILL_CLASS,
    barClass: "bg-sky-500",
    description: "of total requests",
    value: (summary) => formatCount(safeNumber(summary.scheduledPickups)),
  },
  {
    key: "completedCollections",
    label: "Completed Collections",
    icon: CheckCircle2,
    iconClass: GREEN_ICON_CLASS,
    kind: "percentage",
    metricKey: "completedCollections",
    pillClass: GREEN_PILL_CLASS,
    barClass: "bg-forest",
    description: "completion rate",
    value: (summary) =>
      formatCount(safeNumber(summary.completedCollections)),
  },
  {
    key: "totalWasteCollectedKg",
    label: "Total Waste Collected",
    icon: Recycle,
    iconClass: NEUTRAL_ICON_CLASS,
    kind: "note",
    value: (summary) =>
      formatWeightKg(safeNumber(summary.totalWasteCollectedKg)),
    note: (summary) =>
      safeNumber(summary.totalWasteCollectedKg) > 0
        ? "Based on recorded actual weights"
        : "No waste collected yet",
  },
  {
    key: "totalAmountPaid",
    label: "Total Amount Paid",
    icon: Wallet,
    iconClass: NEUTRAL_ICON_CLASS,
    kind: "note",
    value: (summary) =>
      formatCurrency(safeNumber(summary.totalAmountPaid)),
    note: (summary) =>
      safeNumber(summary.totalAmountPaid) > 0
        ? "From verified paid transactions"
        : "No payments yet",
  },
];

function SummaryCardsSkeleton() {
  return (
    <section
      aria-label="Account summary"
      aria-busy="true"
      className="mt-6"
    >
      <span className="sr-only">Loading account summary...</span>
      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {SUMMARY_CARDS.map((card) => (
          <div
            key={card.key}
            className="flex h-full flex-col rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="mt-0.5 h-3 w-28" />
              <Skeleton className="size-10 rounded-md" />
            </div>
            <Skeleton className="mt-4 h-8 w-24" />

            <div className="mt-auto pt-4">
              {card.kind === "percentage" ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <Skeleton className="h-5 w-12 rounded-md" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="mt-2 h-1.5 w-full rounded-sm" />
                </>
              ) : card.kind === "distribution" ? (
                <>
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="mt-2 h-1.5 w-full rounded-sm" />
                </>
              ) : (
                <Skeleton className="h-3 w-40" />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function renderDistributionFooter(summary: CustomerDashboardSummary) {
  const totalRequests = safeNumber(summary.totalRequests);
  const pendingRequests = safeNumber(summary.pendingRequests);
  const scheduledPickups = safeNumber(summary.scheduledPickups);
  const completedCollections = safeNumber(summary.completedCollections);
  const otherRequests = Math.max(
    0,
    totalRequests -
      pendingRequests -
      scheduledPickups -
      completedCollections
  );

  const segments = [
    {
      key: "pending",
      title: "Pending",
      count: pendingRequests,
      width: calculateSharePercentage(pendingRequests, totalRequests),
      className: "bg-amber-500",
    },
    {
      key: "scheduled",
      title: "Scheduled",
      count: scheduledPickups,
      width: calculateSharePercentage(scheduledPickups, totalRequests),
      className: "bg-sky-500",
    },
    {
      key: "completed",
      title: "Completed",
      count: completedCollections,
      width: calculateSharePercentage(completedCollections, totalRequests),
      className: "bg-forest",
    },
    {
      key: "other",
      title: "Other statuses",
      count: otherRequests,
      width: calculateSharePercentage(otherRequests, totalRequests),
      className: "bg-slate-400",
    },
  ];

  const distributionLabel =
    totalRequests > 0
      ? `Request distribution: ${formatCount(pendingRequests)} pending, ${formatCount(scheduledPickups)} scheduled, ${formatCount(completedCollections)} completed, ${formatCount(otherRequests)} other.`
      : "Request distribution: no requests yet.";

  return (
    <div className="mt-auto pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50">
          Request distribution
        </span>
        {totalRequests === 0 ? (
          <span className="font-sans text-[11px] text-ink/45">
            No requests yet
          </span>
        ) : null}
      </div>
      <div
        role="img"
        aria-label={distributionLabel}
        className="mt-2 flex h-1.5 w-full overflow-hidden rounded-sm bg-slate-100"
      >
        {segments.map((segment) =>
          segment.width > 0 ? (
            <span
              key={segment.key}
              aria-hidden="true"
              title={`${segment.title}: ${formatCount(segment.count)}`}
              className={`h-full ${segment.className} motion-safe:transition-[width] motion-safe:duration-300 motion-reduce:transition-none`}
              style={{ width: `${segment.width}%` }}
            />
          ) : null
        )}
      </div>
    </div>
  );
}

function renderPercentageFooter(
  card: PercentageCardConfig,
  summary: CustomerDashboardSummary
) {
  const totalRequests = safeNumber(summary.totalRequests);
  const metricCount = safeNumber(summary[card.metricKey]);
  const percentage = calculateSharePercentage(
    metricCount,
    totalRequests
  );
  const formattedPercentage = formatPercentage(percentage);
  const hasRequests = totalRequests > 0;
  const description = hasRequests
    ? card.description
    : "No requests yet";
  const ariaValueNow = Math.round(percentage * 10) / 10;
  const progressLabel = hasRequests
    ? `${formattedPercentage} ${card.description}`
    : "No requests yet";

  return (
    <div className="mt-auto pt-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-heading text-[11px] font-semibold leading-4 tabular-nums ${card.pillClass}`}
        >
          {formattedPercentage}
        </span>
        <span className="truncate font-sans text-[11px] text-ink/50">
          {description}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${card.label}: ${progressLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ariaValueNow}
        className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100"
      >
        <div
          aria-hidden="true"
          className={`h-full rounded-sm ${card.barClass} motion-safe:transition-[width] motion-safe:duration-300 motion-reduce:transition-none`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function renderNoteFooter(
  card: NoteCardConfig,
  summary: CustomerDashboardSummary
) {
  return (
    <div className="mt-auto pt-4">
      <p className="font-sans text-xs leading-5 text-ink/55">
        {card.note(summary)}
      </p>
    </div>
  );
}

function renderCardFooter(
  card: SummaryCardConfig,
  summary: CustomerDashboardSummary
) {
  if (card.kind === "percentage") {
    return renderPercentageFooter(card, summary);
  }

  if (card.kind === "distribution") {
    return renderDistributionFooter(summary);
  }

  return renderNoteFooter(card, summary);
}

export function SummaryCards({
  isLoading,
  summary,
}: {
  isLoading: boolean;
  summary: CustomerDashboardSummary | null;
}) {
  if (isLoading || !summary) {
    return <SummaryCardsSkeleton />;
  }

  return (
    <section aria-label="Account summary" className="mt-6">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SUMMARY_CARDS.map((card) => {
          const Icon = card.icon;

          return (
            <li
              key={card.key}
              className="flex h-full flex-col rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                  {card.label}
                </p>
                <span
                  aria-hidden="true"
                  className={`flex size-10 shrink-0 items-center justify-center rounded-md ${card.iconClass}`}
                >
                  <Icon className="size-5" />
                </span>
              </div>

              <p className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-midnight tabular-nums">
                {card.value(summary)}
              </p>

              {renderCardFooter(card, summary)}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
