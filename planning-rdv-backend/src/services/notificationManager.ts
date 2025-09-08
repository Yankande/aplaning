import Notification from '../models/Notification';

/**
 * Service pour gérer les notifications dans l'application
 */
class NotificationManager {
  /**
   * Crée une notification pour un utilisateur spécifique
   * @param userId ID de l'utilisateur
   * @param data Données de la notification
   */
  static async createForUser(userId: string, data: {
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'success' | 'error';
    relatedTo?: string;
    link?: string;
  }) {
    try {
      const notification = new Notification({
        ...data,
        userId,
        dateCreated: new Date(),
        read: false
      });
      
      await notification.save();
      return notification;
    } catch (error) {
      console.error('Erreur lors de la création de la notification:', error);
      throw error;
    }
  }

  /**
   * Crée une notification système pour tous les utilisateurs
   * @param data Données de la notification
   */
  static async createSystemNotification(data: {
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'success' | 'error';
    link?: string;
  }) {
    try {
      const notification = new Notification({
        ...data,
        userId: 'all',
        relatedTo: 'system',
        dateCreated: new Date(),
        read: false
      });
      
      await notification.save();
      return notification;
    } catch (error) {
      console.error('Erreur lors de la création de la notification système:', error);
      throw error;
    }
  }

  /**
   * Crée une notification liée à un rendez-vous pour un utilisateur
   * @param userId ID de l'utilisateur
   * @param data Données de la notification
   * @param appointmentId ID du rendez-vous
   */
  static async createAppointmentNotification(userId: string, data: {
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'success' | 'error';
  }, appointmentId: string) {
    try {
      const notification = new Notification({
        ...data,
        userId,
        relatedTo: 'appointment',
        link: `/client/rendez-vous/${appointmentId}`,
        dateCreated: new Date(),
        read: false
      });
      
      await notification.save();
      return notification;
    } catch (error) {
      console.error('Erreur lors de la création de la notification de rendez-vous:', error);
      throw error;
    }
  }

  /**
   * Marque comme lues toutes les notifications d'un utilisateur
   * @param userId ID de l'utilisateur
   */
  static async markAllAsRead(userId: string) {
    try {
      const result = await Notification.updateMany(
        { 
          $or: [
            { userId },
            { userId: 'all' }
          ],
          read: false
        },
        { read: true }
      );
      
      return result.modifiedCount;
    } catch (error) {
      console.error('Erreur lors du marquage des notifications comme lues:', error);
      throw error;
    }
  }

  /**
   * Compte le nombre de notifications non lues pour un utilisateur
   * @param userId ID de l'utilisateur
   */
  static async countUnread(userId: string) {
    try {
      return await Notification.countDocuments({
        $or: [
          { userId },
          { userId: 'all' }
        ],
        read: false
      });
    } catch (error) {
      console.error('Erreur lors du comptage des notifications non lues:', error);
      throw error;
    }
  }
}

export default NotificationManager;
