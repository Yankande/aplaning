import mongoose, { Schema } from 'mongoose';

export interface IOperateur {
  _id?: string;
  nomEntreprise: string;
  typeActivite: string;
  siret?: string;
  description?: string;
  logo?: string;
  couleurPrimaire?: string;
  couleurSecondaire?: string;
  
  // Informations de contact
  adresse: {
    rue: string;
    ville: string;
    codePostal: string;
    pays: string;
  };
  telephone: string;
  email: string;
  siteWeb?: string;
  
  // Horaires d'ouverture
  horairesOuverture: {
    lundi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    mardi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    mercredi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    jeudi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    vendredi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    samedi?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
    dimanche?: { ouvert: boolean; heureOuverture?: string; heureFermeture?: string; };
  };
  
  // Configuration
  parametres: {
    dureeCreneauDefaut: number; // en minutes
    delaiAnnulationMin: number; // en heures
    confirmationAutomatique: boolean;
    notificationsSMS: boolean;
    notificationsEmail: boolean;
  };
  
  // Abonnement
  planAbonnement: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  dateFinAbonnement: Date;
  statut: 'ACTIF' | 'SUSPENDU' | 'EXPIRE';
  
  // Utilisateurs associés
  utilisateurs: mongoose.Types.ObjectId[]; // Référence vers User
  
  // Métadonnées
  dateCreation: Date;
  dateModification: Date;
  dateActivation?: Date;
  nombreRdvTotal: number;
  nombreClientsTotal: number;
}

const operateurSchema = new Schema<IOperateur>({
  nomEntreprise: {
    type: String,
    required: [true, 'Le nom de l\'entreprise est obligatoire'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  typeActivite: {
    type: String,
    required: [true, 'Le type d\'activité est obligatoire'],
    enum: [
      'MEDICAL', 'DENTAIRE', 'VETERINAIRE', 'BEAUTE', 'COIFFURE', 
      'ADMINISTRATIF', 'JURIDIQUE', 'EDUCATION', 'SPORT', 'AUTRE'
    ]
  },
  siret: {
    type: String,
    trim: true,
    match: [/^[0-9]{14}$/, 'Le SIRET doit contenir 14 chiffres']
  },
  description: {
    type: String,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  logo: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|svg)$/i.test(v);
      },
      message: 'Le logo doit être une URL valide d\'image'
    }
  },
  couleurPrimaire: {
    type: String,
    default: '#0066CC',
    match: [/^#[0-9A-F]{6}$/i, 'La couleur doit être au format hexadécimal']
  },
  couleurSecondaire: {
    type: String,
    default: '#FFFFFF',
    match: [/^#[0-9A-F]{6}$/i, 'La couleur doit être au format hexadécimal']
  },
  
  adresse: {
    rue: {
      type: String,
      required: [true, 'L\'adresse est obligatoire'],
      trim: true
    },
    ville: {
      type: String,
      required: [true, 'La ville est obligatoire'],
      trim: true
    },
    codePostal: {
      type: String,
      required: [true, 'Le code postal est obligatoire'],
      match: [/^[0-9]{5}$/, 'Le code postal doit contenir 5 chiffres']
    },
    pays: {
      type: String,
      default: 'France',
      trim: true
    }
  },
  
  telephone: {
    type: String,
    required: [true, 'Le téléphone est obligatoire'],
    match: [/^[0-9+\-\s()]+$/, 'Format de téléphone invalide']
  },
  
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Format d\'email invalide']
  },
  
  siteWeb: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: 'Le site web doit être une URL valide'
    }
  },
  
  horairesOuverture: {
    lundi: {
      ouvert: { type: Boolean, default: true },
      heureOuverture: { type: String, default: '08:00' },
      heureFermeture: { type: String, default: '18:00' }
    },
    mardi: {
      ouvert: { type: Boolean, default: true },
      heureOuverture: { type: String, default: '08:00' },
      heureFermeture: { type: String, default: '18:00' }
    },
    mercredi: {
      ouvert: { type: Boolean, default: true },
      heureOuverture: { type: String, default: '08:00' },
      heureFermeture: { type: String, default: '18:00' }
    },
    jeudi: {
      ouvert: { type: Boolean, default: true },
      heureOuverture: { type: String, default: '08:00' },
      heureFermeture: { type: String, default: '18:00' }
    },
    vendredi: {
      ouvert: { type: Boolean, default: true },
      heureOuverture: { type: String, default: '08:00' },
      heureFermeture: { type: String, default: '18:00' }
    },
    samedi: {
      ouvert: { type: Boolean, default: false },
      heureOuverture: { type: String, default: '09:00' },
      heureFermeture: { type: String, default: '16:00' }
    },
    dimanche: {
      ouvert: { type: Boolean, default: false },
      heureOuverture: { type: String },
      heureFermeture: { type: String }
    }
  },
  
  parametres: {
    dureeCreneauDefaut: {
      type: Number,
      default: 30,
      min: [15, 'La durée minimale est de 15 minutes'],
      max: [240, 'La durée maximale est de 4 heures']
    },
    delaiAnnulationMin: {
      type: Number,
      default: 24,
      min: [1, 'Le délai minimum est de 1 heure']
    },
    confirmationAutomatique: {
      type: Boolean,
      default: true
    },
    notificationsSMS: {
      type: Boolean,
      default: false
    },
    notificationsEmail: {
      type: Boolean,
      default: true
    }
  },
  
  planAbonnement: {
    type: String,
    enum: ['STARTER', 'PROFESSIONAL', 'ENTERPRISE'],
    default: 'STARTER'
  },
  
  dateFinAbonnement: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 jours
  },
  
  statut: {
    type: String,
    enum: ['ACTIF', 'SUSPENDU', 'EXPIRE'],
    default: 'ACTIF'
  },
  
  utilisateurs: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  dateCreation: {
    type: Date,
    default: Date.now
  },
  
  dateModification: {
    type: Date,
    default: Date.now
  },
  
  dateActivation: {
    type: Date
  },
  
  nombreRdvTotal: {
    type: Number,
    default: 0,
    min: 0
  },
  
  nombreClientsTotal: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: { createdAt: 'dateCreation', updatedAt: 'dateModification' }
});

// Index pour optimiser les recherches
operateurSchema.index({ email: 1 });
operateurSchema.index({ siret: 1 });
operateurSchema.index({ statut: 1 });
operateurSchema.index({ planAbonnement: 1 });
operateurSchema.index({ dateFinAbonnement: 1 });

// Middleware pre-save pour mettre à jour la date de modification
operateurSchema.pre('save', function(next) {
  this.dateModification = new Date();
  next();
});

// Méthodes d'instance
operateurSchema.methods.estActif = function(): boolean {
  return this.statut === 'ACTIF' && this.dateFinAbonnement > new Date();
};

operateurSchema.methods.joursRestants = function(): number {
  const maintenant = new Date();
  const diffTime = this.dateFinAbonnement.getTime() - maintenant.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const Operateur = mongoose.model<IOperateur>('Operateur', operateurSchema);
export default Operateur;
