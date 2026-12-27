"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import {
  requestsApi,
  type RequestListParams,
} from "@/lib/api/requests";
import {
  getCorrectedPage,
  normalizePageSize,
} from "@/lib/pagination";
import type {
  AdminRequestListResult,
  PaymentStatus,
  RequestStatus,
} from "@/lib/requests";

export type AdminRequestStatusFilter =
  | RequestStatus
  | "all";

export type AdminRequestPaymentStatusFilter =
  | PaymentStatus
  | "all";

export type AdminRequestSortOption =
  | "created-desc"
  | "created-asc"
  | "preferred-asc"
  | "preferred-desc";

export type AdminRequestsQuery = {
  page: number;
  limit: number;
  search: string;
  status: AdminRequestStatusFilter;
  paymentStatus: AdminRequestPaymentStatusFilter;
  sort: AdminRequestSortOption;
};

const REQUESTS_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

type PageState = {
  requestKey: string;
  result: AdminRequestListResult | null;
  error: string | null;
};

function createInitialQuery(): AdminRequestsQuery {
  return {
    page: 1,
    limit: REQUESTS_PAGE_SIZE,
    search: "",
    status: "all",
    paymentStatus: "all",
    sort: "created-desc",
  };
}

function getSortParams(
  sort: AdminRequestSortOption
): Pick<RequestListParams, "sortBy" | "sortOrder"> {
  switch (sort) {
    case "created-asc":
      return { sortBy: "createdAt", sortOrder: "asc" };
    case "preferred-asc":
      return { sortBy: "preferredDate", sortOrder: "asc" };
    case "preferred-desc":
      return { sortBy: "preferredDate", sortOrder: "desc" };
    case "created-desc":
    default:
      return { sortBy: "createdAt", sortOrder: "desc" };
  }
}

function buildPageRequestKey(query: AdminRequestsQuery, reloadKey: number): string {
  return [
    query.page,
    query.limit,
    query.search,
    query.status,
    query.paymentStatus,
    query.sort,
    reloadKey,
  ].join("|");
}

function getRequestsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view collection requests.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view collection requests.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useAdminRequests() {
  const [query, setQuery] =
    useState<AdminRequestsQuery>(createInitialQuery);
  const [searchInput, setSearchInput] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [pageState, setPageState] = useState<PageState | null>(
    null
  );

  const {
    page,
    limit,
    search,
    status,
    paymentStatus,
    sort,
  } = query;

  const pageRequestKey = buildPageRequestKey(query, reloadKey);

  const applyQueryPatch = useCallback(
    (patch: Partial<AdminRequestsQuery>) => {
      setQuery((current) => {
        const next = { ...current, ...patch };

        if (
          next.page === current.page &&
          next.limit === current.limit &&
          next.search === current.search &&
          next.status === current.status &&
          next.paymentStatus === current.paymentStatus &&
          next.sort === current.sort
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
      { page, limit, search, status, paymentStatus, sort },
      reloadKey
    );

    async function loadPage() {
      try {
        const sortParams = getSortParams(sort);
        const result = await requestsApi.getAllAdmin({
          page,
          limit,
          search: search || undefined,
          status: status === "all" ? undefined : status,
          paymentStatus:
            paymentStatus === "all" ? undefined : paymentStatus,
          sortBy: sortParams.sortBy,
          sortOrder: sortParams.sortOrder,
        });

        if (cancelled) {
          return;
        }

        const correctedPage = getCorrectedPage(page, result);

        if (correctedPage !== null) {
          setQuery((current) =>
            current.page === page
              ? { ...current, page: correctedPage }
              : current
          );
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
          error: getRequestsErrorMessage(
            loadError,
            "We could not load collection requests right now. Please try again."
          ),
        });
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [
    page,
    limit,
    search,
    status,
    paymentStatus,
    sort,
    reloadKey,
  ]);

  const retry = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const setPage = useCallback(
    (nextPage: number) => {
      applyQueryPatch({ page: Math.max(1, Math.floor(nextPage)) });
    },
    [applyQueryPatch]
  );

  const setLimit = useCallback(
    (nextLimit: number) => {
      applyQueryPatch({
        limit: normalizePageSize(nextLimit),
        page: 1,
      });
    },
    [applyQueryPatch]
  );

  const setStatus = useCallback(
    (nextStatus: AdminRequestStatusFilter) => {
      applyQueryPatch({ status: nextStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const setPaymentStatus = useCallback(
    (nextPaymentStatus: AdminRequestPaymentStatusFilter) => {
      applyQueryPatch({ paymentStatus: nextPaymentStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const setSort = useCallback(
    (nextSort: AdminRequestSortOption) => {
      applyQueryPatch({ sort: nextSort, page: 1 });
    },
    [applyQueryPatch]
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    applyQueryPatch({
      search: "",
      status: "all",
      paymentStatus: "all",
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
    setPaymentStatus,
    setSort,
    setPage,
    setLimit,
    clearFilters,
    result,
    isLoading,
    error,
    retry,
  };
}
