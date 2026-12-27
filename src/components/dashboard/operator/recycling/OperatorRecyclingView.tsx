"use client";

import { useMemo, useState } from "react";
import { OperatorRecyclingDetailsView } from "@/components/dashboard/operator/recycling/OperatorRecyclingDetailsView";
import { OperatorRecyclingFilters } from "@/components/dashboard/operator/recycling/OperatorRecyclingFilters";
import { OperatorRecyclingListCard } from "@/components/dashboard/operator/recycling/OperatorRecyclingListCard";
import { useOperatorRecyclingRequests } from "@/hooks/use-operator-recycling-requests";
import {
  matchesProcessingFilter,
  type OperatorRecyclingRequestItem,
  type RecyclingProcessingStatusFilter,
} from "@/lib/recycling";
import type { OperatorAssignedCustomerSummary } from "@/lib/requests";

type SelectedRecyclingRequest = {
  id: string;
  customer: OperatorAssignedCustomerSummary | null;
};

export function OperatorRecyclingView() {
  const {
    page,
    limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    retry,
  } = useOperatorRecyclingRequests();
  const requests = useMemo(
    () => result?.items ?? [],
    [result]
  );
  const totalItems = result?.totalItems ?? 0;
  const [searchInput, setSearchInput] = useState("");
  const [processingStatus, setProcessingStatus] =
    useState<RecyclingProcessingStatusFilter>("all");
  const [selectedRequest, setSelectedRequest] =
    useState<SelectedRecyclingRequest | null>(null);

  const normalizedSearch = searchInput.trim().toLowerCase();

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      if (
        !matchesProcessingFilter(
          request.items,
          processingStatus
        )
      ) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const customerName =
        request.customer?.name?.trim().toLowerCase() ?? "";

      return (
        request.requestNumber.toLowerCase().includes(normalizedSearch) ||
        customerName.includes(normalizedSearch)
      );
    });
  }, [requests, processingStatus, normalizedSearch]);

  const hasActiveFilters =
    normalizedSearch.length > 0 || processingStatus !== "all";

  function handleSearchChange(value: string) {
    setSearchInput(value);
    resetPage();
  }

  function handleProcessingStatusChange(
    value: RecyclingProcessingStatusFilter
  ) {
    setProcessingStatus(value);
    resetPage();
  }

  function clearFilters() {
    setSearchInput("");
    setProcessingStatus("all");
    resetPage();
  }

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
        onSearchChange={handleSearchChange}
        processingStatus={processingStatus}
        onProcessingStatusChange={handleProcessingStatusChange}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        totalCount={totalItems}
        filteredCount={filteredRequests.length}
      />

      <OperatorRecyclingListCard
        isLoading={isLoading}
        error={error}
        requests={filteredRequests}
        totalItems={totalItems}
        page={result?.page ?? page}
        limit={result?.limit ?? limit}
        totalPages={result?.totalPages ?? 0}
        hasActiveFilters={hasActiveFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onOpen={handleOpen}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />
    </div>
  );
}
