"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { recyclingApi } from "@/lib/api/recycling";
import { requestsApi } from "@/lib/api/requests";
import type {
  OperatorRecyclingRequestItem,
  RecyclingRequest,
} from "@/lib/recycling";
import type { OperatorAssignedCustomerSummary } from "@/lib/requests";

function getRecyclingListErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view recycling work.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view recycling work.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

async function attachCustomerSummaries(
  requests: RecyclingRequest[]
): Promise<OperatorRecyclingRequestItem[]> {
  if (requests.length === 0) {
    return [];
  }

  const customerById = new Map<
    string,
    OperatorAssignedCustomerSummary
  >();

  try {
    const assigned = await requestsApi.getAllAssigned({
      status: "PAID",
      paymentStatus: "PAID",
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    for (const item of assigned.items) {
      if (item.customer) {
        customerById.set(item._id, item.customer);
      }
    }
  } catch {
    customerById.clear();
  }

  return requests.map((request) => ({
    ...request,
    customer: customerById.get(request._id) ?? null,
  }));
}

export function useOperatorRecyclingRequests() {
  const [requests, setRequests] =
    useState<OperatorRecyclingRequestItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      try {
        const eligible = await recyclingApi.getEligible();
        const enriched = await attachCustomerSummaries(eligible);

        if (cancelled) {
          return;
        }

        setRequests(enriched);
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setRequests(null);
        setError(
          getRecyclingListErrorMessage(
            loadError,
            "We could not load your recycling work right now. Please try again."
          )
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { requests, isLoading, error, retry };
}
