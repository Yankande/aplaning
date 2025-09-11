import { Document } from 'mongoose';

// Types pour les utilisateurs
export interface IUser extends Document {
  // Champs d'abonnement pour opérateur uniquement
  abonnementActif?: boolean;
  dateDebutAbonnement?: Date;
  dateFinAbonnement?: Date;
  essaiExpire?: boolean;
  _id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  adresse?: string;
  dateNaissance?: Date;
  motDePasse: string;
  role: 'CLIENT' | 'ADMIN' | 'OPERATEUR';
  operateur?: string; // ID de l'opérateur créateur
  dateCreation: Date;
  dernierLogin?: Date;
  actif: boolean;
  emailVerifie: boolean;
  tokenVerificationEmail?: string;
  tokenResetMotDePasse?: string;
  dateExpirationTokenReset?: Date;
  
  // Méthodes
  comparerMotDePasse(candidat: string): Promise<boolean>;
  getNomComplet(): string;
  estAdmin(): boolean;
  peutGererRdv(): boolean;
  mettreAJourDernierLogin(): Promise<IUser>;
}

// Types pour les rendez-vous
export interface IRendezVous extends Document {
  _id: string;
  typeRdv: string; // ID du type de RDV
  dateHeure: Date;
  duree: number; // en minutes
  statut: 'CONFIRME' | 'ANNULE' | 'EN_ATTENTE' | 'TERMINE' | 'NO_SHOW';
  client?: string; // ID de l'utilisateur (optionnel pour RDV sans compte)
  informationsClient?: IInformationsClient;
  donneesFormulaire?: any; // Données du formulaire dynamique
  dateCreation: Date;
  dateModification: Date;
  notes?: string;
  codeConfirmation: string;
}

// Types pour les informations client (RDV sans compte)
export interface IInformationsClient {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse?: string;
  dateNaissance?: Date;
  numeroIdentite?: string;
  [key: string]: any; // Pour les champs dynamiques
}

// Types pour les types de RDV
export interface ITypeRendezVous extends Document {
  _id: string;
  nom: string;
  description: string;
  duree: number; // en minutes
  couleur: string;
  icone: string;
  prix?: number;
  documentsRequis?: string[];
  formulaire?: IFormulaireConfig;
  actif: boolean;
  ordre: number;
  dateCreation: Date;
  dateModification: Date;
}

// Types pour les créneaux
export interface ICreneau extends Document {
  _id: string;
  typeRdv: string; // ID du type de RDV
  dateHeure: Date;
  duree: number;
  disponible: boolean;
  reservePar?: string; // ID du RDV qui a réservé ce créneau
  dateCreation: Date;
}

// Types pour les formulaires dynamiques
export interface IFormulaireConfig {
  id: string;
  nom: string;
  description?: string;
  version: number;
  champs: IChampFormulaire[];
  actif: boolean;
  dateCreation: Date;
  dateModification: Date;
}

export interface IChampFormulaire {
  id: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'date' | 'file' | 'number';
  nom: string;
  label: string;
  description?: string;
  obligatoire: boolean;
  options?: string[]; // Pour select, radio, checkbox
  validation?: IValidationChamp;
  ordre: number;
  conditionAffichage?: IConditionAffichage;
}

export interface IValidationChamp {
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
}

export interface IConditionAffichage {
  champId: string;
  operateur: '==' | '!=' | 'contains' | 'not_contains';
  valeur: any;
}

// Types pour les notifications
export interface INotification extends Document {
  _id: string;
  destinataire: string; // ID utilisateur ou email
  type: 'EMAIL' | 'SMS' | 'IN_APP';
  sujet: string;
  contenu: string;
  donneesTemplate?: any;
  statut: 'EN_ATTENTE' | 'ENVOYE' | 'ECHEC' | 'LU';
  dateCreation: Date;
  dateEnvoi?: Date;
  tentatives: number;
  erreur?: string;
}

// Types pour les paramètres système
export interface IParametres extends Document {
  _id: string;
  cle: string;
  valeur: any;
  description?: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  dateModification: Date;
}

// Types pour les JWT
export interface IJWTPayload {
  userId: string;
  email: string;
  role: string;
  id?: string; // Added to match how it's used in authMiddleware
  iat?: number;
  exp?: number;
}

// Types pour les liens partagés
export interface ISharedLink extends Document {
  _id: string;
  operateur: string; // ID de l'opérateur créateur
  nom: string;
  description?: string;
  token: string;
  actif: boolean;
  dateCreation: Date;
  dateExpiration?: Date;
  utilisations: number;
  
  // Méthodes
  estExpire(): boolean;
  incrementerUtilisations(): Promise<ISharedLink>;
}

// Types pour les requêtes API
export interface IApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: IPagination;
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface IFiltersRdv {
  dateDebut?: Date;
  dateFin?: Date;
  statut?: string[];
  typeRdv?: string[];
  client?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

// Types pour les statistiques
export interface IStatistiques {
  rdvAujourdhui: number;
  rdvSemaine: number;
  rdvMois: number;
  tauxAnnulation: number;
  tauxNoShow: number;
  typesPlusPopulaires: Array<{
    typeRdv: string;
    nom: string;
    count: number;
  }>;
  creneauxLibres: number;
  utilisateursActifs: number;
}

// Types pour l'audit
export interface IAuditLog extends Document {
  _id: string;
  utilisateur: string;
  action: string;
  ressource: string;
  ressourceId?: string;
  detailsAvant?: any;
  detailsApres?: any;
  adresseIP: string;
  userAgent: string;
  dateAction: Date;
}
