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
  search: string;
  status: OperatorAssignedRequestStatusFilter;
};

const SEARCH_DEBOUNCE_MS = 350;

type PageState = {
  requestKey: string;
  result: OperatorAssignedRequestListResult | null;
  error: string | null;
};

function createInitialQuery(): OperatorAssignedRequestsQuery {
  return {
    search: "",
    status: "all",
  };
}

function buildRequestKey(
  query: OperatorAssignedRequestsQuery,
  reloadKey: number
): string {
  return [query.search, query.status, reloadKey].join("|");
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

  const { search, status } = query;

  const requestKey = buildRequestKey(query, reloadKey);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();

      setQuery((current) => {
        if (current.search === trimmed) {
          return current;
        }

        return { ...current, search: trimmed };
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = buildRequestKey(
      { search, status },
      reloadKey
    );

    async function loadRequests() {
      try {
        const result = await requestsApi.getAllAssigned({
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

    void loadRequests();

    return () => {
      cancelled = true;
    };
  }, [search, status, reloadKey]);

  const retry = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const setStatus = useCallback(
    (nextStatus: OperatorAssignedRequestStatusFilter) => {
      setQuery((current) => {
        if (current.status === nextStatus) {
          return current;
        }

        return { ...current, status: nextStatus };
      });
    },
    []
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setQuery((current) => {
      if (current.search === "" && current.status === "all") {
        return current;
      }

      return { search: "", status: "all" };
    });
  }, []);

  const isLoading = pageState?.requestKey !== requestKey;
  const result = isLoading ? null : pageState?.result ?? null;
  const error = isLoading ? null : pageState?.error ?? null;

  return {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
  };
}
