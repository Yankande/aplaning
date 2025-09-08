import { useState, useCallback, useEffect } from 'react';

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

interface UseNotificationsReturn {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
}

export const useNotifications = (): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Charger les notifications depuis le localStorage au démarrage
  useEffect(() => {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((notif: any) => ({
          ...notif,
          timestamp: new Date(notif.timestamp)
        }));
        setNotifications(parsed);
      } catch (error) {
        console.error('Erreur lors du chargement des notifications:', error);
      }
    }
  }, []);

  // Sauvegarder les notifications dans le localStorage
  useEffect(() => {
    // Limite à 50 notifications max
    const limited = notifications.slice(0, 50);
    localStorage.setItem('notifications', JSON.stringify(limited));
  }, [notifications]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Notification navigateur si autorisée
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      });
    }
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter(notif => !notif.read).length;

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    unreadCount
  };
};

// Hook pour les notifications spécifiques aux rendez-vous
export const useAppointmentNotifications = () => {
  const { addNotification } = useNotifications();

  const notifyAppointmentConfirmed = useCallback((appointmentId: string, date: Date, service: string) => {
    addNotification({
      type: 'success',
      title: 'Rendez-vous confirmé',
      message: `Votre rendez-vous pour ${service} le ${date.toLocaleDateString('fr-FR')} à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} a été confirmé.`,
      actions: [
        {
          label: 'Voir les détails',
          onClick: () => {
            // Navigation vers les détails du rendez-vous
            window.location.href = `/mes-rendez-vous?highlight=${appointmentId}`;
          },
          type: 'primary'
        }
      ]
    });
  }, [addNotification]);

  const notifyAppointmentCancelled = useCallback((date: Date, service: string, reason?: string) => {
    addNotification({
      type: 'warning',
      title: 'Rendez-vous annulé',
      message: `Votre rendez-vous pour ${service} le ${date.toLocaleDateString('fr-FR')} a été annulé${reason ? `. Raison: ${reason}` : '.'}`,
      actions: [
        {
          label: 'Reprendre rendez-vous',
          onClick: () => {
            window.location.href = '/reservation';
          },
          type: 'primary'
        }
      ]
    });
  }, [addNotification]);

  const notifyAppointmentReminder = useCallback((appointmentId: string, date: Date, service: string) => {
    addNotification({
      type: 'info',
      title: 'Rappel de rendez-vous',
      message: `N'oubliez pas votre rendez-vous pour ${service} demain à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`,
      actions: [
        {
          label: 'Voir les détails',
          onClick: () => {
            window.location.href = `/mes-rendez-vous?highlight=${appointmentId}`;
          },
          type: 'primary'
        },
        {
          label: 'Annuler',
          onClick: () => {
            // Logique d'annulation
            console.log('Annulation du rendez-vous:', appointmentId);
          },
          type: 'secondary'
        }
      ]
    });
  }, [addNotification]);

  const notifyAppointmentModified = useCallback((appointmentId: string, oldDate: Date, newDate: Date, service: string) => {
    addNotification({
      type: 'info',
      title: 'Rendez-vous modifié',
      message: `Votre rendez-vous pour ${service} a été déplacé du ${oldDate.toLocaleDateString('fr-FR')} au ${newDate.toLocaleDateString('fr-FR')}.`,
      actions: [
        {
          label: 'Voir les détails',
          onClick: () => {
            window.location.href = `/mes-rendez-vous?highlight=${appointmentId}`;
          },
          type: 'primary'
        }
      ]
    });
  }, [addNotification]);

  return {
    notifyAppointmentConfirmed,
    notifyAppointmentCancelled,
    notifyAppointmentReminder,
    notifyAppointmentModified
  };
};

// Demander la permission pour les notifications navigateur
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.log('Ce navigateur ne supporte pas les notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};
