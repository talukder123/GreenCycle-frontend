import { apiRequest } from "@/lib/api/client";
import type {
  AppNotification,
  NotificationListResult,
  UnreadNotificationCount,
} from "@/lib/notifications";

export type NotificationListParams = {
  page?: number;
  limit?: number;
};

function buildNotificationListQuery(
  params: NotificationListParams
): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return query.length > 0 ? `?${query}` : "";
}

export const notificationsApi = {
  getMy(
    params: NotificationListParams = {}
  ): Promise<NotificationListResult> {
    return apiRequest<NotificationListResult>(
      `/notifications${buildNotificationListQuery(params)}`
    );
  },

  getUnreadCount(): Promise<UnreadNotificationCount> {
    return apiRequest<UnreadNotificationCount>(
      "/notifications/unread-count"
    );
  },

  markRead(notificationId: string): Promise<AppNotification> {
    return apiRequest<AppNotification>(
      `/notifications/${encodeURIComponent(
        notificationId
      )}/read`,
      { method: "PATCH" }
    );
  },

  markAllRead(): Promise<{ updatedCount: number }> {
    return apiRequest<{ updatedCount: number }>(
      "/notifications/read-all",
      { method: "PATCH" }
    );
  },
};
