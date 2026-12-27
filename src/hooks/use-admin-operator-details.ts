"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { operatorsApi } from "@/lib/api/operators";
import type {
  OperatorAssignedRequestSummary,
  OperatorCollectionStats,
  OperatorProfile,
} from "@/lib/operators";

function getOperatorDetailsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view this operator.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view this operator.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useAdminOperatorDetails(operatorId: string) {
  const [operator, setOperator] =
    useState<OperatorProfile | null>(null);
  const [stats, setStats] =
    useState<OperatorCollectionStats | null>(null);
  const [requests, setRequests] = useState<
    OperatorAssignedRequestSummary[] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDetails() {
      try {
        const [profile, statsResult, requestsResult] =
          await Promise.all([
            operatorsApi.getById(operatorId),
            operatorsApi.getStats(operatorId),
            operatorsApi.getAssignedRequests(operatorId),
          ]);

        if (cancelled) {
          return;
        }

        setOperator(profile);
        setStats(statsResult);
        setRequests(requestsResult);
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
          setOperator(null);
          setStats(null);
          setRequests(null);
          setError(null);
          setNotFound(true);
        } else {
          setOperator(null);
          setStats(null);
          setRequests(null);
          setNotFound(false);
          setError(
            getOperatorDetailsErrorMessage(
              loadError,
              "We could not load this operator right now. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDetails();

    return () => {
      cancelled = true;
    };
  }, [operatorId, reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setNotFound(false);
    setReloadKey((current) => current + 1);
  }, []);

  return {
    operator,
    setOperator,
    stats,
    requests,
    isLoading,
    error,
    notFound,
    retry,
  };
}
