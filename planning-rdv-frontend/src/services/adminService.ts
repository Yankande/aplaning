import apiService from '@/services/api.service';
import type { ApiResponse } from '../types';

// Définition des types ici pour éviter le problème d'import
export interface SystemConfiguration {
  rappelsActifs: boolean;
  rapportsActifs: boolean;
  emailSender: string;
  smtpConfig: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    }
  }
}

/**
 * Récupère la configuration système depuis l'API
 */
export const getAdminConfig = async (): Promise<SystemConfiguration> => {
  try {
    const response = await apiService.get<ApiResponse<SystemConfiguration>>('/api/admin/configuration');
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération de la configuration:', error);
    throw error;
  }
};

/**
 * Met à jour la configuration système
 */
export const updateAdminConfig = async (config: Partial<SystemConfiguration>): Promise<SystemConfiguration> => {
  try {
    const response = await apiService.put<ApiResponse<SystemConfiguration>>('/api/admin/configuration', config);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la configuration:', error);
    throw error;
  }
};

/**
 * Déclenche l'envoi manuel des rappels de rendez-vous
 */
export const triggerReminders = async (): Promise<{ count: number }> => {
  try {
    const response = await apiService.post<ApiResponse<{ count: number }>>('/api/admin/envoyer-rappels');
    return response.data;
  } catch (error) {
    console.error('Erreur lors du déclenchement des rappels:', error);
    throw error;
  }
};

/**
 * Déclenche l'envoi manuel des rapports
 */
export const triggerReports = async (type: 'daily' | 'weekly' | 'monthly'): Promise<{ count: number }> => {
  try {
    const response = await apiService.post<ApiResponse<{ count: number }>>('/api/admin/envoyer-rapports', { type });
    return response.data;
  } catch (error) {
    console.error('Erreur lors du déclenchement des rapports:', error);
    throw error;
  }
};

/**
 * Récupère les statistiques d'administration
 */
export const getAdminStats = async () => {
  try {
    const response = await apiService.get<ApiResponse<any>>('/api/admin/stats');
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};
