"use client";

import { OperatorRequestListCard } from "@/components/dashboard/operator/requests/OperatorRequestListCard";
import { OperatorRequestsFilters } from "@/components/dashboard/operator/requests/OperatorRequestsFilters";
import { useOperatorAssignedRequests } from "@/hooks/use-operator-assigned-requests";

export function OperatorRequestsView() {
  const {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setPage,
    setLimit,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
  } = useOperatorAssignedRequests();

  const hasAppliedFilters =
    query.search.length > 0 || query.status !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;

  return (
    <div className="mt-6 space-y-6">
      <OperatorRequestsFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={query.status}
        onStatusChange={setStatus}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        result={result}
      />

      <OperatorRequestListCard
        isLoading={isLoading}
        error={error}
        result={result}
        hasActiveFilters={hasAppliedFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />
    </div>
  );
}
