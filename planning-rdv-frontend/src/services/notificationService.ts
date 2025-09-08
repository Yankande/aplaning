import getConfig from '@/config/environment';

// Types pour le service de notifications
export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  rappelAvant: number; // heures avant le RDV
}

export interface EmailNotificationData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

export interface SMSNotificationData {
  to: string;
  message: string;
}

// Service pour envoyer les notifications
class NotificationService {
  private apiUrl = getConfig.API_URL;

  // Email notifications
  async sendEmail(data: EmailNotificationData): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });

      return response.ok;
    } catch (error) {
      console.error('Erreur envoi email:', error);
      return false;
    }
  }

  // SMS notifications
  async sendSMS(data: SMSNotificationData): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/sms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });

      return response.ok;
    } catch (error) {
      console.error('Erreur envoi SMS:', error);
      return false;
    }
  }

  // Notifications de confirmation de RDV
  async notifyAppointmentConfirmation(appointmentId: string): Promise<void> {
    try {
      await fetch(`${this.apiUrl}/notifications/appointment/confirm/${appointmentId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
    } catch (error) {
      console.error('Erreur notification confirmation:', error);
    }
  }

  // Notifications d'annulation de RDV
  async notifyAppointmentCancellation(appointmentId: string, reason?: string): Promise<void> {
    try {
      await fetch(`${this.apiUrl}/notifications/appointment/cancel/${appointmentId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ reason })
      });
    } catch (error) {
      console.error('Erreur notification annulation:', error);
    }
  }

  // Notifications de rappel de RDV
  async notifyAppointmentReminder(appointmentId: string, customMessage?: string): Promise<void> {
    try {
      await fetch(`${this.apiUrl}/notifications/appointment/reminder/${appointmentId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ customMessage })
      });
    } catch (error) {
      console.error('Erreur notification rappel:', error);
    }
  }
  
  // Programmer un rappel automatique pour un RDV
  async scheduleAppointmentReminder(appointmentId: string, hoursBefore: number): Promise<void> {
    try {
      await fetch(`${this.apiUrl}/notifications/appointment/schedule-reminder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          appointmentId, 
          hoursBefore
        })
      });
    } catch (error) {
      console.error('Erreur programmation rappel:', error);
    }
  }

  // Récupérer les paramètres de notification d'un utilisateur
  async getUserNotificationSettings(userId: string): Promise<NotificationSettings | null> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/settings/${userId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Erreur récupération paramètres:', error);
      return null;
    }
  }

  // Mettre à jour les paramètres de notification
  async updateNotificationSettings(userId: string, settings: NotificationSettings): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/settings/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(settings)
      });

      return response.ok;
    } catch (error) {
      console.error('Erreur mise à jour paramètres:', error);
      return false;
    }
  }

  // Test de connectivité des services
  async testEmailService(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/test/email`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Erreur test email:', error);
      return false;
    }
  }

  async testSMSService(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/notifications/test/sms`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Erreur test SMS:', error);
      return false;
    }
  }
}

export const notificationService = new NotificationService();
