import { apiRequest } from "@/lib/api/client";
import type {
  OperatorAssignedRequestSummary,
  OperatorCollectionStats,
  OperatorProfile,
  UpdateOperatorInput,
} from "@/lib/operators";

export const operatorsApi = {
  getAll(): Promise<OperatorProfile[]> {
    return apiRequest<OperatorProfile[]>("/operators");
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
