import { apiRequest } from "@/lib/api/client";
import type {
  AdminRequestDetails,
  AdminRequestListResult,
  CollectionRequest,
  CreateRequestInput,
  OperatorAssignedRequestListResult,
  PaymentStatus,
  RecordCollectionInput,
  RequestDetails,
  RequestListResult,
  RequestStatus,
  SchedulePickupInput,
} from "@/lib/requests";

export type RequestListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: RequestStatus;
  paymentStatus?: PaymentStatus;
  areaId?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: "createdAt" | "updatedAt" | "preferredDate";
  sortOrder?: "asc" | "desc";
};

function buildRequestListQuery(params: RequestListParams): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.search && params.search.trim().length > 0) {
    searchParams.set("search", params.search.trim());
  }

  if (params.status) {
    searchParams.set("status", params.status);
  }

  if (params.paymentStatus) {
    searchParams.set("paymentStatus", params.paymentStatus);
  }

  if (params.areaId) {
    searchParams.set("areaId", params.areaId);
  }

  if (params.fromDate) {
    searchParams.set("fromDate", params.fromDate);
  }

  if (params.toDate) {
    searchParams.set("toDate", params.toDate);
  }

  if (params.sortBy) {
    searchParams.set("sortBy", params.sortBy);
  }

  if (params.sortOrder) {
    searchParams.set("sortOrder", params.sortOrder);
  }

  const query = searchParams.toString();

  return query.length > 0 ? `?${query}` : "";
}

const MAX_PAGE_LIMIT = 100;

export const requestsApi = {
  create(input: CreateRequestInput): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>("/requests", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  getById(id: string): Promise<RequestDetails> {
    return apiRequest<RequestDetails>(
      `/requests/${encodeURIComponent(id)}`
    );
  },

  cancel(id: string): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/cancel`,
      { method: "PATCH" }
    );
  },

  getMy(params: RequestListParams = {}): Promise<RequestListResult> {
    return apiRequest<RequestListResult>(
      `/requests/my${buildRequestListQuery(params)}`
    );
  },

  getAssigned(
    params: RequestListParams = {}
  ): Promise<OperatorAssignedRequestListResult> {
    return apiRequest<OperatorAssignedRequestListResult>(
      `/requests/assigned${buildRequestListQuery(params)}`
    );
  },

  async getAllAssigned(
    params: RequestListParams = {}
  ): Promise<OperatorAssignedRequestListResult> {
    const firstPage = await requestsApi.getAssigned({
      ...params,
      page: 1,
      limit: MAX_PAGE_LIMIT,
    });
    const items = [...firstPage.items];

    for (
      let page = 2;
      page <= firstPage.totalPages;
      page += 1
    ) {
      const nextPage = await requestsApi.getAssigned({
        ...params,
        page,
        limit: MAX_PAGE_LIMIT,
      });

      items.push(...nextPage.items);
    }

    return { ...firstPage, items };
  },

  getAllAdmin(
    params: RequestListParams = {}
  ): Promise<AdminRequestListResult> {
    return apiRequest<AdminRequestListResult>(
      `/requests${buildRequestListQuery(params)}`
    );
  },

  getAdminById(id: string): Promise<AdminRequestDetails> {
    return apiRequest<AdminRequestDetails>(
      `/requests/${encodeURIComponent(id)}`
    );
  },

  approve(
    id: string,
    operatorId: string
  ): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status: "APPROVED",
          operatorId,
        }),
      }
    );
  },

  reject(
    id: string,
    rejectionReason: string
  ): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status: "REJECTED",
          rejectionReason,
        }),
      }
    );
  },

  assignOperator(
    id: string,
    operatorId: string
  ): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/assign`,
      {
        method: "PATCH",
        body: JSON.stringify({ operatorId }),
      }
    );
  },

  schedulePickup(
    id: string,
    input: SchedulePickupInput
  ): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/schedule`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  recordCollection(
    id: string,
    input: RecordCollectionInput
  ): Promise<CollectionRequest> {
    return apiRequest<CollectionRequest>(
      `/requests/${encodeURIComponent(id)}/collection`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  async getAllMy(): Promise<CollectionRequest[]> {
    const firstPage = await requestsApi.getMy({
      page: 1,
      limit: MAX_PAGE_LIMIT,
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    const items: CollectionRequest[] = [...firstPage.items];

    for (let page = 2; page <= firstPage.totalPages; page += 1) {
      const nextPage = await requestsApi.getMy({
        page,
        limit: MAX_PAGE_LIMIT,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      items.push(...nextPage.items);
    }

    return items;
  },
};
