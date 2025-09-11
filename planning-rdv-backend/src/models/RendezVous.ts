import mongoose, { Document, Schema } from 'mongoose';

export interface IRendezVous extends Document {
  _id: string;
  client: mongoose.Types.ObjectId | string;
  operateur: mongoose.Types.ObjectId | string;
  typeRendezVous: mongoose.Types.ObjectId | string;
  creneauId?: mongoose.Types.ObjectId | string; // Référence au créneau réservé
  dateHeure: Date;
  duree: number; // en minutes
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
  dateCreation: Date;
  dateModification: Date;
}

const RendezVousSchema = new Schema<IRendezVous>({
  client: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
  creneauId: {
    type: Schema.Types.ObjectId,
    ref: 'CreneauReserve'
  },
  dateHeure: {
    type: Date,
    required: [true, 'La date et heure sont requises']
  },
  duree: {
    type: Number,
    required: [true, 'La durée est requise'],
    min: [5, 'La durée minimale est de 5 minutes']
  },
  statut: {
    type: String,
    enum: ['PLANIFIE', 'CONFIRME', 'EN_COURS', 'TERMINE', 'ANNULE', 'REPORTE'],
    default: 'PLANIFIE'
  },
  notes: {
    type: String,
    trim: true
  },
  rappelEnvoye: {
    type: Boolean,
    default: false
  },
  codeConfirmation: {
    type: String,
    unique: true,
    sparse: true
  },
  informationsClient: {
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true },
    telephone: { type: String, required: true }
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateModification: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Middleware pour mettre à jour dateModification
RendezVousSchema.pre('save', function(next) {
  this.dateModification = new Date();
  next();
});

// Index pour optimiser les requêtes
RendezVousSchema.index({ operateur: 1, dateHeure: 1 });
RendezVousSchema.index({ client: 1 });
RendezVousSchema.index({ statut: 1 });
// Note: l'index sur codeConfirmation est déjà créé par unique: true

export const RendezVous = mongoose.model<IRendezVous>('RendezVous', RendezVousSchema);
export default RendezVous;