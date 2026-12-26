"use client";

import { RequestFilters } from "@/components/dashboard/customer/requests/RequestFilters";
import { RequestListCard } from "@/components/dashboard/customer/requests/RequestListCard";
import { RequestSummaryCards } from "@/components/dashboard/customer/requests/RequestSummaryCards";
import { useMyRequests } from "@/hooks/use-my-requests";

export function CustomerRequestsView() {
  const {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setPaymentStatus,
    setSortOrder,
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
  } = useMyRequests();

  const hasAppliedFilters =
    query.search.length > 0 ||
    query.status !== "all" ||
    query.paymentStatus !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;

  return (
    <div className="mt-6 space-y-6">
      <RequestSummaryCards
        isLoading={statsLoading}
        stats={stats}
        error={statsError}
        onRetry={retryStats}
      />

      <RequestFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={query.status}
        onStatusChange={setStatus}
        paymentStatus={query.paymentStatus}
        onPaymentStatusChange={setPaymentStatus}
        sortOrder={query.sortOrder}
        onSortOrderChange={setSortOrder}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        result={result}
      />

      <RequestListCard
        isLoading={isLoading}
        error={error}
        result={result}
        hasActiveFilters={hasAppliedFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onPageChange={setPage}
      />
    </div>
  );
}
