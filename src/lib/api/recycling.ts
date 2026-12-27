import { apiRequest } from "@/lib/api/client";
import {
  buildListQuery,
  type PaginatedResult,
  type PaginationParams,
  type SortOrderParam,
} from "@/lib/pagination";
import type {
  RecyclingRequest,
  SaveRecyclingInput,
} from "@/lib/recycling";

export type RecyclingSortBy =
  | "createdAt"
  | "updatedAt"
  | "requestNumber"
  | "status"
  | "preferredDate";

export type RecyclingListParams = PaginationParams & {
  search?: string;
  processingStatus?: "pending" | "processed";
  sortBy?: RecyclingSortBy;
  sortOrder?: SortOrderParam;
};

export const recyclingApi = {
  getEligible(
    params: RecyclingListParams = {}
  ): Promise<PaginatedResult<RecyclingRequest>> {
    return apiRequest<PaginatedResult<RecyclingRequest>>(
      `/recycling${buildListQuery(params)}`
    );
  },

  getById(requestId: string): Promise<RecyclingRequest> {
    return apiRequest<RecyclingRequest>(
      `/recycling/${encodeURIComponent(requestId)}`
    );
  },

  saveRecords(
    requestId: string,
    input: SaveRecyclingInput
  ): Promise<RecyclingRequest> {
    return apiRequest<RecyclingRequest>(
      `/recycling/${encodeURIComponent(requestId)}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    );
  },

  complete(requestId: string): Promise<RecyclingRequest> {
    return apiRequest<RecyclingRequest>(
      `/recycling/${encodeURIComponent(requestId)}/complete`,
      { method: "PATCH" }
    );
  },
};
