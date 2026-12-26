"use client";

import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MyRequestsStats } from "@/hooks/use-my-requests";
import { formatCount } from "@/lib/requests";

type StatCardConfig = {
  key: keyof MyRequestsStats;
  label: string;
  icon: LucideIcon;
  iconClass: string;
};

const STAT_CARDS: readonly StatCardConfig[] = [
  {
    key: "totalRequests",
    label: "Total Requests",
    icon: ClipboardList,
    iconClass: "bg-slate-100 text-midnight",
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    icon: Clock,
    iconClass: "bg-amber-50 text-amber-700",
  },
  {
    key: "scheduledPickups",
    label: "Scheduled Pickups",
    icon: CalendarClock,
    iconClass: "bg-sky-50 text-sky-700",
  },
  {
    key: "completedCollections",
    label: "Completed Collections",
    icon: CheckCircle2,
    iconClass: "bg-mint/30 text-forest",
  },
];

function RequestSummarySkeleton() {
  return (
    <section aria-label="Request statistics" aria-busy="true">
      <span className="sr-only">Loading request statistics...</span>
      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {STAT_CARDS.map((card) => (
          <div
            key={card.key}
            className="flex items-start justify-between gap-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="size-10 shrink-0 rounded-md" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function RequestSummaryCards({
  isLoading,
  stats,
  error,
  onRetry,
}: {
  isLoading: boolean;
  stats: MyRequestsStats | null;
  error: string | null;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <section aria-label="Request statistics">
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load request statistics
            </AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>

          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || !stats) {
    return <RequestSummarySkeleton />;
  }

  return (
    <section aria-label="Request statistics">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key] ?? 0;

          return (
            <li
              key={card.key}
              className="flex items-start justify-between gap-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="min-w-0">
                <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                  {card.label}
                </p>
                <p className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-midnight tabular-nums sm:text-3xl">
                  {formatCount(value)}
                </p>
              </div>

              <span
                aria-hidden="true"
                className={`flex size-10 shrink-0 items-center justify-center rounded-md ${card.iconClass}`}
              >
                <Icon className="size-5" />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
