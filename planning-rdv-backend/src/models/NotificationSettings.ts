import mongoose, { Document, Schema } from 'mongoose';

export interface INotificationSettings extends Document {
  userId: mongoose.Types.ObjectId;
  email: boolean;
  sms: boolean;
  push: boolean;
  rappelAvant: number; // minutes avant le RDV
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSettingsSchema = new Schema<INotificationSettings>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  email: {
    type: Boolean,
    default: true
  },
  sms: {
    type: Boolean,
    default: false
  },
  push: {
    type: Boolean,
    default: true
  },
  rappelAvant: {
    type: Number,
    default: 60, // 60 minutes par défaut
    min: 5,
    max: 1440 // 24 heures maximum
  }
}, {
  timestamps: true
});

// Index pour optimiser les requêtes
NotificationSettingsSchema.index({ userId: 1 });

export const NotificationSettings = mongoose.model<INotificationSettings>('NotificationSettings', NotificationSettingsSchema);
