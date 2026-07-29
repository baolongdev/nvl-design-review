import {
   notifications as seedNotifications,
   type NotificationItem,
   type NotificationType,
} from '@/mock-data/notifications';
import { create } from 'zustand';

interface NotificationsState {
   notifications: NotificationItem[];
   selectedNotification: NotificationItem | undefined;

   setSelectedNotification: (notification: NotificationItem | undefined) => void;
   markAsRead: (id: string) => void;
   markAllAsRead: () => void;
   markAsUnread: (id: string) => void;

   getUnreadNotifications: () => NotificationItem[];
   getReadNotifications: () => NotificationItem[];
   getNotificationsByType: (type: NotificationType) => NotificationItem[];

   getNotificationById: (id: string) => NotificationItem | undefined;
   getUnreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
   notifications: seedNotifications,
   selectedNotification: undefined,

   setSelectedNotification: (notification) => set({ selectedNotification: notification }),

   markAsRead: (id) => {
      set((state) => ({
         notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
         selectedNotification:
            state.selectedNotification?.id === id
               ? { ...state.selectedNotification, read: true }
               : state.selectedNotification,
      }));
   },

   markAllAsRead: () => {
      set((state) => ({
         notifications: state.notifications.map((n) => ({ ...n, read: true })),
         selectedNotification: state.selectedNotification
            ? { ...state.selectedNotification, read: true }
            : undefined,
      }));
   },

   markAsUnread: (id) => {
      set((state) => ({
         notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: false } : n)),
         selectedNotification:
            state.selectedNotification?.id === id
               ? { ...state.selectedNotification, read: false }
               : state.selectedNotification,
      }));
   },

   getUnreadNotifications: () => get().notifications.filter((n) => !n.read),
   getReadNotifications: () => get().notifications.filter((n) => n.read),
   getNotificationsByType: (type) => get().notifications.filter((n) => n.type === type),

   getNotificationById: (id) => get().notifications.find((n) => n.id === id),
   getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
}));
