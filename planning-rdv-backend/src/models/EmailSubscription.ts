import mongoose, { Document, Schema } from 'mongoose';

interface IEmailSubscription extends Document {
  email: string;
  date: Date;
  source: string;
  confirmed: boolean;
}

const EmailSubscriptionSchema = new Schema<IEmailSubscription>({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  source: {
    type: String,
    default: 'coming-soon-page',
  },
  confirmed: {
    type: Boolean,
    default: false,
  },
});

export default mongoose.model<IEmailSubscription>('EmailSubscription', EmailSubscriptionSchema);
