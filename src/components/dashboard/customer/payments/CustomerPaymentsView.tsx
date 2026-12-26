"use client";

import { useState } from "react";
import { PaymentDetailsDialog } from "@/components/dashboard/customer/payments/PaymentDetailsDialog";
import { PaymentFilters } from "@/components/dashboard/customer/payments/PaymentFilters";
import { PaymentListCard } from "@/components/dashboard/customer/payments/PaymentListCard";
import { PaymentSummaryCards } from "@/components/dashboard/customer/payments/PaymentSummaryCards";
import { useMyPayments } from "@/hooks/use-my-payments";
import type { PaymentDto } from "@/lib/payments";

export function CustomerPaymentsView() {
  const {
    query,
    setStatus,
    setPage,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
    stats,
    statsLoading,
    statsError,
    retryStats,
  } = useMyPayments();
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentDto | null>(null);

  const hasActiveFilters = query.status !== "all";

  return (
    <div className="mt-6 space-y-6">
      <PaymentSummaryCards
        isLoading={statsLoading}
        stats={stats}
        error={statsError}
        onRetry={retryStats}
      />

      <PaymentFilters
        status={query.status}
        onStatusChange={setStatus}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        result={result}
      />

      <PaymentListCard
        isLoading={isLoading}
        error={error}
        result={result}
        hasActiveFilters={hasActiveFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onPageChange={setPage}
        onViewDetails={setSelectedPayment}
      />

      <PaymentDetailsDialog
        payment={selectedPayment}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedPayment(null);
          }
        }}
      />
    </div>
  );
}
