// ================================
// Types d'authentification
// ================================
export interface User {
  _id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  role: 'CLIENT' | 'ADMIN' | 'OPERATEUR';
  dateCreation: string;
  dernierLogin?: string;
  actif: boolean;
  emailVerifie: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// ================================
// Types de rendez-vous
// ================================
export interface RendezVous {
  _id: string;
  client: User | string;
  operateur?: User | string;
  typeRendezVous: TypeRendezVous | string;
  dateHeure: string;
  duree: number;
  statut: 'PLANIFIE' | 'CONFIRME' | 'EN_COURS' | 'TERMINE' | 'ANNULE' | 'REPORTE';
  notes?: string;
  rappelEnvoye: boolean;
  codeConfirmation?: string;
  informationsClient?: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
  };
  dateCreation: string;
  dateModification: string;
}

export interface TypeRendezVous {
  _id: string;
  nom: string;
  description: string;
  duree: number;
  couleur: string;
  actif: boolean;
  formulaire?: {
    _id: string;
    nom: string;
    champs: FormulaireField[];
  };
  operateur?: string;
  prix?: number;
  categoryId?: string;
  instructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Creneau {
  id: string;
  date: string;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  operateur?: string;
  typeRendezVous?: string;
}

export interface RdvState {
  rendezVous: RendezVous[];
  mesRendezVous: RendezVous[];
  typesRdv: TypeRendezVous[];
  creneaux: Creneau[];
  rdvSelectionne: RendezVous | null;
  creneauxDisponibles: Creneau[];
  isLoading: boolean;
  error: string | null;
}

// ================================
// Types de formulaires
// ================================
export interface FormulaireField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

export interface FormulaireConfig {
  id: string;
  titre: string;
  description: string;
  typeRdv: string;
  statut: 'brouillon' | 'actif';
  etapes: {
    id: string;
    titre: string;
    description: string;
    fields: FormulaireField[];
  }[];
  dateCreation: string;
  dateModification: string;
}

export interface FormulaireState {
  formulaires: FormulaireConfig[];
  currentFormulaire: FormulaireConfig | null;
  formulaireActuel: FormulaireConfig | null; // Alias pour compatibilité
  isLoading: boolean;
  isEditing: boolean; // Ajout pour l'état d'édition
  error: string | null;
}

// ================================
// Types de notifications
// ================================
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  titre?: string; // Alias pour compatibilité
  message: string;
  timestamp: string;
  createdAt?: string; // Ajout pour compatibilité
  read: boolean;
  userId?: string;
  duree?: number; // Durée d'affichage en millisecondes
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
}

// ================================
// Types API
// ================================
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ================================
// Types de requêtes
// ================================
export interface LoginRequest {
  email: string;
  password: string;
  motDePasse?: string; // Compatibilité backend
}

export interface RegisterRequest {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  telephone?: string;
}

export interface CreateRendezVousRequest {
  typeRendezVous: string;
  dateHeure: string;
  client?: string;
  notes?: string;
  informationsClient?: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
  };
}

// ================================
// Types utilitaires
// ================================
export interface SelectOption {
  value: string;
  label: string;
}

export interface FilterOptions {
  statut?: string[];
  dateDebut?: string;
  dateFin?: string;
  operateur?: string;
  typeRendezVous?: string;
}

// ================================
// Types de composants
// ================================
export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: string;
  data?: RendezVous;
}

export interface StepperFormData {
  currentStep: number;
  totalSteps: number;
  formData: Record<string, any>;
  isValid: boolean;
}

// ================================
// Types spécifiques aux opérateurs
// ================================
export interface TypeRendezVousResponse {
  _id: string;
  nom: string;
  duree: number;
  description?: string;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientResponse {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  createdAt: string;
  updatedAt: string;
}