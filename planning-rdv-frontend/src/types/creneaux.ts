import type { User, TypeRendezVous } from '.';

// ================================
// Types pour les plages de créneaux
// ================================
export interface PlageCreneau {
  _id: string;
  operateur: User | string;
  typeRendezVous: TypeRendezVous | string;
  formulaireId: FormulaireDynamique | string;
  dateDebut: Date;
  dateFin: Date;
  heureDebut: string; // Format HH:MM
  heureFin: string;   // Format HH:MM
  dureeCreneau: number;
  frequence: number;
  nombreMaxRdvParCreneau: number;
  jours: number[];    // 0-6 pour les jours de la semaine (0: dimanche, 1: lundi, ...)
  exceptions: Date[];
  statut: 'ACTIF' | 'INACTIF';
  notes?: string;
  dateCreation: Date;
  dateModification: Date;
}

// ================================
// Types pour les formulaires dynamiques
// ================================
export interface ChampFormulaire {
  nom: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'number';
  label: string;
  obligatoire: boolean;
  options?: string[];
  placeholder?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

export interface FormulaireDynamique {
  _id: string;
  nom: string;
  description?: string;
  operateurId: string;
  typeRdvIds: string[];
  champs: ChampFormulaire[];
  actif: boolean;
  dateCreation: Date;
  dateModification: Date;
}

// ================================
// Types pour les créneaux
// ================================
export interface CreneauEnhanced {
  _id: string;
  nombreMaxRdv: number;
  operateur: User | string;
  typeRendezVous: TypeRendezVous | string;
  plageCreneauId?: string;
  formulaireId: FormulaireDynamique | string;
  dateHeure: Date;
  duree: number;
  statut: 'DISPONIBLE' | 'RESERVE' | 'CONFIRME' | 'ANNULE' | 'TERMINE';
  client?: User | string;
  informationsClient?: any; // Données du formulaire dynamique
  codeConfirmation: string;
  notes?: string;
  dateCreation: Date;
  dateModification: Date;
}

// Requête pour créer une plage de créneaux
export interface CreerPlageCreneauRequest {
  typeRendezVousId: string;
  formulaireId: string;
  dateDebut: string; // Format YYYY-MM-DD
  dateFin: string;   // Format YYYY-MM-DD
  heureDebut: string; // Format HH:MM
  heureFin: string;   // Format HH:MM
  dureeCreneau: number;
  frequence?: number;
  nombreMaxRdvParCreneau?: number;
  jours?: number[];
  exceptions?: string[]; // Format YYYY-MM-DD
  notes?: string;
}

// Requête pour créer des créneaux individuels
export interface CreerCreneauRequest {
  typeRdvId: string;
  formulaireId: string;
  dateHeure: string;
  duree: number;
  nombreMaxRdv: number;
  description?: string;
}

// Réponse pour les créneaux disponibles
export interface CreneauDisponibleResponse {
  _id: string;
  dateHeure: string;
  duree: number;
  typeRendezVous: {
    _id: string;
    nom: string;
    duree: number;
  };
  formulaireId?: {
    _id: string;
    nom: string;
    description?: string;
  };
  statut: string;
  nombreMaxRdv: number;
  capaciteMax?: number; // Nouvelle propriété pour la capacité maximale
  placesRestantes?: number; // Nouvelle propriété pour les places restantes
  operateur: string;  // ID de l'opérateur
}
