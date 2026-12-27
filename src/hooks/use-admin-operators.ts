"use client";

import { usePaginatedList } from "@/hooks/use-paginated-list";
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
  return usePaginatedList<OperatorProfile>({
    load: ({ page, limit }) =>
      operatorsApi.getAll({ page, limit }),
    getErrorMessage: (error) =>
      getOperatorsErrorMessage(
        error,
        "We could not load operators right now. Please try again."
      ),
  });
}
