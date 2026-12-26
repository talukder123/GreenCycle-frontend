"use client";

import {
  CheckCircle2,
  CircleAlert,
  Clock,
  ReceiptText,
  RefreshCw,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PaymentSummaryStats } from "@/lib/payments";
import { formatCount, formatCurrency } from "@/lib/requests";

type SummaryCardConfig = {
  key: keyof PaymentSummaryStats;
  label: string;
  icon: LucideIcon;
  iconClass: string;
  format: (value: number) => string;
};

const SUMMARY_CARDS: readonly SummaryCardConfig[] = [
  {
    key: "totalTransactions",
    label: "Total Transactions",
    icon: ReceiptText,
    iconClass: "bg-slate-100 text-midnight",
    format: formatCount,
  },
  {
    key: "totalAmountPaid",
    label: "Total Amount Paid",
    icon: Wallet,
    iconClass: "bg-mint/30 text-forest",
    format: formatCurrency,
  },
  {
    key: "successfulPayments",
    label: "Successful Payments",
    icon: CheckCircle2,
    iconClass: "bg-mint/30 text-forest",
    format: formatCount,
  },
  {
    key: "pendingPayments",
    label: "Pending Payments",
    icon: Clock,
    iconClass: "bg-amber-50 text-amber-700",
    format: formatCount,
  },
];

function PaymentSummarySkeleton() {
  return (
    <section aria-label="Payment statistics" aria-busy="true">
      <span className="sr-only">Loading payment statistics...</span>
      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SUMMARY_CARDS.map((card) => (
          <div
            key={card.key}
            className="flex items-start justify-between gap-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="size-10 shrink-0 rounded-md" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function PaymentSummaryCards({
  isLoading,
  stats,
  error,
  onRetry,
}: {
  isLoading: boolean;
  stats: PaymentSummaryStats | null;
  error: string | null;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <section aria-label="Payment statistics">
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load payment statistics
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
    return <PaymentSummarySkeleton />;
  }

  return (
    <section aria-label="Payment statistics">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((card) => {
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
                  {card.format(value)}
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
