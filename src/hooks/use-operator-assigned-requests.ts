"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import type {
  OperatorAssignedRequestListResult,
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

const REQUESTS_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

type PageState = {
  requestKey: string;
  result: OperatorAssignedRequestListResult | null;
  error: string | null;
};

function createInitialQuery(): OperatorAssignedRequestsQuery {
  return {
    page: 1,
    limit: REQUESTS_PAGE_SIZE,
    search: "",
    status: "all",
  };
}

function buildPageRequestKey(
  query: OperatorAssignedRequestsQuery,
  reloadKey: number
): string {
  return [
    query.page,
    query.limit,
    query.search,
    query.status,
    reloadKey,
  ].join("|");
}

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
  const [query, setQuery] =
    useState<OperatorAssignedRequestsQuery>(createInitialQuery);
  const [searchInput, setSearchInput] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [pageState, setPageState] = useState<PageState | null>(
    null
  );

  const { page, limit, search, status } = query;

  const pageRequestKey = buildPageRequestKey(query, reloadKey);

  const applyQueryPatch = useCallback(
    (patch: Partial<OperatorAssignedRequestsQuery>) => {
      setQuery((current) => {
        const next = { ...current, ...patch };

        if (
          next.page === current.page &&
          next.limit === current.limit &&
          next.search === current.search &&
          next.status === current.status
        ) {
          return current;
        }

        return next;
      });
    },
    []
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();

      setQuery((current) => {
        if (current.search === trimmed) {
          return current;
        }

        return { ...current, search: trimmed, page: 1 };
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = buildPageRequestKey(
      { page, limit, search, status },
      reloadKey
    );

    async function loadPage() {
      try {
        const result = await requestsApi.getAssigned({
          page,
          limit,
          search: search || undefined,
          status: status === "all" ? undefined : status,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        if (cancelled) {
          return;
        }

        setPageState({ requestKey: currentKey, result, error: null });
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setPageState({
          requestKey: currentKey,
          result: null,
          error: getAssignedRequestsErrorMessage(
            loadError,
            "We could not load your assigned requests right now. Please try again."
          ),
        });
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [page, limit, search, status, reloadKey]);

  const retry = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const setPage = useCallback(
    (nextPage: number) => {
      applyQueryPatch({ page: Math.max(1, Math.floor(nextPage)) });
    },
    [applyQueryPatch]
  );

  const setStatus = useCallback(
    (nextStatus: OperatorAssignedRequestStatusFilter) => {
      applyQueryPatch({ status: nextStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    applyQueryPatch({
      search: "",
      status: "all",
      page: 1,
    });
  }, [applyQueryPatch]);

  const isLoading = pageState?.requestKey !== pageRequestKey;
  const result = isLoading ? null : pageState?.result ?? null;
  const error = isLoading ? null : pageState?.error ?? null;

  return {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setPage,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
  };
}
