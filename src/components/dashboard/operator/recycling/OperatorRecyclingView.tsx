"use client";

import { useMemo, useState } from "react";
import { OperatorRecyclingDetailsView } from "@/components/dashboard/operator/recycling/OperatorRecyclingDetailsView";
import { OperatorRecyclingFilters } from "@/components/dashboard/operator/recycling/OperatorRecyclingFilters";
import { OperatorRecyclingListCard } from "@/components/dashboard/operator/recycling/OperatorRecyclingListCard";
import { useOperatorRecyclingRequests } from "@/hooks/use-operator-recycling-requests";
import type { OperatorRecyclingRequestItem } from "@/lib/recycling";
import type { OperatorAssignedCustomerSummary } from "@/lib/requests";

type SelectedRecyclingRequest = {
  id: string;
  customer: OperatorAssignedCustomerSummary | null;
};

export function OperatorRecyclingView() {
  const {
    query,
    searchInput,
    setSearchInput,
    setProcessingStatus,
    setSort,
    setPage,
    setLimit,
    clearFilters,
    retry,
    result,
    isLoading,
    error,
  } = useOperatorRecyclingRequests();
  const requests = useMemo(
    () => result?.items ?? [],
    [result]
  );
  const totalItems = result?.totalItems ?? 0;
  const [selectedRequest, setSelectedRequest] =
    useState<SelectedRecyclingRequest | null>(null);

  const hasAppliedFilters =
    query.search.length > 0 ||
    query.processingStatus !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;

  function handleOpen(request: OperatorRecyclingRequestItem) {
    setSelectedRequest({
      id: request._id,
      customer: request.customer ?? null,
    });
  }

  function handleBack() {
    setSelectedRequest(null);
    retry();
  }

  if (selectedRequest) {
    return (
      <OperatorRecyclingDetailsView
        key={selectedRequest.id}
        requestId={selectedRequest.id}
        customer={selectedRequest.customer}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="mt-6 space-y-6">
      <OperatorRecyclingFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        processingStatus={query.processingStatus}
        onProcessingStatusChange={setProcessingStatus}
        sort={query.sort}
        onSortChange={setSort}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        totalCount={totalItems}
      />

      <OperatorRecyclingListCard
        isLoading={isLoading}
        error={error}
        requests={requests}
        totalItems={totalItems}
        page={result?.page ?? query.page}
        limit={result?.limit ?? query.limit}
        totalPages={result?.totalPages ?? 0}
        hasActiveFilters={hasAppliedFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onOpen={handleOpen}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />
    </div>
  );
}
