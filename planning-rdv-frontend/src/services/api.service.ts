import { authService } from './auth.service';
import type { ApiResponse, TypeRendezVousResponse } from '../types';
import getConfig from '@/config/environment';

const API_BASE_URL = getConfig.API_URL;

class ApiService {
  // Méthode publique pour le client : créneaux disponibles
  async getCreneauxDisponiblesClient(typeId: string, params?: any): Promise<ApiResponse<any[]>> {
    const query = params ? { ...params } : {};
    delete query.typeId;
    
    // Validation du typeId
    if (!typeId) {
    //  console.error('getCreneauxDisponiblesClient: typeId manquant');
      throw new Error('Type de rendez-vous requis');
    }
    
    // Si aucune date n'est fournie, ajouter la date du jour comme date minimale
    if (!query.dateFrom) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.dateFrom = today.toISOString();
    }
    
    // Assurons-nous que les paramètres de date sont correctement formatés
    if (query.dateFrom) {
      if (typeof query.dateFrom === 'object' && query.dateFrom instanceof Date) {
        query.dateFrom = query.dateFrom.toISOString();
      } else if (typeof query.dateFrom === 'string' && !query.dateFrom.includes('T')) {
        // Ajouter l'heure si elle n'est pas présente (format simple YYYY-MM-DD)
        const date = new Date(query.dateFrom);
        date.setHours(0, 0, 0, 0);
        query.dateFrom = date.toISOString();
      }
    }
    
    if (query.dateTo) {
      if (typeof query.dateTo === 'object' && query.dateTo instanceof Date) {
        query.dateTo = query.dateTo.toISOString();
      } else if (typeof query.dateTo === 'string' && !query.dateTo.includes('T')) {
        // Ajouter l'heure si elle n'est pas présente (format simple YYYY-MM-DD)
        const date = new Date(query.dateTo);
        date.setHours(23, 59, 59, 999);
        query.dateTo = date.toISOString();
      }
    }
    
    // Construire la chaîne de requête
    const queryString = Object.keys(query).length ? `?${new URLSearchParams(query).toString()}` : '';
    
    // Utiliser le nouvel endpoint pour les créneaux avec capacité
    // S'assurer qu'il y a un slash entre le préfixe et le chemin
    const endpoint = `/creneaux-capacite?typeRdvId=${typeId}${queryString ? '&' + queryString.substring(1) : ''}`;
    
