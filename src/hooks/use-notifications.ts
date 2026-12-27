"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { notificationsApi } from "@/lib/api/notifications";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import type { AppNotification } from "@/lib/notifications";

const NOTIFICATIONS_FETCH_LIMIT = 100;

function getNotificationsErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view notifications.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view notifications.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<
    AppNotification[] | null
  >(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const pendingReadIdsRef = useRef<Set<string>>(new Set());
  const markAllLockRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const [list, countResult] = await Promise.all([
          notificationsApi.getMy({
            page: 1,
            limit: NOTIFICATIONS_FETCH_LIMIT,
          }),
          notificationsApi.getUnreadCount(),
        ]);

        if (cancelled) {
          return;
        }

        setNotifications(list.items);
        setUnreadCount(
          typeof countResult.unreadCount === "number" &&
            Number.isFinite(countResult.unreadCount)
            ? Math.max(0, countResult.unreadCount)
            : 0
        );
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setNotifications(null);
        setUnreadCount(0);
        setError(
          getNotificationsErrorMessage(
            loadError,
            "We could not load notifications right now. Please try again."
          )
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const markRead = useCallback(
    async (
      notificationId: string,
      wasUnread: boolean
    ): Promise<void> => {
      if (!wasUnread) {
        return;
      }

      if (pendingReadIdsRef.current.has(notificationId)) {
        return;
      }

      pendingReadIdsRef.current.add(notificationId);

      try {
        const updated =
          await notificationsApi.markRead(notificationId);

        setNotifications((current) =>
          current
            ? current.map((notification) =>
                notification.notificationId === notificationId
                  ? {
                      ...notification,
                      ...updated,
                      isRead: true,
                    }
                  : notification
              )
            : current
        );
        setUnreadCount((current) => Math.max(0, current - 1));
      } catch (readError) {
        toast.error("Could not mark notification as read", {
          description: getApiErrorMessage(
            readError,
            "Please try again."
          ),
        });
      } finally {
        pendingReadIdsRef.current.delete(notificationId);
      }
    },
    []
  );

  const markAllRead = useCallback(async (): Promise<void> => {
    if (markAllLockRef.current) {
      return;
    }

    markAllLockRef.current = true;
    setIsMarkingAll(true);

    try {
      const result = await notificationsApi.markAllRead();
      const updatedCount =
        typeof result.updatedCount === "number" &&
        Number.isFinite(result.updatedCount)
          ? Math.max(0, Math.trunc(result.updatedCount))
          : 0;

      setNotifications((current) =>
        current
          ? current.map((notification) => ({
              ...notification,
              isRead: true,
            }))
          : current
      );
      setUnreadCount(0);
      toast.success("All notifications marked as read", {
        description:
          updatedCount > 0
            ? `${updatedCount} ${
                updatedCount === 1
                  ? "notification"
                  : "notifications"
              } marked as read.`
            : "No unread notifications.",
      });
    } catch (readAllError) {
      toast.error("Could not mark all as read", {
        description: getApiErrorMessage(
          readAllError,
          "Please try again."
        ),
      });
    } finally {
      markAllLockRef.current = false;
      setIsMarkingAll(false);
    }
  }, []);

  return {
    notifications: notifications ?? [],
    unreadCount,
    isLoading,
    error,
    retry,
    markRead,
    markAllRead,
    isMarkingAll,
  };
}
