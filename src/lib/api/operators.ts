import { apiRequest } from "@/lib/api/client";
import type { OperatorProfile } from "@/lib/operators";

export const operatorsApi = {
  getAll(): Promise<OperatorProfile[]> {
    return apiRequest<OperatorProfile[]>("/operators");
  },
};
