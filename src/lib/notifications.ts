import type { UserRole } from "@/lib/roles";

export const NOTIFICATION_TYPES = [
  "REQUEST_CREATED",
  "REQUEST_APPROVED",
  "REQUEST_REJECTED",
  "REQUEST_ASSIGNED",
  "REQUEST_REASSIGNED",
  "PICKUP_SCHEDULED",
  "WASTE_COLLECTED",
  "PAYMENT_COMPLETED",
  "RECYCLING_COMPLETED",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type AppNotification = {
  notificationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedRequestId: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationListResult = {
  items: AppNotification[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type UnreadNotificationCount = {
  unreadCount: number;
};

export function getNotificationHref(
  notification: AppNotification,
  role: UserRole
): string {
  const requestId = notification.relatedRequestId?.trim() ?? "";
  const encodedRequestId =
    requestId.length > 0
      ? encodeURIComponent(requestId)
      : null;

  if (role === "admin") {
    if (encodedRequestId) {
      return `/admin/requests/${encodedRequestId}`;
    }

    return notification.type === "REQUEST_CREATED"
      ? "/admin/requests"
      : "/admin/dashboard";
  }

  if (role === "operator") {
    if (notification.type === "RECYCLING_COMPLETED") {
      return "/operator/recycling";
    }

    if (encodedRequestId) {
      return `/operator/requests/${encodedRequestId}`;
    }

    return "/operator/dashboard";
  }

  if (encodedRequestId) {
    return `/dashboard/requests/${encodedRequestId}`;
  }

  return notification.type === "PAYMENT_COMPLETED"
    ? "/dashboard/payments"
    : "/dashboard";
}
