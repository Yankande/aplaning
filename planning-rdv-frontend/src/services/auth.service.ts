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

// Intercepteur pour gérer les erreurs d'authentification et rafraîchir le token si nécessaire
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Si on a une erreur 401 (non autorisé) et qu'on n'a pas déjà essayé de rafraîchir le token
    if (error.response?.status === 401 && !originalRequest._retry && localStorage.getItem('refreshToken')) {
      originalRequest._retry = true;
      
      try {
        // Essayer de rafraîchir le token
        const authService = new AuthService();
        const newToken = await authService.refreshToken();
        
        // Mettre à jour le token dans la requête originale et réessayer
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('Erreur lors du rafraîchissement du token:', refreshError);
        
        // Si le rafraîchissement échoue, déconnecter l'utilisateur
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        // Redirection vers la page de login avec un paramètre indiquant que la session a expiré
        window.location.href = '/login?session=expired';
        return Promise.reject(refreshError);
      }
    }
    
    // Pour les autres erreurs, simplement rejeter la promesse
    return Promise.reject(error);
  }
);

export interface User {
  _id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'CLIENT' | 'OPERATEUR' | 'ADMIN';
  telephone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  telephone: string;
  role?: 'CLIENT' | 'OPERATEUR' | 'ADMIN';
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

class AuthService {
  async forgotPassword(email: string): Promise<void> {
    try {
      await api.post('/auth/forgot-password', { email });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la demande de réinitialisation');
    }
  }

  async resetPassword(token: string, nouveauMotDePasse: string): Promise<void> {
    try {
      await api.post('/auth/reset-password', { token, nouveauMotDePasse });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la réinitialisation du mot de passe');
    }
  }
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (!response.data || !response.data.data) {
        throw new Error('Format de réponse invalide');
      }
      
      const { user, token, refreshToken } = response.data.data;
      
      // Stocker le token, le refresh token et les infos utilisateur
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Stocker le refresh token s'il est fourni
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
        console.log('Refresh token stocké avec succès');
      } else {
        console.warn('Aucun refresh token fourni par le serveur');
      }
      
      return { user, token, refreshToken };
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la connexion');
    }
  }

  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/register', userData);
      const { user, token } = response.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return { user, token };
    } catch (error: any) {
      // Remonte le message d'erreur du backend (ex: email déjà utilisé)
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      throw new Error('Erreur lors de l\'inscription');
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await api.get('/auth/me');
      const user = response.data;
      
      // Mettre à jour les infos utilisateur stockées
      localStorage.setItem('user', JSON.stringify(user));
      
      return user;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du profil');
    }
  }

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignorer les erreurs de logout côté serveur
      console.warn('Erreur lors du logout côté serveur:', error);
    } finally {
      // Nettoyer le stockage local
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refreshToken');
    }
  }

  async refreshToken(): Promise<string> {
    try {
      // Récupérer le refresh token stocké
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('Refresh token non disponible');
      }
      
      // Utiliser la route correcte et envoyer le refreshToken dans le corps de la requête
      // Utilisation directe de fetch pour éviter l'intercepteur axios qui pourrait causer une boucle infinie
      // Comme API_URL contient déjà /api, on utilise directement /auth/refresh-token
      const response = await fetch(`${API_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Erreur refresh token:', errorData);
        throw new Error(errorData.message || 'Échec du rafraîchissement du token');
      }
      
      const data = await response.json();
      const { token, refreshToken: newRefreshToken } = data.data;
      
      // Stocker les nouveaux tokens
      localStorage.setItem('token', token);
      if (newRefreshToken) {
        localStorage.setItem('refreshToken', newRefreshToken);
      }
      
      console.log('Token rafraîchi avec succès');
      return token;
    } catch (error: any) {
      console.error('Erreur de rafraîchissement du token:', error);
      // Nettoyer les tokens puisque le rafraîchissement a échoué
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      throw new Error(error.message || 'Erreur lors du rafraîchissement du token');
    }
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await api.put('/auth/profile', userData);
      const user = response.data;
      
      // Mettre à jour les infos utilisateur stockées
      localStorage.setItem('user', JSON.stringify(user));
      
      return user;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du profil');
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors du changement de mot de passe');
    }
  }

  // Méthodes utilitaires
  getStoredUser(): User | null {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Erreur lors de la lecture des données utilisateur:', error);
      return null;
    }
  }

  getStoredToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getStoredToken() && !!this.getStoredUser();
  }

  hasRole(role: string): boolean {
    const user = this.getStoredUser();
    return user?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  isOperator(): boolean {
    return this.hasRole('OPERATEUR');
  }

  isClient(): boolean {
    return this.hasRole('CLIENT');
  }
  
  getUserRole(): string | null {
    const user = this.getStoredUser();
    return user?.role || null;
  }
  
  getUserId(): string | null {
    const user = this.getStoredUser();
    return user?._id || null;
  }
}

// Créer et exporter une instance du service
export const authService = new AuthService();

// Export par défaut
export default authService;