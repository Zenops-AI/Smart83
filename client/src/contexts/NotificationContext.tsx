import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { trpc } from "../lib/trpc";
import type { Notification } from "../../../drizzle/schema";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  filters: {
    type?: string;
    isRead?: boolean;
  };
  setFilters: (filters: NotificationContextType["filters"]) => void;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
  clearAll: () => Promise<void>;
  refetch: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return context;
};

/**
 * Notification Provider - Manages persistent notifications
 */
export const NotificationProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<{
    type?: string;
    isRead?: boolean;
  }>({});

  // tRPC queries
  const listQuery = trpc.notifications.list.useQuery(undefined, {
    enabled: false,
  });
  const markAsReadMutation = trpc.notifications.markAsRead.useMutation();
  const markAllAsReadMutation = trpc.notifications.markAllAsRead.useMutation();
  const deleteNotificationMutation = trpc.notifications.delete.useMutation();
  const clearAllMutation = trpc.notifications.clearAll.useMutation();

  // Fetch notifications on mount
  useEffect(() => {
    refetch();
  }, []);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await listQuery.refetch();
      if (data.data) {
        setNotifications(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  }, [listQuery]);

  const markAsRead = useCallback(
    async (notificationId: number) => {
      try {
        await markAsReadMutation.mutateAsync({ notificationId });
        // Optimistic update
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          )
        );
      } catch (error) {
        console.error("Failed to mark as read:", error);
        await refetch();
      }
    },
    [markAsReadMutation, refetch]
  );

  const markAllAsRead = useCallback(async () => {
    try {
      await markAllAsReadMutation.mutateAsync();
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true }))
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      await refetch();
    }
  }, [markAllAsReadMutation, refetch]);

  const deleteNotification = useCallback(
    async (notificationId: number) => {
      try {
        await deleteNotificationMutation.mutateAsync({ notificationId });
        // Optimistic update
        setNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      } catch (error) {
        console.error("Failed to delete notification:", error);
        await refetch();
      }
    },
    [deleteNotificationMutation, refetch]
  );

  const clearAll = useCallback(async () => {
    try {
      await clearAllMutation.mutateAsync();
      // Optimistic update
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear all notifications:", error);
      await refetch();
    }
  }, [clearAllMutation, refetch]);

  // Filter notifications
  const filteredNotifications = notifications.filter((n) => {
    if (filters.type && n.type !== filters.type) return false;
    if (filters.isRead !== undefined && n.read !== filters.isRead) return false;
    return true;
  });

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications: filteredNotifications,
        unreadCount,
        isLoading,
        filters,
        setFilters,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
        refetch,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
