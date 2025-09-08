import mongoose, { Schema, Document } from 'mongoose';

export interface IPlageCreneau extends Document {
  operateur: mongoose.Types.ObjectId;
  typeRendezVous: mongoose.Types.ObjectId;
  formulaireId: mongoose.Types.ObjectId;
  dateDebut: Date;
  dateFin: Date;
  heureDebut: string;  // Format "HH:MM"
  heureFin: string;    // Format "HH:MM"
  dureeCreneau: number; // en minutes
  frequence: number;   // en minutes
  nombreMaxRdvParCreneau: number;
  jours: number[];    // 0-6 pour les jours de la semaine (0: dimanche, 1: lundi, ...)
  estRecurrent: boolean; // Indique si la plage est récurrente ou unique
  exceptions: Date[];  // dates exclues
  statut: 'ACTIF' | 'INACTIF';
  notes?: string;
  dateCreation: Date;
  dateModification: Date;
}

const plageCreneauSchema = new Schema<IPlageCreneau>({
  operateur: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  typeRendezVous: {
    type: Schema.Types.ObjectId,
    ref: 'TypeRendezVous',
    required: true
  },
  formulaireId: {
    type: Schema.Types.ObjectId,
    ref: 'FormulaireDynamique',
    required: true
  },
  dateDebut: {
    type: Date,
    required: true
  },
  dateFin: {
    type: Date,
    required: true
  },
  heureDebut: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: props => `${props.value} n'est pas un format d'heure valide (HH:MM)`
    }
  },
  heureFin: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: props => `${props.value} n'est pas un format d'heure valide (HH:MM)`
    }
  },
  dureeCreneau: {
    type: Number,
    required: true,
    min: 5
  },
  frequence: {
    type: Number,
    required: true,
    min: 5,
    default: function() {
      // Par défaut, la fréquence est égale à la durée
      return (this as any).dureeCreneau;
    }
  },
  nombreMaxRdvParCreneau: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  jours: {
    type: [Number],
    required: true,
    validate: {
      validator: function(v: number[]) {
        return v.every(jour => jour >= 0 && jour <= 6);
      },
      message: 'Les jours doivent être entre 0 (dimanche) et 6 (samedi)'
    }
  },
  estRecurrent: {
    type: Boolean,
    default: false, // Par défaut, une plage n'est pas récurrente
    required: true
  },
  exceptions: {
    type: [Date],
    default: []
  },
  statut: {
    type: String,
    enum: ['ACTIF', 'INACTIF'],
    default: 'ACTIF'
  },
  notes: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: { createdAt: 'dateCreation', updatedAt: 'dateModification' }
});

// Index pour améliorer les performances
plageCreneauSchema.index({ operateur: 1, dateDebut: 1, dateFin: 1 });
plageCreneauSchema.index({ typeRendezVous: 1 });
plageCreneauSchema.index({ statut: 1 });
plageCreneauSchema.index({ formulaireId: 1 });

export const PlageCreneau = mongoose.model<IPlageCreneau>('PlageCreneau', plageCreneauSchema);
export default PlageCreneau;
