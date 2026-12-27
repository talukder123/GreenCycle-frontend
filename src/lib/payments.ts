import { formatCurrency } from "@/lib/requests";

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

export type PaymentStatusDto = {
  paymentId: string;
  requestId: string;
  requestNumber: string;
  transactionStatus: TransactionStatus;
  amountMinor: number;
  currency: "BDT";
  requestStatus: string | null;
  paymentStatus: string | null;
  paidAt: string | null;
  verifiedAt: string | null;
  failureReason: string | null;
};

const PAYMENT_ID_PATTERN = /^[0-9a-f]{24}$/i;

export function isValidPaymentId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    PAYMENT_ID_PATTERN.test(value.trim())
  );
}

export type PaymentSummaryStats = {
  totalTransactions: number;
  totalAmountPaid: number;
  successfulPayments: number;
  pendingPayments: number;
};

export function isTransactionStatus(
  value: unknown
): value is TransactionStatus {
  return (
    typeof value === "string" &&
    (TRANSACTION_STATUSES as readonly string[]).includes(value)
  );
}

export function formatPaymentAmount(
  amountMinor: number | null | undefined
): string {
  if (
    typeof amountMinor !== "number" ||
    !Number.isFinite(amountMinor)
  ) {
    return "—";
  }

  return formatCurrency(amountMinor / 100);
}

export function formatPaymentProvider(
  provider: string | null | undefined
): string {
  if (provider === "stripe") {
    return "Stripe Checkout";
  }

  if (typeof provider === "string" && provider.trim().length > 0) {
    return provider;
  }

  return "—";
}

export function summarizePayments(
  payments: PaymentDto[]
): PaymentSummaryStats {
  let totalAmountPaidMinor = 0;
  let successfulPayments = 0;
  let pendingPayments = 0;

  for (const payment of payments) {
    if (payment.status === "PAID") {
      successfulPayments += 1;

      if (
        typeof payment.amountMinor === "number" &&
        Number.isFinite(payment.amountMinor) &&
        payment.amountMinor >= 0
      ) {
        totalAmountPaidMinor += payment.amountMinor;
      }
    } else if (payment.status === "PENDING") {
      pendingPayments += 1;
    }
  }

  return {
    totalTransactions: payments.length,
    totalAmountPaid: Math.round(totalAmountPaidMinor) / 100,
    successfulPayments,
    pendingPayments,
  };
}
