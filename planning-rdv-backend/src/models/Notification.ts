import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  dateCreated: Date;
  read: boolean;
  relatedTo?: string;
  userId: string; // ID de l'utilisateur concerné ou 'all' pour tous
  link?: string;
}

const NotificationSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['info', 'warning', 'success', 'error'],
    default: 'info'
  },
  dateCreated: {
    type: Date,
    default: Date.now
  },
  read: {
    type: Boolean,
    default: false
  },
  relatedTo: {
    type: String,
    enum: ['appointment', 'system', 'user', 'document', 'profile', null],
    default: null
  },
  userId: {
    type: String,
    required: true
  },
  link: {
    type: String,
    default: null
  }
});

// Ajouter des index pour améliorer les performances des requêtes
NotificationSchema.index({ userId: 1 });
NotificationSchema.index({ dateCreated: -1 }); // Pour trier par date décroissante
NotificationSchema.index({ read: 1 }); // Pour filtrer par statut de lecture

// Méthode statique pour créer une notification système pour tous les utilisateurs
NotificationSchema.statics.createSystemNotification = async function(data) {
  return this.create({
    ...data,
    userId: 'all',
    relatedTo: 'system',
    dateCreated: new Date()
  });
};

// Méthode statique pour créer une notification pour un utilisateur spécifique
NotificationSchema.statics.createUserNotification = async function(userId, data) {
  return this.create({
    ...data,
    userId,
    dateCreated: new Date()
  });
};

export default mongoose.model<INotification>('Notification', NotificationSchema);