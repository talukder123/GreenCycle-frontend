import { apiRequest } from "@/lib/api/client";
import {
  buildPaginationQuery,
  type PaginatedResult,
  type PaginationParams,
} from "@/lib/pagination";
import type {
  RecyclingRequest,
  SaveRecyclingInput,
} from "@/lib/recycling";

export const recyclingApi = {
  getEligible(
    params: PaginationParams = {}
  ): Promise<PaginatedResult<RecyclingRequest>> {
    return apiRequest<PaginatedResult<RecyclingRequest>>(
      `/recycling${buildPaginationQuery(params)}`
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
