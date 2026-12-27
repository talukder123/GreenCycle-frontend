import { apiRequest } from "@/lib/api/client";
import type { AdminDashboardData } from "@/lib/admin-dashboard";

export const dashboardApi = {
  getAdmin(): Promise<AdminDashboardData> {
    return apiRequest<AdminDashboardData>("/dashboard/admin");
  },
};
