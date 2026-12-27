"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import type { RequestDetails } from "@/lib/requests";

export function useRequestDetails(requestId: string) {
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRequest() {
      try {
        const result = await requestsApi.getById(requestId);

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
            getApiErrorMessage(
              loadError,
              "We could not load this request right now. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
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
    setError(null);
    setNotFound(false);
    setReloadKey((current) => current + 1);
  }, []);

  return { request, setRequest, isLoading, error, notFound, retry };
}
