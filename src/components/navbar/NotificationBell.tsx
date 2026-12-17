"use client";
import React, { useState } from "react";
import type { ComponentType } from "react";
import {
  RiAlertLine,
  RiBarChartLine,
  RiBookmarkLine,
  RiCalendarLine,
  RiChat3Line,
  RiCheckboxCircleLine,
  RiHeartLine,
  RiMailLine,
  RiMegaphoneLine,
  RiNotification3Line,
  RiSettings3Line,
  RiStarLine,
  RiThumbUpLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useNotifications } from "@/hooks/useNotifications";
import type { NotificationRecord } from "@/db/services/notificationService";
import { cx } from "@/utils/cx";

interface NotificationBellProps {
  isMobile?: boolean;
}

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

function iconFor(type: string): IconType {
  if (type === "discussion_like") return RiThumbUpLine;
  if (type.startsWith("discussion")) return RiChat3Line;
  if (type === "chart_like") return RiHeartLine;
  if (type.startsWith("chart")) return RiStarLine;
  if (type === "event_bookmark") return RiBookmarkLine;
  if (type.startsWith("event")) return RiCalendarLine;
  if (type.startsWith("premium")) return RiStarLine;
  if (type === "admin_warning") return RiAlertLine;
  if (type.startsWith("admin") || type === "system_announcement") return RiMegaphoneLine;
  if (type.startsWith("system")) return RiSettings3Line;
  if (type.startsWith("analytics") || type.startsWith("cron") || type.startsWith("data") || type.startsWith("traffic")) return RiBarChartLine;
  if (type === "newsletter") return RiMailLine;
  if (type === "welcome") return RiCheckboxCircleLine;
  return RiNotification3Line;
}

function priorityClass(priority: string): string {
  if (priority === "urgent" || priority === "high") return "text-text-error-primary";
  return "text-text-tertiary";
}

function formatTimeAgo(value: Date): string {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return diffMinutes + "m ago";
  if (diffHours < 24) return diffHours + "h ago";
  if (diffDays < 7) return diffDays + "d ago";
  return date.toLocaleDateString();
}

const NotificationBell: React.FC<NotificationBellProps> = ({ isMobile = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("unread");
  const {
    notifications,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    unreadCount,
    hasUnread
  } = useNotifications();

  const load = (tab: "all" | "unread") => {
    fetchNotifications({
      isArchived: false,
      limit: 20,
      ...(tab === "unread" ? { isRead: false } : {})
    });
  };

  const handleToggle = () => {
    if (!isOpen) load(activeTab);
    setIsOpen(!isOpen);
  };

  const handleTabChange = (tab: "all" | "unread") => {
    setActiveTab(tab);
    load(tab);
  };

  const handleNotificationClick = async (notification: NotificationRecord) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    if (notification.entityUrl) {
      window.location.href = notification.entityUrl;
    }
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    load(activeTab);
  };

  const bellLabel = "Notifications" + (hasUnread ? " (" + unreadCount + " unread)" : "");

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={bellLabel}
        className={cx(
          "relative inline-flex size-9 items-center justify-center rounded-lg text-text-primary outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
          isMobile && "size-8"
        )}
      >
        <RiNotification3Line aria-hidden="true" className="size-5" />
        {hasUnread && (
          <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground-icon-error px-1 text-caption-2-semibold text-text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" aria-hidden="true" onClick={() => setIsOpen(false)} />
          <div
            role="dialog"
            aria-label="Notifications"
            className={cx(
              "absolute end-0 z-50 mt-2 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-dropdown",
              isMobile ? "w-80 max-w-[90vw]" : "w-96"
            )}
          >
            <div className="border-b border-separator-border px-4 py-3">
              <div className="flex items-center justify-between">
                <h3 className="text-body-semibold text-text-primary">Notifications</h3>
                {hasUnread && (
                  <Button variant="ghost" size="xs" onClick={handleMarkAllRead}>
                    Mark all read
                  </Button>
                )}
              </div>
              <div className="mt-2 flex gap-1">
                <Button size="xs" variant={activeTab === "unread" ? "ghost" : "secondary"} onClick={() => handleTabChange("unread")}>
                  {"Unread (" + unreadCount + ")"}
                </Button>
                <Button size="xs" variant={activeTab === "all" ? "ghost" : "secondary"} onClick={() => handleTabChange("all")}>
                  All
                </Button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {isLoading ? (
                <div className="p-6 text-center text-body-2-regular text-text-tertiary">Loading...</div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 p-6 text-center">
                  <RiNotification3Line aria-hidden="true" className="size-6 text-foreground-icon-tertiary" />
                  <p className="text-body-2-regular text-text-tertiary">
                    {activeTab === "unread" ? "No unread notifications" : "No notifications yet"}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-separator-border">
                  {notifications.map((notification) => {
                    const Icon = iconFor(notification.type);
                    return (
                      <li key={notification.id}>
                        <button
                          type="button"
                          onClick={() => handleNotificationClick(notification)}
                          className={cx(
                            "flex w-full gap-3 p-3 text-start transition-colors hover:bg-background-secondary-hover",
                            !notification.isRead && "bg-accent-50"
                          )}
                        >
                          <span className="mt-0.5 shrink-0">
                            {notification.icon ? (
                              <span className="text-lg">{notification.icon}</span>
                            ) : (
                              <Icon aria-hidden="true" className="size-5 text-foreground-icon-secondary" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cx(
                                "block text-text-primary",
                                notification.isRead ? "text-body-2-regular" : "text-body-2-semibold"
                              )}
                            >
                              {notification.title}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-caption-1-regular text-text-secondary">
                              {notification.message}
                            </span>
                            <span className="mt-1 flex items-center justify-between">
                              <span className="text-caption-1-regular text-text-tertiary">
                                {formatTimeAgo(notification.createdAt)}
                              </span>
                              <span className={cx("text-caption-1-regular", priorityClass(notification.priority))}>
                                {notification.priority !== "medium" && notification.priority}
                              </span>
                            </span>
                          </span>
                          {!notification.isRead && (
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent-600" aria-label="Unread" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="border-t border-separator-border px-4 py-2 text-center">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setIsOpen(false);
                    window.location.href = "/notifications";
                  }}
                >
                  View all notifications
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
