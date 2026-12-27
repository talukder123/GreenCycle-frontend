"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotifications } from "@/hooks/use-notifications";
import {
  getNotificationHref,
  type AppNotification,
} from "@/lib/notifications";
import { formatDateTime } from "@/lib/requests";
import type { UserRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

const triggerClasses =
  "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-deep-green/15 bg-surface text-midnight transition-colors duration-200 hover:bg-mint/40 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

const smallButtonClasses =
  "inline-flex h-8 items-center gap-1.5 rounded-md border border-forest/25 bg-white px-2.5 font-heading text-[11px] font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

function NotificationsSkeleton() {
  return (
    <ul aria-hidden="true" className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, index) => (
        <li key={index} className="p-3">
          <div className="flex items-start gap-2">
            <Skeleton className="mt-1.5 size-1.5 rounded-sm" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function NotificationRow({
  notification,
  onOpen,
  onMarkRead,
}: {
  notification: AppNotification;
  onOpen: (notification: AppNotification) => void;
  onMarkRead: (notification: AppNotification) => void;
}) {
  const isUnread = !notification.isRead;

  return (
    <li
      className={cn(
        "flex items-start gap-2 px-3 py-3 transition-colors duration-200 motion-reduce:transition-none",
        isUnread ? "bg-mint/20" : "bg-white"
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className="flex min-w-0 flex-1 items-start gap-2 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
      >
        <span
          aria-hidden="true"
          className={cn(
            "mt-1.5 size-1.5 shrink-0 rounded-sm",
            isUnread ? "bg-forest" : "bg-transparent"
          )}
        />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
            <span
              className={cn(
                "break-words font-heading text-sm",
                isUnread
                  ? "font-semibold text-midnight"
                  : "font-medium text-ink/75"
              )}
            >
              {notification.title || "Notification"}
            </span>
            <span className="shrink-0 font-sans text-[10px] text-ink/45">
              {formatDateTime(notification.createdAt)}
            </span>
          </span>

          <span className="mt-1 block whitespace-pre-line break-words font-sans text-xs leading-5 text-ink/65">
            {notification.message}
          </span>

          <span
            className={cn(
              "mt-1.5 inline-flex rounded-sm border px-1.5 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-[0.1em]",
              isUnread
                ? "border-forest/20 bg-white text-deep-green"
                : "border-border bg-slate-50 text-ink/45"
            )}
          >
            {isUnread ? "Unread" : "Read"}
          </span>
        </span>
      </button>

      {isUnread ? (
        <button
          type="button"
          onClick={() => onMarkRead(notification)}
          aria-label={`Mark "${notification.title}" as read`}
          title="Mark as read"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-forest/20 bg-white text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 motion-reduce:transition-none"
        >
          <Check className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </li>
  );
}

export function NotificationBell({ role }: { role: UserRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    retry,
    markRead,
    markAllRead,
    isMarkingAll,
  } = useNotifications();

  const badgeText =
    unreadCount > 99 ? "99+" : String(Math.max(0, unreadCount));

  async function handleOpenNotification(
    notification: AppNotification
  ) {
    if (!notification.isRead) {
      await markRead(notification.notificationId, true);
    }

    setOpen(false);
    router.push(getNotificationHref(notification, role));
  }

  function handleMarkRead(notification: AppNotification) {
    if (notification.isRead) {
      return;
    }

    void markRead(notification.notificationId, true);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={triggerClasses}
        aria-label={
          isLoading
            ? "Notifications"
            : unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
        }
      >
        <Bell className="size-4" aria-hidden="true" />
        {!isLoading && unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-forest px-1 font-heading text-[10px] font-semibold leading-none text-white tabular-nums">
            {badgeText}
          </span>
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-2rem)] max-w-[24rem] rounded-lg! border border-deep-green/15 bg-white p-0 shadow-lg"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <p className="font-heading text-sm font-bold text-midnight">
              Notifications
            </p>
            {!isLoading && unreadCount > 0 ? (
              <span className="inline-flex h-5 items-center rounded-sm border border-forest/20 bg-mint/25 px-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.1em] text-deep-green tabular-nums">
                {unreadCount} unread
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => void markAllRead()}
            disabled={
              isLoading || unreadCount === 0 || isMarkingAll
            }
            className={smallButtonClasses}
          >
            {isMarkingAll ? (
              <LoaderCircle
                className="size-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <CheckCheck
                className="size-3.5"
                aria-hidden="true"
              />
            )}
            {isMarkingAll ? "Marking..." : "Mark all as read"}
          </button>
        </div>

        <div className="max-h-[min(70vh,28rem)] overflow-y-auto">
          {isLoading ? (
            <>
              <span role="status" className="sr-only">
                Loading notifications...
              </span>
              <NotificationsSkeleton />
            </>
          ) : error ? (
            <div className="p-4">
              <div className="flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3">
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-heading text-xs font-semibold text-midnight">
                    Could not load notifications
                  </p>
                  <p className="mt-0.5 break-words font-sans text-xs leading-5 text-ink/60">
                    {error}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={retry}
                className={`mt-3 ${smallButtonClasses}`}
              >
                <RefreshCw
                  className="size-3.5"
                  aria-hidden="true"
                />
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-md bg-mint/30 text-forest"
              >
                <BellOff className="size-5" />
              </span>
              <p className="mt-3 font-heading text-sm font-semibold text-midnight">
                No notifications
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {notifications.map((notification) => (
                <NotificationRow
                  key={notification.notificationId}
                  notification={notification}
                  onOpen={(item) =>
                    void handleOpenNotification(item)
                  }
                  onMarkRead={handleMarkRead}
                />
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
