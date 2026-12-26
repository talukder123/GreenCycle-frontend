"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/payments";
import {
  summarizePayments,
  type PaymentListResult,
  type PaymentSummaryStats,
  type TransactionStatus,
} from "@/lib/payments";

export type PaymentStatusFilter = TransactionStatus | "all";

export type MyPaymentsQuery = {
  page: number;
  limit: number;
  status: PaymentStatusFilter;
};

const PAYMENTS_PAGE_SIZE = 10;

type PageState = {
  requestKey: string;
  result: PaymentListResult | null;
  error: string | null;
};

type StatsState = {
  requestKey: string;
  stats: PaymentSummaryStats | null;
  error: string | null;
};

function createInitialQuery(): MyPaymentsQuery {
  return {
    page: 1,
    limit: PAYMENTS_PAGE_SIZE,
    status: "all",
  };
}

function buildPageRequestKey(
  page: number,
  limit: number,
  status: PaymentStatusFilter,
  reloadKey: number
): string {
  return [page, limit, status, reloadKey].join("|");
}

function getPaymentsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view your payments.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view these payments.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useMyPayments() {
  const [query, setQuery] = useState<MyPaymentsQuery>(createInitialQuery);
  const [pageReloadKey, setPageReloadKey] = useState(0);
  const [statsReloadKey, setStatsReloadKey] = useState(0);
  const [pageState, setPageState] = useState<PageState | null>(null);
  const [statsState, setStatsState] = useState<StatsState | null>(null);

  const { page, limit, status } = query;

  const pageRequestKey = buildPageRequestKey(
    page,
    limit,
    status,
    pageReloadKey
  );
  const statsRequestKey = `stats|${statsReloadKey}`;

  const applyQueryPatch = useCallback(
    (patch: Partial<MyPaymentsQuery>) => {
      setQuery((current) => {
        const next = { ...current, ...patch };

        if (
          next.page === current.page &&
          next.limit === current.limit &&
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
    let cancelled = false;
    const currentKey = buildPageRequestKey(
      page,
      limit,
      status,
      pageReloadKey
    );

    async function loadPage() {
      try {
        const result = await paymentsApi.getMy({
          page,
          limit,
          status: status === "all" ? undefined : status,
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
          error: getPaymentsErrorMessage(
            loadError,
            "We could not load your payment history right now. Please try again."
          ),
        });
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [page, limit, status, pageReloadKey]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = `stats|${statsReloadKey}`;

    async function loadStats() {
      try {
        const allPayments = await paymentsApi.getAllMy();

        if (cancelled) {
          return;
        }

        setStatsState({
          requestKey: currentKey,
          stats: summarizePayments(allPayments),
          error: null,
        });
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setStatsState({
          requestKey: currentKey,
          stats: null,
          error: getPaymentsErrorMessage(
            loadError,
            "We could not load your payment statistics right now. Please try again."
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
    (nextStatus: PaymentStatusFilter) => {
      applyQueryPatch({ status: nextStatus, page: 1 });
    },
    [applyQueryPatch]
  );

  const clearFilters = useCallback(() => {
    applyQueryPatch({ status: "all", page: 1 });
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
    setStatus,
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
