import type { PaymentStatus, RequestStatus } from "@/lib/requests";

export type OperatorCollectionStats = {
  totalAssignedRequests: number;
  completedRequests: number;
  paidRequests: number;
  totalCollectedWeightKg: number;
  totalRecycledWeightKg: number;
};

export type OperatorAssignedRequestSummary = {
  id: string;
  requestNumber: string;
  customerName: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  preferredDate: string | null;
  scheduledDate: string | null;
  estimatedFee: number;
  finalFee: number | null;
  collectedAt: string | null;
  createdAt: string | null;
};

export type OperatorProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: "operator";
  emailVerified: boolean;
  isBlocked: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  assignedRequestCount?: number;
  stats?: OperatorCollectionStats;
};

export type UpdateOperatorInput = {
  name?: string;
  phone?: string;
  image?: string | null;
};

export type OperatorStatusFilter = "all" | "active" | "inactive";

export function isActiveOperator(
  operator: OperatorProfile
): boolean {
  return operator.role === "operator" && !operator.isBlocked;
}

export function formatOperatorOption(
  operator: OperatorProfile
): string {
  const name = operator.name?.trim() || "Unnamed operator";
  const contact =
    operator.phone?.trim() || operator.email?.trim() || "";

  return contact ? `${name} — ${contact}` : name;
}
