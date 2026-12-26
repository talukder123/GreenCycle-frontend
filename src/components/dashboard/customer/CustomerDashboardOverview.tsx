"use client";

import Link from "next/link";
import {
  CircleAlert,
  PackagePlus,
  RefreshCw,
} from "lucide-react";
import { QuickActions } from "@/components/dashboard/customer/QuickActions";
import { RecentRequests } from "@/components/dashboard/customer/RecentRequests";
import { RequestStatusOverview } from "@/components/dashboard/customer/RequestStatusOverview";
import { SummaryCards } from "@/components/dashboard/customer/SummaryCards";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useCustomerDashboard } from "@/hooks/use-customer-dashboard";

const primaryActionClasses =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

export function CustomerDashboardOverview({
  customerName,
}: {
  customerName: string;
}) {
  const { data, isLoading, error, retry } = useCustomerDashboard();
  const trimmedName = customerName.trim();
  const firstName = trimmedName.split(/\s+/)[0] || trimmedName;

  return (
    <div className="flex-1 bg-slate-50" aria-busy={isLoading}>
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
                <span aria-hidden="true" className="h-px w-6 bg-forest" />
                Customer dashboard
              </p>
              <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
                Welcome back{firstName ? `, ${firstName}` : ""}
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
                Track your waste collection requests, payments, and recycling
                progress in one place.
              </p>
            </div>

            <Link
              href="/dashboard/request-pickup"
              className={`${primaryActionClasses} w-full sm:w-auto`}
            >
              <PackagePlus className="size-4" aria-hidden="true" />
              Request Waste Pickup
            </Link>
          </div>
        </div>

        {error ? (
          <>
            <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading font-semibold">
                  Could not load your dashboard
                </AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>

              <Button
                type="button"
                variant="outline"
                onClick={retry}
                className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>

            <div className="mt-6">
              <QuickActions />
            </div>
          </>
        ) : (
          <>
            <SummaryCards
              isLoading={isLoading}
              summary={data?.summary ?? null}
            />

            <RecentRequests
              isLoading={isLoading}
              requests={data?.recentRequests ?? []}
            />

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <RequestStatusOverview
                isLoading={isLoading}
                counts={data?.statusCounts ?? null}
              />
              <QuickActions />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
