"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { operatorsApi } from "@/lib/api/operators";
import type { OperatorProfile } from "@/lib/operators";

function getOperatorsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view operators.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to manage operators.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useAdminOperators() {
  const [operators, setOperators] = useState<
    OperatorProfile[] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadOperators() {
      try {
        const result = await operatorsApi.getAll();

        if (cancelled) {
          return;
        }

        setOperators(result);
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setOperators(null);
        setError(
          getOperatorsErrorMessage(
            loadError,
            "We could not load operators right now. Please try again."
          )
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadOperators();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { operators, isLoading, error, retry };
}