    try {
      const response = await this.get<ApiResponse<any[]>>(endpoint);
      return response;
    } catch (error) {
     // console.error('Erreur lors de la récupération des créneaux disponibles:', error);
      throw error;
    }
  }
  
  // Méthodes pour les créneaux avec capacité
  async getCreneauxAvecCapacite(params?: any): Promise<ApiResponse<any[]>> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get<ApiResponse<any[]>>(`/creneaux-capacite${queryString}`);
  }

  async reserverCreneauAvecCapacite(reservationData: any): Promise<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/creneaux-capacite/reserver', reservationData);
  }

  async annulerReservationCreneau(params: { rendezVousId?: string; codeConfirmation?: string }): Promise<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/creneaux-capacite/annuler', params);
  }
  
  // Nouvelle méthode pour récupérer les rendez-vous côté client
  async getClientRendezVous(): Promise<ApiResponse<any[]>> {
    console.log("Appel API: récupération des rendez-vous client");
    try {
      const response = await this.get<ApiResponse<any[]>>('/client/rendez-vous');
      console.log("Réponse API rendez-vous client:", response);
      return response;
    } catch (error) {
      console.error("Erreur lors de la récupération des rendez-vous client:", error);
      throw error;
    }
  }
  
  // Méthode pour récupérer un rendez-vous par ID côté client
  async getClientRendezVousById(rdvId: string): Promise<ApiResponse<any>> {
    return this.get<ApiResponse<any>>(`/client/rendez-vous/${rdvId}`);
  }
  
  // Méthode pour créer un rendez-vous en tant que client
  async createClientRendezVous(rdvData: any): Promise<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/client/rendez-vous', rdvData);
  }
  // Mise à jour du profil client
  async updateClientProfile(profileData: any): Promise<ApiResponse<any>> {
    return this.put<ApiResponse<any>>('/client/profil', profileData);
  }
  async annulerRendezVous(rdvId: string, raison?: string) {
    try {
      // Vérifier que l'ID de RDV est valide
      if (!rdvId || typeof rdvId !== 'string' || rdvId.length < 5) {
        throw new Error("ID de rendez-vous non valide");
      }
      
      // Préparer le corps de la requête
      const body = raison && raison.trim() ? JSON.stringify({ raison }) : JSON.stringify({});
      
      return this.request(`/rdv/${rdvId}/annuler`, {
        method: 'PATCH',
        body: body,
        // Si votre implémentation de request permet de définir un timeout, ajoutez-le ici
      });
    } catch (error) {
      console.error(`Erreur lors de l'annulation du RDV ${rdvId}:`, error);
      throw error;
    }
  }
  
  // Méthodes pour les liens partageables
  async getOperatorSharedLinks(): Promise<ApiResponse<any[]>> {
    return this.get<ApiResponse<any[]>>('/operateur/liens-partage');
  }

  async createSharedLink(data: { nom: string; description?: string; dureeJours?: number }): Promise<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/operateur/liens-partage', data);
  }

  async toggleSharedLinkStatus(linkId: string): Promise<ApiResponse<any>> {
    return this.patch<ApiResponse<any>>(`/operateur/liens-partage/${linkId}/toggle`, {});
  }

  async deleteSharedLink(linkId: string): Promise<ApiResponse<any>> {
    return this.delete<ApiResponse<any>>(`/operateur/liens-partage/${linkId}`);
  }

  async verifySharedToken(token: string): Promise<ApiResponse<any>> {
    return this.get<ApiResponse<any>>(`/public/rdv-token/${token}`);
  }

  async getOperateurTypesRdvPublic(operateurId: string): Promise<ApiResponse<any[]>> {
    return this.get<ApiResponse<any[]>>(`/public/operateur/${operateurId}/types-rdv`);
  }

  async createSharedLinkAppointment(rdvData: any): Promise<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/public/rdv-token', rdvData);
  }
  
  // Méthode pour supprimer définitivement un rendez-vous annulé
  async supprimerRendezVousAnnule(rdvId: string) {
    try {
      // Vérifier que l'ID de RDV est valide
      if (!rdvId || typeof rdvId !== 'string' || rdvId.length < 5) {
        throw new Error("ID de rendez-vous non valide");
      }
      
      // Utiliser la méthode standard de suppression avec gestion d'erreurs améliorée
      return this.deleteRendezVous(rdvId);
    } catch (error) {
      console.error(`Erreur lors de la suppression du RDV ${rdvId}:`, error);
      throw error;
    }
  }
  // Méthode pour récupérer le profil client
  async getClientProfile(): Promise<ApiResponse<any>> {
    return this.get<ApiResponse<any>>('/auth/me');
  }
  
  // Méthode pour supprimer son propre compte client
  async deleteClientAccount(): Promise<ApiResponse<any>> {
    return this.delete<ApiResponse<any>>('/client/compte');
  }
  
  // Méthode pour récupérer les détails d'un opérateur par un client
  async getClientOperateurDetails(operateurId: string): Promise<ApiResponse<any>> {
    return this.get<ApiResponse<any>>(`/client/operateur/${operateurId}`);
  }
  
  // Méthode pour récupérer le profil complet avec relations
  async getClientProfileComplete(): Promise<ApiResponse<any>> {
    return this.get<ApiResponse<any>>('/client/profil-complet');
  }
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Nettoyer l'endpoint pour éviter les doubles slashs ou undefined
    let cleanEndpoint = endpoint || '';
    if (cleanEndpoint.startsWith('/')) {
      cleanEndpoint = cleanEndpoint.replace(/^\/+/g, '/');
    }
    if (cleanEndpoint.includes('undefined')) {
      throw new Error(`Endpoint mal formé : ${cleanEndpoint}`);
    }
    const url = `${API_BASE_URL}${cleanEndpoint}`;
    const token = authService.getStoredToken();

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        // Tenter de parser la réponse d'erreur
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          
          // Gestion spécifique selon le code d'erreur HTTP
          if (response.status === 409 && errorData.message?.includes("Vous avez déjà un rendez-vous de type")) {
            const error = new Error(errorMessage);
            // Add additional properties to the error for UI handling
            (error as any).statusCode = 409;
            (error as any).isDuplicateAppointment = true;
            throw error;
          } else if (response.status === 500) {
            // Erreur serveur interne
            console.error("Erreur serveur 500:", errorData);
            const error = new Error("Le serveur a rencontré une erreur interne. Veuillez réessayer plus tard.");
            (error as any).statusCode = 500;
            (error as any).originalError = errorData;
            throw error;
          } else if (response.status === 404) {
            // Ressource non trouvée
            const error = new Error("La ressource demandée n'existe pas ou a été supprimée.");
            (error as any).statusCode = 404;
            throw error;
          } else if (response.status === 401) {
            // Non autorisé - problème d'authentification
            const error = new Error("Vous n'êtes pas autorisé à effectuer cette action. Veuillez vous reconnecter.");
            (error as any).statusCode = 401;
            throw error;
          }
        } catch (parseError) {
          // Si on ne peut pas parser en JSON, garder le message par défaut
          console.error('Failed to parse error response:', parseError);
          
          // Si c'est une erreur 500, donner un message plus convivial
          if (response.status === 500) {
            errorMessage = "Le serveur a rencontré une erreur. Veuillez réessayer plus tard.";
          }
        }
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
     // console.error(`Erreur API ${cleanEndpoint}:`, error);
      throw error;
    }
  }

  // Méthodes génériques
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Méthodes spécifiques pour l'administration
  async getUtilisateurs() {
    return this.get('/admin/utilisateurs');
  }

  async createUtilisateur(userData: any) {
    return this.post('/admin/utilisateurs', userData);
  }

  async updateUtilisateurStatut(userId: string, actif: boolean) {
    return this.put(`/admin/utilisateurs/${userId}/statut`, { actif });
  }

  async deleteUtilisateur(userId: string) {
    return this.delete(`/admin/utilisateurs/${userId}`);
  }
  
  async updateUtilisateur(userId: string, userData: any) {
    return this.put(`/admin/utilisateurs/${userId}`, userData);
  }

  async getAdminStats() {
    return this.get('/admin/stats');
  }

  // Méthodes pour les types de RDV
  async getTypesRdv() {
    // Si l'utilisateur est un client, utiliser la route des types de RDV disponibles (actifs)
    const userRole = authService.getUserRole();
    const token = authService.getStoredToken();
    
    console.log('getTypesRdv - rôle utilisateur:', userRole, 'token présent:', !!token);
    
    // Forcer l'utilisation de la route des disponibles pour le contexte de client
    if (window.location.pathname.startsWith('/client/')) {
      console.log('Page client détectée, utilisation de /types-rdv/disponibles');
      try {
        const response = await this.get('/types-rdv/disponibles');
        console.log('Réponse de /types-rdv/disponibles:', response);
        return response;
      } catch (error) {
        console.error('Erreur lors de la récupération des types de RDV disponibles:', error);
        throw error;
      }
    }
    
    // Sinon, récupérer tous les types
    console.log('Utilisation de la route standard /types-rdv');
    return this.get('/types-rdv');
  }

  async createTypeRdv(typeData: any) {
    return this.post('/types-rdv', typeData);
  }
  
  // Méthodes pour les opérateurs
  async getOperateur(operateurId: string) {
    return this.get(`/operateurs/${operateurId}`);
  }
  
  async getOperateurs() {
    return this.get('/operateurs');
  }
  
  async updateOperateur(operateurId: string, operateurData: any) {
    return this.put(`/operateurs/${operateurId}`, operateurData);
  }
  
  // Méthodes pour le profil utilisateur
  async getUserProfile() {
    return this.get('/auth/current-user');
  }
  
  async updateUserProfile(profileData: any) {
    return this.put('/auth/profile', profileData);
  }
  
  async changePassword(passwordData: {currentPassword: string, newPassword: string}) {
    return this.put('/auth/change-password', passwordData);
  }
  
  // Méthodes pour les clients
  async getClient(clientId: string) {
    return this.get(`/operateur-clients/${clientId}`);
  }
  
  async getClients() {
    return this.get('/operateur-clients');
  }

  async updateTypeRdv(typeId: string, typeData: any) {
    return this.put(`/types-rdv/${typeId}`, typeData);
  }

  async deleteTypeRdv(typeId: string) {
    return this.delete(`/types-rdv/${typeId}`);
  }

  // Méthodes pour les opérateurs - gestion des types RDV
  async getOperatorTypesRdv(): Promise<ApiResponse<TypeRendezVousResponse[]>> {
    return this.get('/operateur/types-rdv');
  }

  async createOperatorTypeRdv(typeData: any): Promise<ApiResponse<TypeRendezVousResponse>> {
    return this.post('/operateur/types-rdv', typeData);
  }

  async updateOperatorTypeRdv(typeId: string, typeData: any): Promise<ApiResponse<TypeRendezVousResponse>> {
    return this.put(`/operateur/types-rdv/${typeId}`, typeData);
  }

  async toggleOperatorTypeRdv(typeId: string): Promise<ApiResponse<TypeRendezVousResponse>> {
    return this.request(`/operateur/types-rdv/${typeId}/toggle`, { method: 'PATCH' });
  }

  async deleteOperatorTypeRdv(typeId: string): Promise<ApiResponse<void>> {
    return this.delete(`/operateur/types-rdv/${typeId}`);
  }

  // Méthodes pour les rendez-vous
  async getRendezVous() {
    try {
      // Vérifier si l'utilisateur est un client et utiliser la route appropriée
      const userRole = authService.getUserRole();
      
      // Définir un timeout pour éviter un blocage indéfini
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Délai d'attente dépassé lors du chargement des rendez-vous")), 15000);
      });
      
      if (userRole === 'CLIENT') {
        // console.log('Fetching appointments as CLIENT using /client/rendez-vous endpoint');
        return Promise.race([
          this.getClientRendezVous(),
          timeoutPromise
        ]);
      }
      
      // Sinon utiliser la route standard avec timeout
      return Promise.race([
        this.get('/rdv'),
        timeoutPromise
      ]);
    } catch (error) {
      console.error("Erreur lors de la récupération des rendez-vous:", error);
      // Rendre l'erreur plus conviviale pour l'utilisateur
      const userFriendlyError: any = new Error("Impossible de charger vos rendez-vous. Veuillez réessayer plus tard.");
      userFriendlyError.originalError = error;
      throw userFriendlyError;
    }
  }

  async createRendezVous(rdvData: any) {
    // Si l'utilisateur est authentifié comme client, utiliser l'endpoint client
    const token = authService.getStoredToken();
    const userRole = authService.getUserRole();
    
    if (token && userRole === 'CLIENT') {
     // console.log('Creating appointment as CLIENT using /client/rendez-vous endpoint');
      return this.createClientRendezVous(rdvData);
    } else {
      // Sinon utiliser l'endpoint standard
     // console.log('Creating appointment using standard /rdv endpoint');
      return this.post('/rdv', rdvData);
    }
  }

  async updateRendezVous(rdvId: string, rdvData: any) {
    return this.put(`/rdv/${rdvId}`, rdvData);
  }
  
  async updateRendezVousStatus(rdvId: string, status: string) {
    return this.request(`/rdv/${rdvId}/statut`, {
      method: 'PATCH',
      body: JSON.stringify({ statut: status })
    });
  }

  async deleteRendezVous(rdvId: string) {
    try {
      // Ajout d'une validation supplémentaire pour éviter les erreurs
      if (!rdvId || typeof rdvId !== 'string' || rdvId.length < 5) {
        throw new Error("ID de rendez-vous non valide");
      }
      
      // Définir un timeout pour l'opération de suppression
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Délai d'attente dépassé lors de la suppression")), 10000);
      });
      
      // Exécuter la requête avec un timeout
      return Promise.race([
        this.delete(`/rdv/${rdvId}`),
        timeoutPromise
      ]);
    } catch (error) {
      console.error(`Erreur lors de la suppression du RDV ${rdvId}:`, error);
      throw error;
    }
  }

  // Méthodes pour les clients (opérateur)
  async getOperatorClients() {
    return this.get('/operateur/clients');
  }

  async getOperatorClient(clientId: string) {
    return this.get(`/operateur/clients/${clientId}`);
  }

  async createOperatorClient(clientData: any) {
    return this.post('/operateur/clients', clientData);
  }

  async updateOperatorClient(clientId: string, clientData: any) {
    return this.put(`/operateur/clients/${clientId}`, clientData);
  }

  async deleteOperatorClient(clientId: string) {
    return this.delete(`/operateur/clients/${clientId}`);
  }

  // Méthodes pour les créneaux
  async createCreneaux(creneauxData: any[]) {
    return this.post('/operateur/creneaux', { creneaux: creneauxData });
  }

  async getCreneauxDisponibles(params?: any): Promise<ApiResponse<any[]>> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get<ApiResponse<any[]>>(`/operateur/creneaux${queryString}`);
  }

  async getAllCreneaux(params?: any): Promise<ApiResponse<any[]>> {
  const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
  // Appel à l'API backend pour tous les créneaux de l'opérateur, sans filtrer sur le statut
  return this.get<ApiResponse<any[]>>(`/operateur/creneaux${queryString}`);
  }

  async updateCreneau(creneauId: string, creneauData: any) {
    return this.put(`/operateur/creneaux/${creneauId}`, creneauData);
  }

  // Méthode pour mettre à jour le statut d'un créneau
  async updateCreneauStatus(creneauId: string, statut: string) {
    return this.request(`/operateur/creneaux/${creneauId}/statut`, {
      method: 'PATCH',
      body: JSON.stringify({ statut })
    });
  }

  async deleteCreneau(creneauId: string) {
    return this.delete(`/operateur/creneaux/${creneauId}`);
  }

  // Méthodes pour les formulaires
  async getFormulaires(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get(`/formulaires${queryString}`);
  }

  async getFormulaireById(formulaireId: string) {
    return this.get(`/formulaires/${formulaireId}`);
  }

  async createFormulaire(formulaireData: any) {
    return this.post('/formulaires', formulaireData);
  }

  async updateFormulaire(formulaireId: string, formulaireData: any) {
    return this.put(`/formulaires/${formulaireId}`, formulaireData);
  }

  async deleteFormulaire(formulaireId: string) {
    return this.delete(`/formulaires/${formulaireId}`);
  }

  // Méthodes pour les plages de créneaux
  async getPlagesCreneaux(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.get(`/plages-creneaux${queryString}`);
  }

  async createPlageCreneau(plageData: any) {
    return this.post('/plages-creneaux', plageData);
  }

  async updatePlageCreneau(plageId: string, plageData: any) {
    return this.put(`/plages-creneaux/${plageId}`, plageData);
  }

  async deletePlageCreneau(plageId: string) {
    return this.delete(`/plages-creneaux/${plageId}`);
  }

  // Méthodes pour les notifications
  async getClientNotifications(page = 1, limit = 20, filter = 'all') {
    console.log(`Récupération des notifications client (page=${page}, limit=${limit}, filter=${filter})`);
    try {
      const response = await this.get(`/client/notifications?page=${page}&pageSize=${limit}&filter=${filter}`);
      console.log('Réponse notifications:', response);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
      throw error;
    }
  }

  async markNotificationAsRead(notificationId: string) {
    // MongoDB utilise _id, alors assurons-nous que l'ID est correct
    return this.put(`/client/notifications/${notificationId}/read`, {});
  }

  async markAllNotificationsAsRead() {
    return this.put('/client/notifications/read-all', {});
  }

  async deleteNotification(notificationId: string) {
    // MongoDB utilise _id, alors assurons-nous que l'ID est correct
    return this.delete(`/client/notifications/${notificationId}`);
  }

  async updateNotificationPreferences(preferences: any) {
    return this.put('/client/notifications/preferences', preferences);
  }

  async getNotificationPreferences() {
    return this.get('/client/notifications/preferences');
  }
}

export const apiService = new ApiService();
export default apiService;
