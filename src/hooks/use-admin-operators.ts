"use client";

import { useCallback, useEffect, useState } from "react";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import {
  operatorsApi,
  type OperatorSortBy,
} from "@/lib/api/operators";
import type {
  OperatorProfile,
  OperatorStatusFilter,
} from "@/lib/operators";
import type { SortOrderParam } from "@/lib/pagination";

export type AdminOperatorSortOption =
  | "created-desc"
  | "created-asc"
  | "name-asc"
  | "name-desc"
  | "email-asc"
  | "email-desc";

export type AdminOperatorsQuery = {
  page: number;
  limit: number;
  search: string;
  status: OperatorStatusFilter;
  sort: AdminOperatorSortOption;
};

const SEARCH_DEBOUNCE_MS = 350;

function getSortParams(
  sort: AdminOperatorSortOption
): { sortBy: OperatorSortBy; sortOrder: SortOrderParam } {
  switch (sort) {
    case "created-asc":
      return { sortBy: "createdAt", sortOrder: "asc" };
    case "name-asc":
      return { sortBy: "name", sortOrder: "asc" };
    case "name-desc":
      return { sortBy: "name", sortOrder: "desc" };
    case "email-asc":
      return { sortBy: "email", sortOrder: "asc" };
    case "email-desc":
      return { sortBy: "email", sortOrder: "desc" };
    case "created-desc":
    default:
      return { sortBy: "createdAt", sortOrder: "desc" };
  }
}

function getOperatorsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view operators.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to manage operators.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useAdminOperators() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<OperatorStatusFilter>("all");
  const [sort, setSort] =
    useState<AdminOperatorSortOption>("created-desc");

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
  } = usePaginatedList<OperatorProfile>({
    load: ({ page: requestedPage, limit: requestedLimit }) => {
      const sortParams = getSortParams(sort);

      return operatorsApi.getAll({
        page: requestedPage,
        limit: requestedLimit,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        sortBy: sortParams.sortBy,
        sortOrder: sortParams.sortOrder,
      });
    },
    getErrorMessage: (loadError) =>
      getOperatorsErrorMessage(
        loadError,
        "We could not load operators right now. Please try again."
      ),
    queryKey: `${search}|${status}|${sort}`,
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
    (nextStatus: OperatorStatusFilter) => {
      resetPage();
      setStatus(nextStatus);
    },
    [resetPage]
  );

  const setSortOption = useCallback(
    (nextSort: AdminOperatorSortOption) => {
      resetPage();
      setSort(nextSort);
    },
    [resetPage]
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    resetPage();
    setSearch("");
    setStatus("all");
  }, [resetPage]);

  const query: AdminOperatorsQuery = {
    page,
    limit,
    search,
    status,
    sort,
  };

  return {
    query,
    searchInput,
    setSearchInput,
    setStatus: setStatusFilter,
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
