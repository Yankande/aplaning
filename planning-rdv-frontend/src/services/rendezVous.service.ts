import axios from 'axios';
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

export interface RendezVous {
  _id: string;
  client: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
  };
  typeRdv: {
    _id: string;
    nom: string;
    description: string;
    duree: number;
    couleur: string;
  };
  operateur?: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
  };
  dateRdv: string;
  statut: 'en_attente' | 'confirme' | 'annule' | 'termine' | 'absent';
  notes?: string;
  formulaireReponses?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRendezVousData {
  typeRdvId: string;
  dateRdv: string;
  notes?: string;
  formulaireReponses?: any;
  clientInfo?: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
  };
}

export interface UpdateRendezVousData {
  dateRdv?: string;
  statut?: string;
  notes?: string;
  formulaireReponses?: any;
}

export interface RendezVousFilters {
  statut?: string;
  typeRdv?: string;
  dateDebut?: string;
  dateFin?: string;
  operateur?: string;
  client?: string;
}

class RendezVousService {
  async getMesRendezVous(): Promise<RendezVous[]> {
    try {
      const response = await api.get('/rendez-vous/mes-rdv');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des rendez-vous');
    }
  }

  async getRendezVous(filters?: RendezVousFilters): Promise<RendezVous[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });
      }
      
      const response = await api.get(`/rendez-vous?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des rendez-vous');
    }
  }

  async getRendezVousById(id: string): Promise<RendezVous> {
    try {
      const response = await api.get(`/rendez-vous/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du rendez-vous');
    }
  }

  async createRendezVous(data: CreateRendezVousData): Promise<RendezVous> {
    try {
      const response = await api.post('/rendez-vous', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du rendez-vous');
    }
  }

  async updateRendezVous(id: string, data: UpdateRendezVousData): Promise<RendezVous> {
    try {
      const response = await api.put(`/rendez-vous/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du rendez-vous');
    }
  }

  async deleteRendezVous(id: string): Promise<void> {
    try {
      await api.delete(`/rendez-vous/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du rendez-vous');
    }
  }

  async confirmerRendezVous(id: string): Promise<RendezVous> {
    try {
      const response = await api.patch(`/rendez-vous/${id}/confirmer`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la confirmation du rendez-vous');
    }
  }

  async annulerRendezVous(id: string, raison?: string): Promise<RendezVous> {
    try {
      const response = await api.patch(`/rendez-vous/${id}/annuler`, { raison });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'annulation du rendez-vous');
    }
  }

  async marquerTermine(id: string): Promise<RendezVous> {
    try {
      const response = await api.patch(`/rendez-vous/${id}/terminer`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la finalisation du rendez-vous');
    }
  }

  async marquerAbsent(id: string): Promise<RendezVous> {
    try {
      const response = await api.patch(`/rendez-vous/${id}/absent`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors du marquage absent');
    }
  }

  async getCreneauxDisponibles(typeRdvId: string, dateDebut?: string, dateFin?: string): Promise<any[]> {
    try {
      const params = new URLSearchParams({ typeRdvId });
      if (dateDebut) params.append('dateDebut', dateDebut);
      if (dateFin) params.append('dateFin', dateFin);
      
      const response = await api.get(`/creneaux/disponibles?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des créneaux');
    }
  }

  async getStatistiques(periode?: string): Promise<any> {
    try {
      const params = periode ? `?periode=${periode}` : '';
      const response = await api.get(`/rendez-vous/statistiques${params}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
    }
  }
}

// Créer et exporter une instance du service
export const rendezVousService = new RendezVousService();

// Export par défaut
export default rendezVousService;