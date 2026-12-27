"use client";

import { useCallback, useEffect, useState } from "react";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import type {
  OperatorAssignedRequestItem,
  RequestStatus,
} from "@/lib/requests";

export type OperatorAssignedRequestStatusFilter =
  | RequestStatus
  | "all";

export type OperatorAssignedRequestsQuery = {
  page: number;
  limit: number;
  search: string;
  status: OperatorAssignedRequestStatusFilter;
};

const SEARCH_DEBOUNCE_MS = 350;

function getAssignedRequestsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view your assigned requests.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view assigned requests.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useOperatorAssignedRequests() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<OperatorAssignedRequestStatusFilter>("all");

  const {
    page,
    limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    reload,
  } = usePaginatedList<OperatorAssignedRequestItem>({
    load: ({ page: requestedPage, limit: requestedLimit }) =>
      requestsApi.getAssigned({
        page: requestedPage,
        limit: requestedLimit,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    getErrorMessage: (loadError) =>
      getAssignedRequestsErrorMessage(
        loadError,
        "We could not load your assigned requests right now. Please try again."
      ),
    queryKey: `${search}|${status}`,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();

      if (trimmed === search) {
        return;
      }

      resetPage();
      setSearch(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, search, resetPage]);

  const setStatusFilter = useCallback(
    (nextStatus: OperatorAssignedRequestStatusFilter) => {
      resetPage();
      setStatus(nextStatus);
    },
    [resetPage]
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    resetPage();
    setSearch("");
    setStatus("all");
  }, [resetPage]);

  const query: OperatorAssignedRequestsQuery = {
    page,
    limit,
    search,
    status,
  };

  return {
    query,
    searchInput,
    setSearchInput,
    setStatus: setStatusFilter,
    setPage,
    setLimit,
    clearFilters,
    result,
    isLoading,
    error,
    retry: reload,
  };
}
