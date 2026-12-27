"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import type { AdminRequestDetails } from "@/lib/requests";

function getRequestErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view this request.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view this request.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useAdminRequestDetails(requestId: string) {
  const [request, setRequest] =
    useState<AdminRequestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRequest() {
      try {
        const result = await requestsApi.getAdminById(requestId);

        if (cancelled) {
          return;
        }

        setRequest(result);
        setError(null);
        setNotFound(false);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        if (
          loadError instanceof ApiError &&
          loadError.status === 404
        ) {
          setRequest(null);
          setError(null);
          setNotFound(true);
        } else {
          setRequest(null);
          setNotFound(false);
          setError(
            getRequestErrorMessage(
              loadError,
              "We could not load this request right now. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    void loadRequest();

    return () => {
      cancelled = true;
    };
  }, [requestId, reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setIsRefreshing(false);
    setError(null);
    setNotFound(false);
    setReloadKey((current) => current + 1);
  }, []);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setError(null);
    setNotFound(false);
    setReloadKey((current) => current + 1);
  }, []);

  return {
    request,
    isLoading,
    isRefreshing,
    error,
    notFound,
    retry,
    refresh,
  };
}
