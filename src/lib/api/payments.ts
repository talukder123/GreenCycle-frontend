import { apiRequest } from "@/lib/api/client";
import type {
  PaymentDto,
  PaymentListResult,
  TransactionStatus,
} from "@/lib/payments";

export type PaymentListParams = {
  page?: number;
  limit?: number;
  status?: TransactionStatus;
};

function buildPaymentListQuery(params: PaymentListParams): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.status) {
    searchParams.set("status", params.status);
  }

  const query = searchParams.toString();

  return query.length > 0 ? `?${query}` : "";
}

const MAX_PAGE_LIMIT = 100;

export const paymentsApi = {
  getMy(params: PaymentListParams = {}): Promise<PaymentListResult> {
    return apiRequest<PaymentListResult>(
      `/payments/my${buildPaymentListQuery(params)}`
    );
  },

  async getAllMyPaid(): Promise<PaymentDto[]> {
    const firstPage = await paymentsApi.getMy({
      page: 1,
      limit: MAX_PAGE_LIMIT,
      status: "PAID",
    });

    const items: PaymentDto[] = [...firstPage.items];

    for (let page = 2; page <= firstPage.totalPages; page += 1) {
      const nextPage = await paymentsApi.getMy({
        page,
        limit: MAX_PAGE_LIMIT,
        status: "PAID",
      });

      items.push(...nextPage.items);
    }

    return items;
  },
};
