"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { dashboardApi } from "@/lib/api/dashboard";
import type { AdminDashboardData } from "@/lib/admin-dashboard";

function getAdminDashboardErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view the admin dashboard.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view the admin dashboard.";
    }
  }

  return getApiErrorMessage(
    error,
    "We could not load the admin dashboard right now. Please try again."
  );
}

export function useAdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const result = await dashboardApi.getAdmin();

        if (cancelled) {
          return;
        }

        if (!result) {
          setData(null);
          setError(
            "We could not load the admin dashboard right now. Please try again."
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
        setError(getAdminDashboardErrorMessage(loadError));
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
