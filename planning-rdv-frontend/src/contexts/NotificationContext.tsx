import React, { createContext, useContext, useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actions?: {
    label: string;
    onClick: () => void;
    type?: 'primary' | 'secondary';
  }[];
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const notificationHook = useNotifications();

  // Demander la permission pour les notifications navigateur au chargement
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Simuler quelques notifications pour la démo
  useEffect(() => {
    const timer = setTimeout(() => {
      // Notification de bienvenue
      notificationHook.addNotification({
        type: 'info',
        title: 'Bienvenue !',
        message: 'Système de notifications activé avec succès.'
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [notificationHook]);

  return (
    <NotificationContext.Provider value={notificationHook}>
      {children}
    </NotificationContext.Provider>
  );
};
