export const TRANSACTION_STATUSES = ["PENDING", "PAID", "FAILED"] as const;

export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export type PaymentDto = {
  paymentId: string;
  requestId: string;
  requestNumber: string;
  provider: "stripe";
  amountMinor: number;
  currency: "BDT";
  status: TransactionStatus;
  failureReason: string | null;
  sessionId: string | null;
  paymentIntentId: string | null;
  checkoutUrl: string | null;
  expiresAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentListResult = {
  items: PaymentDto[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};
