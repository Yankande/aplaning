import mongoose, { Schema, Document } from 'mongoose';

export interface ICreneauReserve extends Document {
  nombreMaxRdv: number;
  operateur: mongoose.Types.ObjectId;
  typeRendezVous: mongoose.Types.ObjectId;
  plageCreneauId?: mongoose.Types.ObjectId;
  dateHeure: Date;
  duree: number;
  statut: 'DISPONIBLE' | 'RESERVE' | 'CONFIRME' | 'ANNULE' | 'TERMINE' | 'COMPLET';
  client?: mongoose.Types.ObjectId;
  informationsClient?: any; // Données du formulaire dynamique
  codeConfirmation: string;
  notes?: string;
  dateCreation: Date;
  dateModification: Date;
  formulaireId: mongoose.Types.ObjectId;
}

const creneauReserveSchema = new Schema<ICreneauReserve>({
  nombreMaxRdv: {
    type: Number,
    required: true,
    min: 1,
    default: 1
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
  plageCreneauId: {
    type: Schema.Types.ObjectId,
    ref: 'PlageCreneau',
    required: false
  },
  formulaireId: {
    type: Schema.Types.ObjectId,
    ref: 'FormulaireDynamique',
    required: true
  },
  dateHeure: {
    type: Date,
    required: true
  },
  duree: {
    type: Number,
    required: true,
    min: 15
  },
  statut: {
    type: String,
    enum: ['DISPONIBLE', 'RESERVE', 'CONFIRME', 'ANNULE', 'TERMINE', 'COMPLET'],
    default: 'DISPONIBLE'
  },
  client: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  informationsClient: {
    type: Schema.Types.Mixed
  },
  codeConfirmation: {
    type: String,
    required: true,
    unique: true
  },
  notes: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: { createdAt: 'dateCreation', updatedAt: 'dateModification' }
});

// Index pour améliorer les performances
creneauReserveSchema.index({ typeRendezVous: 1, dateHeure: 1 });
creneauReserveSchema.index({ dateHeure: 1, statut: 1 });
creneauReserveSchema.index({ client: 1, statut: 1 });
// L'index unique est déjà créé via 'unique: true' dans le schéma

// Méthode pour générer un code de confirmation
creneauReserveSchema.statics.genererCodeConfirmation = function(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const CreneauReserve = mongoose.model<ICreneauReserve>('CreneauReserve', creneauReserveSchema);
export default CreneauReserve;
