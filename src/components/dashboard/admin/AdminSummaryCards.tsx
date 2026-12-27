"use client";

import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Leaf,
  Recycle,
  Truck,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCount,
  formatCurrency,
  formatWeightKg,
} from "@/lib/requests";
import type { AdminDashboardSummary } from "@/lib/admin-dashboard";

type AdminSummaryCardConfig = {
  key: keyof AdminDashboardSummary;
  label: string;
  icon: LucideIcon;
  iconClass: string;
  format: (summary: AdminDashboardSummary) => string;
  note: (summary: AdminDashboardSummary) => string;
};

function safeNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : 0;
}

const SUMMARY_CARDS: readonly AdminSummaryCardConfig[] = [
  {
    key: "totalCustomers",
    label: "Total Customers",
    icon: UsersRound,
    iconClass: "bg-mint/30 text-forest",
    format: (summary) =>
      formatCount(safeNumber(summary.totalCustomers)),
    note: () => "Registered customer accounts",
  },
  {
    key: "totalOperators",
    label: "Total Operators",
    icon: Truck,
    iconClass: "bg-sky-50 text-sky-700",
    format: (summary) =>
      formatCount(safeNumber(summary.totalOperators)),
    note: () => "Operator accounts",
  },
  {
    key: "totalCollectionRequests",
    label: "Total Collection Requests",
    icon: ClipboardList,
    iconClass: "bg-slate-100 text-midnight",
    format: (summary) =>
      formatCount(safeNumber(summary.totalCollectionRequests)),
    note: () => "All-time collection requests",
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    icon: Clock,
    iconClass: "bg-amber-50 text-amber-700",
    format: (summary) =>
      formatCount(safeNumber(summary.pendingRequests)),
    note: () => "Awaiting review and approval",
  },
  {
    key: "scheduledPickups",
    label: "Scheduled Pickups",
    icon: CalendarClock,
    iconClass: "bg-sky-50 text-sky-700",
    format: (summary) =>
      formatCount(safeNumber(summary.scheduledPickups)),
    note: () => "Pickups currently scheduled",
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
  {
    key: "totalWasteCollectedKg",
    label: "Total Waste Collected",
    icon: Recycle,
    iconClass: "bg-slate-100 text-midnight",
    format: (summary) =>
      formatWeightKg(safeNumber(summary.totalWasteCollectedKg)),
    note: (summary) =>
      safeNumber(summary.totalWasteCollectedKg) > 0
        ? "Actual recorded collection weights"
        : "No waste collected yet",
  },
  {
    key: "totalRecycledWasteKg",
    label: "Total Recycled Waste",
    icon: Leaf,
    iconClass: "bg-mint/30 text-deep-green",
    format: (summary) =>
      formatWeightKg(safeNumber(summary.totalRecycledWasteKg)),
    note: (summary) =>
      safeNumber(summary.totalRecycledWasteKg) > 0
        ? "From processed recycling records"
        : "No recycled waste recorded yet",
  },
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: Wallet,
    iconClass: "bg-mint/30 text-forest",
    format: (summary) =>
      formatCurrency(safeNumber(summary.totalRevenue)),
    note: (summary) =>
      safeNumber(summary.totalRevenue) > 0
        ? "Verified paid transactions in BDT"
        : "No verified payments yet",
  },
];

function AdminSummaryCardsSkeleton() {
  return (
    <section
      aria-label="Platform summary"
      aria-busy="true"
      className="mt-6"
    >
      <span className="sr-only">Loading platform summary...</span>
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
            <Skeleton className="mt-auto pt-4 h-3 w-40" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminSummaryCards({
  isLoading,
  summary,
}: {
  isLoading: boolean;
  summary: AdminDashboardSummary | null;
}) {
  if (isLoading || !summary) {
    return <AdminSummaryCardsSkeleton />;
  }

  return (
    <section aria-label="Platform summary" className="mt-6">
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
