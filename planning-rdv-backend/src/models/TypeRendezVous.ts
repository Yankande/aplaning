import mongoose, { Schema, Document } from 'mongoose';

export interface ITypeRendezVous extends Document {
  _id: string;
  nom: string;
  description?: string;
  duree: number; // en minutes
  couleur?: string;
  actif: boolean;
  prix?: number;
  options?: {
    [key: string]: any;
  };
  dateCreation: Date;
  dateModification: Date;
}

const TypeRendezVousSchema: Schema = new Schema({
  operateur: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  nom: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  duree: {
    type: Number,
    required: true,
    min: 1
  },
  couleur: {
    type: String,
    default: '#3B82F6'
  },
  actif: {
    type: Boolean,
    default: true
  },
  prix: {
    type: Number,
    min: 0
  },
  options: {
    type: Schema.Types.Mixed,
    default: {}
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateModification: {
    type: Date,
    default: Date.now
  }
});

// Middleware pour mettre à jour dateModification
TypeRendezVousSchema.pre('save', function(next) {
  this.dateModification = new Date();
  next();
});

export const TypeRendezVous = mongoose.model<ITypeRendezVous>('TypeRendezVous', TypeRendezVousSchema);
export default TypeRendezVous;