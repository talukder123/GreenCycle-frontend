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
  const { requests, isLoading, error, retry } =
    useOperatorRecyclingRequests();
  const [searchInput, setSearchInput] = useState("");
  const [processingStatus, setProcessingStatus] =
    useState<RecyclingProcessingStatusFilter>("all");
  const [selectedRequest, setSelectedRequest] =
    useState<SelectedRecyclingRequest | null>(null);

  const normalizedSearch = searchInput.trim().toLowerCase();

  const filteredRequests = useMemo(() => {
    if (!requests) {
      return [];
    }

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

  function clearFilters() {
    setSearchInput("");
    setProcessingStatus("all");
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
        onSearchChange={setSearchInput}
        processingStatus={processingStatus}
        onProcessingStatusChange={setProcessingStatus}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        isLoading={isLoading}
        totalCount={requests?.length ?? 0}
        filteredCount={filteredRequests.length}
      />

      <OperatorRecyclingListCard
        isLoading={isLoading}
        error={error}
        requests={filteredRequests}
        hasActiveFilters={hasActiveFilters}
        onRetry={retry}
        onClearFilters={clearFilters}
        onOpen={handleOpen}
      />
    </div>
  );
}
