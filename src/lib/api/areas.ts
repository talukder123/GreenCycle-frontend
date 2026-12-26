import { apiRequest } from "@/lib/api/client";
import type { Area } from "@/lib/areas";

export const areasApi = {
  getActive(): Promise<Area[]> {
    return apiRequest<Area[]>("/areas/active", { skipAuth: true });
  },
};
