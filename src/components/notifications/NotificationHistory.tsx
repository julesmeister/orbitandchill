/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { RiArrowGoBackLine, RiDeleteBinLine } from "@remixicon/react";
import { useUserStore } from "@/store/userStore";
import type { NotificationRecord } from "@/db/services/notificationService";
import { formatDateTime } from "@/utils/dateFormatting";
import AdminDropdown from "@/components/reusable/AdminDropdown";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { cx } from "@/utils/cx";

interface ArchiveStats {
  total: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  oldestDate: string;
  newestDate: string;
}

interface NotificationHistoryProps {
  className?: string;
}

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "social", label: "Social" },
  { value: "system", label: "System" },
  { value: "reminder", label: "Reminders" },
  { value: "admin", label: "Admin" },
  { value: "premium", label: "Premium" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

/**
 * Notification history and archive management component
 */
export const NotificationHistory: React.FC<NotificationHistoryProps> = ({ className = "" }) => {
  const { user } = useUserStore();
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [stats, setStats] = useState<ArchiveStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set());
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const pageSize = 20;

  // Fetch archived notifications
  const fetchArchivedNotifications = useCallback(
    async (page = 1, append = false) => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          userId: user.id,
          limit: pageSize.toString(),
          offset: ((page - 1) * pageSize).toString(),
        });

        if (selectedCategory !== "all") params.append("category", selectedCategory);
        if (selectedPriority !== "all") params.append("priority", selectedPriority);
        if (searchTerm) params.append("search", searchTerm);

        const response = await fetch("/api/notifications/archive?" + params.toString());

        if (!response.ok) {
          throw new Error("Failed to fetch archived notifications");
        }

        const data = await response.json();

        if (append) {
          setNotifications((prev) => [...prev, ...data.notifications]);
        } else {
          setNotifications(data.notifications);
        }

        setStats(data.stats);
        setHasMore(data.pagination.hasMore);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching archived notifications:", error);
        setNotifications([]);
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, selectedCategory, selectedPriority, searchTerm]
  );

  // Load more notifications
  const loadMore = () => {
    if (!isLoading && hasMore) {
      fetchArchivedNotifications(currentPage + 1, true);
    }
  };

  // Clear archive
  const clearArchive = async (olderThanDays = 90) => {
    if (!user?.id) return;

    try {
      const response = await fetch("/api/notifications/archive", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, olderThanDays }),
      });

      if (!response.ok) {
        throw new Error("Failed to clear archive");
      }

      const data = await response.json();

      // Refresh the list
      fetchArchivedNotifications(1);
      setShowConfirmClear(false);

      alert("Deleted " + data.deletedCount + " archived notifications older than " + olderThanDays + " days");
    } catch (error) {
      console.error("Error clearing archive:", error);
      alert("Failed to clear archive");
    }
  };

  // Restore selected notifications
  const restoreNotifications = async () => {
    if (!user?.id || selectedNotifications.size === 0) return;

    try {
      const notificationIds = Array.from(selectedNotifications);

      // Unarchive notifications by updating them
      const promises = notificationIds.map((id) =>
        fetch("/api/notifications/" + id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, action: "unarchive" }),
        })
      );

      await Promise.all(promises);

      // Remove restored notifications from the list
      setNotifications((prev) => prev.filter((n) => !selectedNotifications.has(n.id)));
      setSelectedNotifications(new Set());

      // Refresh stats
      fetchArchivedNotifications(1);
    } catch (error) {
      console.error("Error restoring notifications:", error);
      alert("Failed to restore notifications");
    }
  };

  // Toggle notification selection
  const toggleNotificationSelection = (notificationId: string) => {
    setSelectedNotifications((prev) => {
      const next = new Set(prev);
      if (next.has(notificationId)) {
        next.delete(notificationId);
      } else {
        next.add(notificationId);
      }
      return next;
    });
  };

  // Select all visible notifications
  const selectAll = () => {
    setSelectedNotifications(new Set(notifications.map((n) => n.id)));
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedNotifications(new Set());
  };

  // Get notification icon
  const getNotificationIcon = (notification: NotificationRecord) => {
    return notification.icon || "📧";
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-text-error-primary bg-background-tertiary-error";
      case "high":
        return "text-text-primary bg-[var(--color-brand-yellow)]";
      case "medium":
        return "text-accent-600 bg-accent-50";
      case "low":
        return "text-text-secondary bg-background-secondary-default";
      default:
        return "text-text-secondary bg-background-secondary-default";
    }
  };

  // Initial load
  useEffect(() => {
    fetchArchivedNotifications(1);
  }, [fetchArchivedNotifications]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedNotifications(new Set());
  }, [selectedCategory, selectedPriority, searchTerm]);

  const card = cx("rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs", className);

  if (!user?.id) {
    return (
      <div className={cx(card, "p-6")}>
        <p className="text-body-regular text-text-secondary">Please log in to view notification history.</p>
      </div>
    );
  }

  return (
    <div className={card}>
      {/* Header */}
      <div className="border-b border-separator-border p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-title-3-semibold text-text-primary">Notification History</h3>

          <div className="flex items-center gap-2">
            {selectedNotifications.size > 0 && (
              <Button size="small" variant="primary" leadingIcon={RiArrowGoBackLine} onClick={restoreNotifications}>
                Restore ({selectedNotifications.size})
              </Button>
            )}
            <Button size="small" variant="danger" leadingIcon={RiDeleteBinLine} onClick={() => setShowConfirmClear(true)}>
              Clear Archive
            </Button>
          </div>
        </div>

        {/* Archive Stats */}
        {stats && (
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-xl bg-background-secondary-default p-3 text-center">
              <div className="text-title-1-semibold text-text-primary">{stats.total}</div>
              <div className="text-body-2-regular text-text-secondary">Total Archived</div>
            </div>
            <div className="rounded-xl bg-accent-50 p-3 text-center">
              <div className="text-title-1-semibold text-accent-600">{stats.byPriority.high || 0}</div>
              <div className="text-body-2-regular text-text-secondary">High Priority</div>
            </div>
            <div className="rounded-xl bg-[var(--color-brand-green)] p-3 text-center">
              <div className="text-title-1-semibold text-state-success-text">{stats.byCategory.social || 0}</div>
              <div className="text-body-2-regular text-text-secondary">Social</div>
            </div>
            <div className="rounded-xl bg-[var(--color-brand-lavender)] p-3 text-center">
              <div className="text-title-1-semibold text-text-primary">{stats.byCategory.system || 0}</div>
              <div className="text-body-2-regular text-text-secondary">System</div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Input
            aria-label="Search notifications"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(v: string) => setSearchTerm(v)}
          />
          <AdminDropdown options={CATEGORY_OPTIONS} value={selectedCategory} onChange={setSelectedCategory} placeholder="Category" className="w-full" />
          <AdminDropdown options={PRIORITY_OPTIONS} value={selectedPriority} onChange={setSelectedPriority} placeholder="Priority" className="w-full" />
        </div>
      </div>

      {/* Notification List */}
      <div className="p-6">
        {notifications.length > 0 && (
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button size="xs" variant="ghost" onClick={selectAll}>
                Select All
              </Button>
              {selectedNotifications.size > 0 && (
                <Button size="xs" variant="ghost" onClick={clearSelection}>
                  Clear Selection
                </Button>
              )}
            </div>

            <div className="text-body-2-regular text-text-secondary">
              {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
            </div>
          </div>
        )}

        {isLoading && notifications.length === 0 ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-body-regular text-text-secondary">No archived notifications found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cx(
                  "rounded-xl border p-4 transition-colors hover:bg-background-secondary-hover",
                  selectedNotifications.has(notification.id)
                    ? "border-accent-500 bg-accent-50"
                    : "border-separator-border"
                )}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    aria-label={"Select " + notification.title}
                    isSelected={selectedNotifications.has(notification.id)}
                    onChange={() => toggleNotificationSelection(notification.id)}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-body-medium text-text-primary">
                        {getNotificationIcon(notification)} {notification.title}
                      </h4>

                      <div className="flex items-center gap-2">
                        <span className={cx("rounded-full px-2 py-0.5 text-caption-1-medium", getPriorityColor(notification.priority))}>
                          {notification.priority}
                        </span>
                        <span className="text-body-2-regular text-text-tertiary">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </div>
                    </div>

                    <p className="mb-2 text-body-regular text-text-secondary">{notification.message}</p>

                    <div className="flex items-center justify-between text-body-2-regular text-text-tertiary">
                      <span>Category: {notification.category}</span>
                      {notification.archivedAt && (
                        <span>Archived: {formatDateTime(notification.archivedAt)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && (
          <div className="mt-6 text-center">
            <Button variant="secondary" disabled={isLoading} onClick={loadMore}>
              {isLoading ? "Loading..." : "Load More"}
            </Button>
          </div>
        )}
      </div>

      {/* Clear Archive Confirmation */}
      <Modal isOpen={showConfirmClear} onOpenChange={setShowConfirmClear}>
        <ModalHeader
          title="Clear Archive"
          icon={RiDeleteBinLine}
          tone="danger"
          description="This will permanently delete archived notifications. You can choose how far back to delete."
        />
        <ModalBody>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" className="w-full" onClick={() => clearArchive(30)}>
              Delete older than 30 days
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => clearArchive(90)}>
              Delete older than 90 days
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => clearArchive(365)}>
              Delete older than 1 year
            </Button>
            <Button variant="danger" className="w-full" onClick={() => clearArchive(0)}>
              Delete all archived notifications
            </Button>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setShowConfirmClear(false)}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default NotificationHistory;
