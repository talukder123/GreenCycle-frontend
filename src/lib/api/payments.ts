import { apiRequest } from "@/lib/api/client";
import type {
  PaymentDto,
  PaymentListResult,
  PaymentStatusDto,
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

async function getAllPaymentPages(
  status?: TransactionStatus
): Promise<PaymentDto[]> {
  const buildParams = (page: number): PaymentListParams => ({
    page,
    limit: MAX_PAGE_LIMIT,
    ...(status ? { status } : {}),
  });

  const firstPage = await paymentsApi.getMy(buildParams(1));
  const items: PaymentDto[] = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const nextPage = await paymentsApi.getMy(buildParams(page));
    items.push(...nextPage.items);
  }

  return items;
}

export const paymentsApi = {
  initiate(requestId: string): Promise<PaymentDto> {
    return apiRequest<PaymentDto>("/payments/initiate", {
      method: "POST",
      body: JSON.stringify({ requestId }),
    });
  },

  getStatus(paymentId: string): Promise<PaymentStatusDto> {
    return apiRequest<PaymentStatusDto>(
      `/payments/${encodeURIComponent(paymentId)}/status`
    );
  },

  getMy(params: PaymentListParams = {}): Promise<PaymentListResult> {
    return apiRequest<PaymentListResult>(
      `/payments/my${buildPaymentListQuery(params)}`
    );
  },

  getAllMy(): Promise<PaymentDto[]> {
    return getAllPaymentPages();
  },

  getAllMyPaid(): Promise<PaymentDto[]> {
    return getAllPaymentPages("PAID");
  },
};
