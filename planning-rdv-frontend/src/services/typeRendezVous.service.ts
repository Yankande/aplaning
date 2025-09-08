import axios from 'axios';
import type { TypeRendezVous } from '../types';
import getConfig from '@/config/environment';

const API_URL = getConfig.API_URL;

// Configuration d'axios avec l'URL de base
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à toutes les requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface CreateTypeRendezVousData {
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  formulaire?: string;
  prix?: number;
  categoryId?: string;
  instructions?: string;
}

export interface UpdateTypeRendezVousData {
  nom?: string;
  description?: string;
  duree?: number;
  couleur?: string;
  actif?: boolean;
  formulaire?: string;
  prix?: number;
  categoryId?: string;
  instructions?: string;
}

class TypeRendezVousService {
  async getTypesRendezVous(): Promise<TypeRendezVous[]> {
    try {
      const response = await api.get('/types-rdv');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des types de rendez-vous');
    }
  }

  async getTypesRendezVousActifs(): Promise<TypeRendezVous[]> {
    try {
      const response = await api.get('/types-rdv?actif=true');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des types de rendez-vous actifs');
    }
  }

  async getTypeRendezVousById(id: string): Promise<TypeRendezVous> {
    try {
      const response = await api.get(`/types-rdv/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du type de rendez-vous');
    }
  }

  async createTypeRendezVous(data: CreateTypeRendezVousData): Promise<TypeRendezVous> {
    try {
      const response = await api.post('/types-rdv', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du type de rendez-vous');
    }
  }

  async updateTypeRendezVous(id: string, data: UpdateTypeRendezVousData): Promise<TypeRendezVous> {
    try {
      const response = await api.put(`/types-rdv/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du type de rendez-vous');
    }
  }

  async deleteTypeRendezVous(id: string): Promise<void> {
    try {
      await api.delete(`/types-rdv/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du type de rendez-vous');
    }
  }

  async toggleActif(id: string): Promise<TypeRendezVous> {
    try {
      const response = await api.patch(`/types-rdv/${id}/toggle-actif`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la modification du statut');
    }
  }

  async duplicateTypeRendezVous(id: string): Promise<TypeRendezVous> {
    try {
      const response = await api.post(`/types-rdv/${id}/duplicate`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la duplication du type de rendez-vous');
    }
  }

  async getStatistiques(typeRdvId?: string, periode?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (typeRdvId) params.append('typeRdvId', typeRdvId);
      if (periode) params.append('periode', periode);
      
      const response = await api.get(`/types-rdv/statistiques?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
    }
  }

  async getCategories(): Promise<any[]> {
    try {
      const response = await api.get('/types-rdv/categories');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des catégories');
    }
  }

  async createCategorie(nom: string, description?: string): Promise<any> {
    try {
      const response = await api.post('/types-rdv/categories', { nom, description });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de la catégorie');
    }
  }

  async updateCategorie(id: string, nom: string, description?: string): Promise<any> {
    try {
      const response = await api.put(`/types-rdv/categories/${id}`, { nom, description });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour de la catégorie');
    }
  }

  async deleteCategorie(id: string): Promise<void> {
    try {
      await api.delete(`/types-rdv/categories/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de la catégorie');
    }
  }
}

// Créer et exporter une instance du service
export const typeRendezVousService = new TypeRendezVousService();

// Export par défaut
export default typeRendezVousService;