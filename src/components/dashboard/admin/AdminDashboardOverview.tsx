"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import { AdminDashboardCharts } from "@/components/dashboard/admin/AdminDashboardCharts";
import { AdminSummaryCards } from "@/components/dashboard/admin/AdminSummaryCards";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

export function AdminDashboardOverview({
  adminName,
}: {
  adminName: string;
}) {
  const { data, isLoading, error, retry } = useAdminDashboard();
  const trimmedName = adminName.trim();
  const firstName = trimmedName.split(/\s+/)[0] || trimmedName;

  return (
    <div className="flex-1 bg-slate-50" aria-busy={isLoading}>
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-forest"
              />
              Admin dashboard
            </p>
            <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
              Welcome back{firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
              Monitor platform-wide customers, operators, collection
              operations, recycling, and verified revenue from live
              database records.
            </p>
          </div>
        </div>

        {error ? (
          <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not load the admin dashboard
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
        ) : (
          <>
            <AdminSummaryCards
              isLoading={isLoading}
              summary={data?.summary ?? null}
            />
            <AdminDashboardCharts
              isLoading={isLoading}
              charts={data?.charts ?? null}
            />
          </>
        )}
      </section>
    </div>
  );
}
