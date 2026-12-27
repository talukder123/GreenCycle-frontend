import { apiRequest } from "@/lib/api/client";
import type { AdminDashboardData } from "@/lib/admin-dashboard";
import type { OperatorDashboardData } from "@/lib/operator-dashboard";

export const dashboardApi = {
  getAdmin(): Promise<AdminDashboardData> {
    return apiRequest<AdminDashboardData>("/dashboard/admin");
  },

  getOperator(): Promise<OperatorDashboardData> {
    return apiRequest<OperatorDashboardData>("/dashboard/operator");
  },
};
