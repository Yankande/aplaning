import mongoose, { Schema, Document, Model } from 'mongoose';
import { ISharedLink } from '../types';
import crypto from 'crypto';

// Extend the ISharedLink interface with static methods
interface ISharedLinkModel extends Model<ISharedLink> {
  genererToken(): string;
}

const sharedLinkSchema = new Schema<ISharedLink>({
  operateur: {
    type: String,
    ref: 'User',
    required: true,
  },
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  actif: {
    type: Boolean,
    default: true
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateExpiration: {
    type: Date,
    required: false
  },
  utilisations: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
sharedLinkSchema.index({ operateur: 1 });
sharedLinkSchema.index({ token: 1 });
sharedLinkSchema.index({ actif: 1 });

// Méthode pour générer un token unique
sharedLinkSchema.statics.genererToken = function(): string {
  return crypto.randomBytes(16).toString('hex');
};

// Méthode pour vérifier si le lien est expiré
sharedLinkSchema.methods.estExpire = function(): boolean {
  if (!this.dateExpiration) return false;
  return new Date() > this.dateExpiration;
};

// Méthode pour incrémenter le compteur d'utilisations
sharedLinkSchema.methods.incrementerUtilisations = function(): Promise<ISharedLink> {
  this.utilisations += 1;
  return this.save();
};

// Static method added to the schema
sharedLinkSchema.statics.genererToken = function(): string {
  return crypto.randomBytes(16).toString('hex');
};

const SharedLink = mongoose.model<ISharedLink, ISharedLinkModel>('SharedLink', sharedLinkSchema);

export default SharedLink;
