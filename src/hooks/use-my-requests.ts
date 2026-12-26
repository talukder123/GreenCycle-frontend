"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import {
  buildCustomerDashboardSnapshot,
  type CustomerDashboardSummary,
} from "@/lib/customer-dashboard";
import type {
  PaymentStatus,
  RequestListResult,
  RequestStatus,
} from "@/lib/requests";

export type RequestStatusFilter = RequestStatus | "all";
export type PaymentStatusFilter = PaymentStatus | "all";
export type RequestSortOrder = "newest" | "oldest";

export type MyRequestsQuery = {
  page: number;
  limit: number;
  search: string;
  status: RequestStatusFilter;
  paymentStatus: PaymentStatusFilter;
  sortOrder: RequestSortOrder;
};

export type MyRequestsStats = Pick<
  CustomerDashboardSummary,
  | "totalRequests"
  | "pendingRequests"
  | "scheduledPickups"
  | "completedCollections"
>;

const REQUESTS_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

type PageState = {
  requestKey: string;
  result: RequestListResult | null;
  error: string | null;
};

type StatsState = {
  requestKey: string;
  stats: MyRequestsStats | null;
  error: string | null;
};

function createInitialQuery(): MyRequestsQuery {
  return {
    page: 1,
    limit: REQUESTS_PAGE_SIZE,
    search: "",
    status: "all",
    paymentStatus: "all",
    sortOrder: "newest",
  };
}

function buildPageRequestKey(
  page: number,
  limit: number,
  search: string,
  status: RequestStatusFilter,
  paymentStatus: PaymentStatusFilter,
  sortOrder: RequestSortOrder,
  reloadKey: number
): string {
  return [
    page,
    limit,
    search,
    status,
    paymentStatus,
    sortOrder,
    reloadKey,
  ].join("|");
}

function getRequestsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view your requests.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view these requests.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useMyRequests() {
  const [query, setQuery] = useState<MyRequestsQuery>(createInitialQuery);
  const [searchInput, setSearchInput] = useState("");
  const [pageReloadKey, setPageReloadKey] = useState(0);
  const [statsReloadKey, setStatsReloadKey] = useState(0);
  const [pageState, setPageState] = useState<PageState | null>(null);
  const [statsState, setStatsState] = useState<StatsState | null>(null);

  const {
    page,
    limit,
    search,
    status,
    paymentStatus,
    sortOrder,
  } = query;

  const pageRequestKey = buildPageRequestKey(
    page,
    limit,
    search,
    status,
    paymentStatus,
    sortOrder,
    pageReloadKey
  );
  const statsRequestKey = `stats|${statsReloadKey}`;

  const applyQueryPatch = useCallback(
    (patch: Partial<MyRequestsQuery>) => {
      setQuery((current) => {
        const next = { ...current, ...patch };

        if (
          next.page === current.page &&
          next.limit === current.limit &&
          next.search === current.search &&
          next.status === current.status &&
          next.paymentStatus === current.paymentStatus &&
          next.sortOrder === current.sortOrder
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
      page,
      limit,
      search,
      status,
      paymentStatus,
      sortOrder,
      pageReloadKey
    );

    async function loadPage() {
      try {
        const result = await requestsApi.getMy({
          page,
          limit,
          search: search || undefined,
          status: status === "all" ? undefined : status,
          paymentStatus:
            paymentStatus === "all" ? undefined : paymentStatus,
          sortBy: "createdAt",
          sortOrder: sortOrder === "newest" ? "desc" : "asc",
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
          error: getRequestsErrorMessage(
            loadError,
            "We could not load your collection requests right now. Please try again."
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
    sortOrder,
    pageReloadKey,
  ]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = `stats|${statsReloadKey}`;

    async function loadStats() {
      try {
        const allRequests = await requestsApi.getAllMy();

        if (cancelled) {
          return;
        }

        const snapshot = buildCustomerDashboardSnapshot(
          allRequests,
          []
        );
        const nextStats: MyRequestsStats = {
          totalRequests: snapshot.summary.totalRequests,
          pendingRequests: snapshot.summary.pendingRequests,
          scheduledPickups: snapshot.summary.scheduledPickups,
          completedCollections:
            snapshot.summary.completedCollections,
        };

        setStatsState({
          requestKey: currentKey,
          stats: nextStats,
          error: null,
        });
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setStatsState({
          requestKey: currentKey,
          stats: null,
          error: getRequestsErrorMessage(
            loadError,
            "We could not load your request statistics right now. Please try again."
          ),
        });
      }
    }

    void loadStats();

    return () => {
      cancelled = true;
    };
  }, [statsReloadKey]);

  const retryPage = useCallback(() => {
    setPageReloadKey((current) => current + 1);
  }, []);

  const retryStats = useCallback(() => {
    setStatsReloadKey((current) => current + 1);
  }, []);

  const setPage = useCallback(
    (nextPage: number) => {
      applyQueryPatch({ page: Math.max(1, Math.floor(nextPage)) });
    },
    [applyQueryPatch]
  );

  const setStatus = useCallback(
    (nextStatus: RequestStatusFilter) => {
      applyQueryPatch({ status: nextStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const setPaymentStatus = useCallback(
    (nextPaymentStatus: PaymentStatusFilter) => {
      applyQueryPatch({ paymentStatus: nextPaymentStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const setSortOrder = useCallback(
    (nextSortOrder: RequestSortOrder) => {
      applyQueryPatch({ sortOrder: nextSortOrder, page: 1 });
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

  const isPageLoading = pageState?.requestKey !== pageRequestKey;
  const result = isPageLoading ? null : pageState?.result ?? null;
  const error = isPageLoading ? null : pageState?.error ?? null;

  const isStatsLoading = statsState?.requestKey !== statsRequestKey;
  const stats = isStatsLoading ? null : statsState?.stats ?? null;
  const statsError = isStatsLoading
    ? null
    : statsState?.error ?? null;

  return {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setPaymentStatus,
    setSortOrder,
    setPage,
    clearFilters,
    result,
    isLoading: isPageLoading,
    error,
    retry: retryPage,
    stats,
    statsLoading: isStatsLoading,
    statsError,
    retryStats,
  };
}
