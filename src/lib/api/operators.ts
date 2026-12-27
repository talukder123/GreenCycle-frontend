import { apiRequest } from "@/lib/api/client";
import {
  buildListQuery,
  MAX_PAGE_SIZE,
  type PaginatedResult,
  type PaginationParams,
  type SortOrderParam,
} from "@/lib/pagination";
import type {
  OperatorAssignedRequestSummary,
  OperatorCollectionStats,
  OperatorProfile,
  UpdateOperatorInput,
} from "@/lib/operators";

export type OperatorSortBy =
  | "name"
  | "email"
  | "phone"
  | "isBlocked"
  | "status"
  | "createdAt"
  | "updatedAt";

export type OperatorListParams = PaginationParams & {
  search?: string;
  status?: "active" | "inactive";
  sortBy?: OperatorSortBy;
  sortOrder?: SortOrderParam;
};

async function fetchAllOperators(): Promise<OperatorProfile[]> {
  const firstPage = await operatorsApi.getAll({
    page: 1,
    limit: MAX_PAGE_SIZE,
  });
  const items: OperatorProfile[] = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const nextPage = await operatorsApi.getAll({
      page,
      limit: MAX_PAGE_SIZE,
    });
    items.push(...nextPage.items);
  }

  return items;
}

export const operatorsApi = {
  getAll(
    params: OperatorListParams = {}
  ): Promise<PaginatedResult<OperatorProfile>> {
    return apiRequest<PaginatedResult<OperatorProfile>>(
      `/operators${buildListQuery(params)}`
    );
  },

  getAllAcrossPages(): Promise<OperatorProfile[]> {
    return fetchAllOperators();
  },

  getById(id: string): Promise<OperatorProfile> {
    return apiRequest<OperatorProfile>(
      `/operators/${encodeURIComponent(id)}`
    );
  },

  getStats(id: string): Promise<OperatorCollectionStats> {
    return apiRequest<OperatorCollectionStats>(
      `/operators/${encodeURIComponent(id)}/stats`
    );
  },

  getAssignedRequests(
    id: string
  ): Promise<OperatorAssignedRequestSummary[]> {
    return apiRequest<OperatorAssignedRequestSummary[]>(
      `/operators/${encodeURIComponent(id)}/requests`
    );
  },

  update(
    id: string,
    input: UpdateOperatorInput
  ): Promise<OperatorProfile> {
    return apiRequest<OperatorProfile>(
      `/operators/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  updateStatus(
    id: string,
    isBlocked: boolean
  ): Promise<OperatorProfile> {
    return apiRequest<OperatorProfile>(
      `/operators/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isBlocked }),
      }
    );
  },

  delete(id: string): Promise<{ id: string }> {
    return apiRequest<{ id: string }>(
      `/operators/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
};
