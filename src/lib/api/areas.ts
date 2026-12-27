import { apiRequest } from "@/lib/api/client";
import {
  buildPaginationQuery,
  type PaginatedResult,
  type PaginationParams,
} from "@/lib/pagination";
import type {
  Area,
  CreateAreaInput,
  UpdateAreaInput,
} from "@/lib/areas";

export const areasApi = {
  getActive(): Promise<Area[]> {
    return apiRequest<Area[]>("/areas/active", { skipAuth: true });
  },

  getAll(
    params: PaginationParams = {}
  ): Promise<PaginatedResult<Area>> {
    return apiRequest<PaginatedResult<Area>>(
      `/areas${buildPaginationQuery(params)}`
    );
  },

  getById(id: string): Promise<Area> {
    return apiRequest<Area>(
      `/areas/${encodeURIComponent(id)}`
    );
  },

  create(input: CreateAreaInput): Promise<Area> {
    return apiRequest<Area>("/areas", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateAreaInput): Promise<Area> {
    return apiRequest<Area>(
      `/areas/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  updateStatus(id: string, isActive: boolean): Promise<Area> {
    return apiRequest<Area>(
      `/areas/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );
  },

  delete(id: string): Promise<void> {
    return apiRequest<void>(
      `/areas/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
};
