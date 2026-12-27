import { apiRequest } from "@/lib/api/client";
import type {
  CreateRecyclingCenterInput,
  RecyclingCenter,
  UpdateRecyclingCenterInput,
} from "@/lib/recycling-centers";

export const recyclingCentersApi = {
  getActive(): Promise<RecyclingCenter[]> {
    return apiRequest<RecyclingCenter[]>("/recycling-centers/active");
  },

  getAll(): Promise<RecyclingCenter[]> {
    return apiRequest<RecyclingCenter[]>("/recycling-centers");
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
