"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { dashboardApi } from "@/lib/api/dashboard";
import type { OperatorDashboardData } from "@/lib/operator-dashboard";

function getOperatorDashboardErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view the operator dashboard.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view the operator dashboard.";
    }
  }

  return getApiErrorMessage(
    error,
    "We could not load the operator dashboard right now. Please try again."
  );
}

export function useOperatorDashboard() {
  const [data, setData] = useState<OperatorDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const result = await dashboardApi.getOperator();

        if (cancelled) {
          return;
        }

        if (!result) {
          setData(null);
          setError(
            "We could not load the operator dashboard right now. Please try again."
          );
          return;
        }

        setData(result);
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setData(null);
        setError(getOperatorDashboardErrorMessage(loadError));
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
