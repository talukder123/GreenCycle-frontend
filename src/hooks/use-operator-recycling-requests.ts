"use client";

import { usePaginatedList } from "@/hooks/use-paginated-list";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { recyclingApi } from "@/lib/api/recycling";
import { requestsApi } from "@/lib/api/requests";
import type {
  OperatorRecyclingRequestItem,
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

export function useOperatorRecyclingRequests() {
  const {
    page,
    limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    reload,
  } = usePaginatedList<OperatorRecyclingRequestItem>({
    load: async ({ page: requestedPage, limit: requestedLimit }) => {
      const [eligible, assigned] = await Promise.all([
        recyclingApi.getEligible({
          page: requestedPage,
          limit: requestedLimit,
        }),
        requestsApi
          .getAssigned({
            page: requestedPage,
            limit: requestedLimit,
            status: "PAID",
            paymentStatus: "PAID",
            sortBy: "createdAt",
            sortOrder: "desc",
          })
          .catch(() => null),
      ]);

      const customerById = new Map<
        string,
        OperatorAssignedCustomerSummary
      >();

      if (assigned) {
        for (const item of assigned.items) {
          if (item.customer) {
            customerById.set(item._id, item.customer);
          }
        }
      }

      return {
        ...eligible,
        items: eligible.items.map((request) => ({
          ...request,
          customer: customerById.get(request._id) ?? null,
        })),
      };
    },
    getErrorMessage: (loadError) =>
      getRecyclingListErrorMessage(
        loadError,
        "We could not load your recycling work right now. Please try again."
      ),
  });

  return {
    page,
    limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    retry: reload,
  };
}
