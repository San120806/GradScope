import mongoose, { Schema, Document } from 'mongoose';

export interface IMentorApplication extends Document {
  name: string;
  university: string;
  program: string;
  country: string;
  linkedin: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

const MentorApplicationSchema = new Schema<IMentorApplication>({
  name: { type: String, required: true },
  university: { type: String, required: true },
  program: { type: String, required: true },
  country: { type: String, required: true },
  linkedin: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', required: true },
  createdAt: { type: Date, default: Date.now }
}, { collection: 'MentorApplications' });

export default mongoose.models.MentorApplication || mongoose.model<IMentorApplication>('MentorApplication', MentorApplicationSchema);
