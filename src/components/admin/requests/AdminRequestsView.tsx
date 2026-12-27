"use client";

import { AdminRequestFilters } from "@/components/admin/requests/AdminRequestFilters";
import { AdminRequestListCard } from "@/components/admin/requests/AdminRequestListCard";
import { useAdminRequests } from "@/hooks/use-admin-requests";

export function AdminRequestsView() {
  const {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setPaymentStatus,
    setSort,
    setPage,
    setLimit,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
  } = useAdminRequests();

  const hasAppliedFilters =
    query.search.length > 0 ||
    query.status !== "all" ||
    query.paymentStatus !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;

  return (
    <div className="mt-6 space-y-6">
      <AdminRequestFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={query.status}
        onStatusChange={setStatus}
        paymentStatus={query.paymentStatus}
        onPaymentStatusChange={setPaymentStatus}
        sort={query.sort}
        onSortChange={setSort}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        result={result}
      />

      <AdminRequestListCard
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
