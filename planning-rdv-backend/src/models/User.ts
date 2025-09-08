import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const userSchema = new Schema<IUser>({
  abonnementActif: {
    type: Boolean,
    default: true
  },
  dateDebutAbonnement: {
    type: Date,
    required: false
  },
  dateFinAbonnement: {
    type: Date,
    required: false
  },
  essaiExpire: {
    type: Boolean,
    default: false
  },
  operateur: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: function() { return this.role === 'CLIENT'; },
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Format d\'email invalide']
  },
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  telephone: {
    type: String,
    trim: true,
    match: [/^[0-9+\-\s()]+$/, 'Format de téléphone invalide']
  },
  adresse: {
    type: String,
    trim: true
  },
  dateNaissance: {
    type: Date,
    required: false
  },
  motDePasse: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
    select: false // Ne pas inclure le mot de passe dans les requêtes par défaut
  },
  role: {
    type: String,
    enum: ['CLIENT', 'ADMIN', 'OPERATEUR'],
    default: 'CLIENT'
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dernierLogin: {
    type: Date
  },
  actif: {
    type: Boolean,
    default: true
  },
  emailVerifie: {
    type: Boolean,
    default: false
  },
  tokenVerificationEmail: {
    type: String,
    select: false
  },
  tokenResetMotDePasse: {
    type: String,
    select: false
  },
  dateExpirationTokenReset: {
    type: Date,
    select: false
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
// Note: l'index sur email est déjà créé par unique: true
userSchema.index({ role: 1 });
userSchema.index({ actif: 1 });

// Middleware pour hasher le mot de passe avant la sauvegarde
userSchema.pre('save', async function(next) {
  // Si le mot de passe n'est pas modifié, continuer
  if (!this.isModified('motDePasse')) {
    return next();
  }

  try {
    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(12);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparerMotDePasse = async function(motDePasseCandidat: string): Promise<boolean> {
  return bcrypt.compare(motDePasseCandidat, this.motDePasse);
};

// Méthode pour obtenir le nom complet
userSchema.methods.getNomComplet = function(): string {
  return `${this.prenom} ${this.nom}`;
};

// Méthode pour vérifier si l'utilisateur est admin
userSchema.methods.estAdmin = function(): boolean {
  return this.role === 'ADMIN';
};

// Méthode pour vérifier si l'utilisateur peut gérer les RDV
userSchema.methods.peutGererRdv = function(): boolean {
  return ['ADMIN', 'OPERATEUR'].includes(this.role);
};

// Middleware pour mettre à jour dernierLogin
userSchema.methods.mettreAJourDernierLogin = function() {
  this.dernierLogin = new Date();
  return this.save();
};

const User = mongoose.model<IUser>('User', userSchema);

export default User;
