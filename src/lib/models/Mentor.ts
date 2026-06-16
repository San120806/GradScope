import mongoose, { Schema, Document } from 'mongoose';

export interface IMentor extends Document {
  name: string;
  university: string;
  course: string;
  country: string;
  linkedin: string;
  bio: string;
  profileImage?: string;
  isMock: boolean;
  status: 'active' | 'inactive';
  createdAt: Date;
}

const MentorSchema = new Schema<IMentor>({
  name: { type: String, required: true },
  university: { type: String, required: true, index: true },
  course: { type: String, required: true },
  country: { type: String, required: true, index: true },
  linkedin: { type: String, required: true },
  bio: { type: String, required: true },
  profileImage: { type: String },
  isMock: { type: Boolean, required: true, default: true },
  status: { type: String, enum: ['active', 'inactive'], required: true, default: 'active', index: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Mentor || mongoose.model<IMentor>('Mentor', MentorSchema);
