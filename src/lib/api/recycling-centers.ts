import { apiRequest } from "@/lib/api/client";
import {
  buildPaginationQuery,
  MAX_PAGE_SIZE,
  type PaginatedResult,
  type PaginationParams,
} from "@/lib/pagination";
import type {
  CreateRecyclingCenterInput,
  RecyclingCenter,
  UpdateRecyclingCenterInput,
} from "@/lib/recycling-centers";

async function fetchAllRecyclingCenters(): Promise<RecyclingCenter[]> {
  const firstPage = await recyclingCentersApi.getAll({
    page: 1,
    limit: MAX_PAGE_SIZE,
  });
  const items: RecyclingCenter[] = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const nextPage = await recyclingCentersApi.getAll({
      page,
      limit: MAX_PAGE_SIZE,
    });
    items.push(...nextPage.items);
  }

  return items;
}

export const recyclingCentersApi = {
  getActive(): Promise<RecyclingCenter[]> {
    return apiRequest<RecyclingCenter[]>("/recycling-centers/active");
  },

  getAll(
    params: PaginationParams = {}
  ): Promise<PaginatedResult<RecyclingCenter>> {
    return apiRequest<PaginatedResult<RecyclingCenter>>(
      `/recycling-centers${buildPaginationQuery(params)}`
    );
  },

  getAllAcrossPages(): Promise<RecyclingCenter[]> {
    return fetchAllRecyclingCenters();
  },

  getById(id: string): Promise<RecyclingCenter> {
    return apiRequest<RecyclingCenter>(
      `/recycling-centers/${encodeURIComponent(id)}`
    );
  },

  create(input: CreateRecyclingCenterInput): Promise<RecyclingCenter> {
    return apiRequest<RecyclingCenter>("/recycling-centers", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  update(
    id: string,
    input: UpdateRecyclingCenterInput
  ): Promise<RecyclingCenter> {
    return apiRequest<RecyclingCenter>(
      `/recycling-centers/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  updateStatus(
    id: string,
    isActive: boolean
  ): Promise<RecyclingCenter> {
    return apiRequest<RecyclingCenter>(
      `/recycling-centers/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );
  },
};
