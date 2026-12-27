"use client";

import { useCallback, useEffect, useState } from "react";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import {
  recyclingApi,
  type RecyclingSortBy,
} from "@/lib/api/recycling";
import { requestsApi } from "@/lib/api/requests";
import type {
  OperatorRecyclingRequestItem,
  RecyclingProcessingStatusFilter,
} from "@/lib/recycling";
import type { OperatorAssignedCustomerSummary } from "@/lib/requests";
import type { SortOrderParam } from "@/lib/pagination";

export type OperatorRecyclingSortOption =
  | "created-desc"
  | "created-asc"
  | "requestNumber-asc"
  | "requestNumber-desc"
  | "preferred-asc"
  | "preferred-desc";

export type OperatorRecyclingRequestsQuery = {
  page: number;
  limit: number;
  search: string;
  processingStatus: RecyclingProcessingStatusFilter;
  sort: OperatorRecyclingSortOption;
};

const SEARCH_DEBOUNCE_MS = 350;

function getSortParams(
  sort: OperatorRecyclingSortOption
): { sortBy: RecyclingSortBy; sortOrder: SortOrderParam } {
  switch (sort) {
    case "created-asc":
      return { sortBy: "createdAt", sortOrder: "asc" };
    case "requestNumber-asc":
      return { sortBy: "requestNumber", sortOrder: "asc" };
    case "requestNumber-desc":
      return { sortBy: "requestNumber", sortOrder: "desc" };
    case "preferred-asc":
      return { sortBy: "preferredDate", sortOrder: "asc" };
    case "preferred-desc":
      return { sortBy: "preferredDate", sortOrder: "desc" };
    case "created-desc":
    default:
      return { sortBy: "createdAt", sortOrder: "desc" };
  }
}

function getRecyclingListErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view recycling work.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view recycling work.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useOperatorRecyclingRequests() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [processingStatus, setProcessingStatus] =
    useState<RecyclingProcessingStatusFilter>("all");
  const [sort, setSort] =
    useState<OperatorRecyclingSortOption>("created-desc");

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
  } = usePaginatedList<OperatorRecyclingRequestItem>({
    load: async ({
      page: requestedPage,
      limit: requestedLimit,
    }) => {
      const sortParams = getSortParams(sort);
      const [eligible, assigned] = await Promise.all([
        recyclingApi.getEligible({
          page: requestedPage,
          limit: requestedLimit,
          search: search || undefined,
          processingStatus:
            processingStatus === "all"
              ? undefined
              : processingStatus,
          sortBy: sortParams.sortBy,
          sortOrder: sortParams.sortOrder,
        }),
        requestsApi
          .getAllAssigned({
            search: search || undefined,
            status: "PAID",
            paymentStatus: "PAID",
            sortBy: "createdAt",
            sortOrder: "desc",
          })
          .catch(() => null),
      ]);

      const customerById = new Map<
        string,
        OperatorAssignedCustomerSummary
      >();

      if (assigned) {
        for (const item of assigned.items) {
          if (item.customer) {
            customerById.set(item._id, item.customer);
          }
        }
      }

      return {
        ...eligible,
        items: eligible.items.map((request) => ({
          ...request,
          customer: customerById.get(request._id) ?? null,
        })),
      };
    },
    getErrorMessage: (loadError) =>
      getRecyclingListErrorMessage(
        loadError,
        "We could not load your recycling work right now. Please try again."
      ),
    queryKey: `${search}|${processingStatus}|${sort}`,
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

  const setProcessingStatusFilter = useCallback(
    (nextStatus: RecyclingProcessingStatusFilter) => {
      resetPage();
      setProcessingStatus(nextStatus);
    },
    [resetPage]
  );

  const setSortOption = useCallback(
    (nextSort: OperatorRecyclingSortOption) => {
      resetPage();
      setSort(nextSort);
    },
    [resetPage]
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    resetPage();
    setSearch("");
    setProcessingStatus("all");
  }, [resetPage]);

  const query: OperatorRecyclingRequestsQuery = {
    page,
    limit,
    search,
    processingStatus,
    sort,
  };

  return {
    query,
    searchInput,
    setSearchInput,
    setProcessingStatus: setProcessingStatusFilter,
    setSort: setSortOption,
    setPage,
    setLimit,
    clearFilters,
    retry: reload,
    result,
    isLoading,
    error,
  };
}
