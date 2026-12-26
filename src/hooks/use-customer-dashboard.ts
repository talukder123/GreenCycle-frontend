"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/payments";
import { requestsApi } from "@/lib/api/requests";
import {
  buildCustomerDashboardSnapshot,
  type CustomerDashboardSnapshot,
} from "@/lib/customer-dashboard";

function getDashboardErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view your dashboard.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view this dashboard.";
    }
  }

  return getApiErrorMessage(
    error,
    "We could not load your dashboard right now. Please try again."
  );
}

export function useCustomerDashboard() {
  const [data, setData] = useState<CustomerDashboardSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [requests, paidPayments] = await Promise.all([
          requestsApi.getAllMy(),
          paymentsApi.getAllMyPaid(),
        ]);

        if (cancelled) {
          return;
        }

        setData(buildCustomerDashboardSnapshot(requests, paidPayments));
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setData(null);
        setError(getDashboardErrorMessage(loadError));
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { data, isLoading, error, retry };
}
