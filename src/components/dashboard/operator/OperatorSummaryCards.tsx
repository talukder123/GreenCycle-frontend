"use client";

import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Inbox,
  PackageCheck,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCount } from "@/lib/requests";
import type { OperatorDashboardSummary } from "@/lib/operator-dashboard";

type OperatorSummaryCardConfig = {
  key: keyof OperatorDashboardSummary;
  label: string;
  icon: LucideIcon;
  iconClass: string;
  format: (summary: OperatorDashboardSummary) => string;
  note: (summary: OperatorDashboardSummary) => string;
};

function safeNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : 0;
}

const SUMMARY_CARDS: readonly OperatorSummaryCardConfig[] = [
  {
    key: "totalAssignedRequests",
    label: "Total Assigned Requests",
    icon: ClipboardList,
    iconClass: "bg-slate-100 text-midnight",
    format: (summary) =>
      formatCount(safeNumber(summary.totalAssignedRequests)),
    note: () => "All collection requests assigned to you",
  },
  {
    key: "newAssignedRequests",
    label: "New Assigned Requests",
    icon: Inbox,
    iconClass: "bg-sky-50 text-sky-700",
    format: (summary) =>
      formatCount(safeNumber(summary.newAssignedRequests)),
    note: () => "Approved and awaiting pickup scheduling",
  },
  {
    key: "scheduledPickups",
    label: "Scheduled Pickups",
    icon: CalendarClock,
    iconClass: "bg-indigo-50 text-indigo-700",
    format: (summary) =>
      formatCount(safeNumber(summary.scheduledPickups)),
    note: () => "Pickups currently scheduled",
  },
  {
    key: "collectedRequests",
    label: "Collected Requests",
    icon: PackageCheck,
    iconClass: "bg-teal-50 text-teal-700",
    format: (summary) =>
      formatCount(safeNumber(summary.collectedRequests)),
    note: () => "Collected or awaiting payment",
  },
  {
    key: "completedRequests",
    label: "Completed Requests",
    icon: CheckCircle2,
    iconClass: "bg-mint/30 text-forest",
    format: (summary) =>
      formatCount(safeNumber(summary.completedRequests)),
    note: () => "Fully completed collections",
  },
];

function OperatorSummaryCardsSkeleton() {
  return (
    <section
      aria-label="Assigned request summary"
      aria-busy="true"
      className="mt-6"
    >
      <span className="sr-only">Loading assigned request summary...</span>
      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        {SUMMARY_CARDS.map((card) => (
          <div
            key={card.key}
            className="flex h-full flex-col rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="mt-0.5 h-3 w-24" />
              <Skeleton className="size-10 rounded-md" />
            </div>
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-auto pt-4 h-3 w-36" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function OperatorSummaryCards({
  isLoading,
  summary,
}: {
  isLoading: boolean;
  summary: OperatorDashboardSummary | null;
}) {
  if (isLoading || !summary) {
    return <OperatorSummaryCardsSkeleton />;
  }

  return (
    <section aria-label="Assigned request summary" className="mt-6">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
                {card.format(summary)}
              </p>

              <p className="mt-auto pt-4 font-sans text-xs leading-5 text-ink/55">
                {card.note(summary)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
