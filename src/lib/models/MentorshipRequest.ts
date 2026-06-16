import mongoose, { Schema, Document } from 'mongoose';

export interface IMentorshipRequest extends Document {
  mentorId: mongoose.Types.ObjectId;
  studentName: string;
  studentEmail: string;
  question: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

const MentorshipRequestSchema = new Schema<IMentorshipRequest>({
  mentorId: { type: Schema.Types.ObjectId, ref: 'Mentor', required: true, index: true },
  studentName: { type: String, required: true },
  studentEmail: { type: String, required: true },
  question: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.MentorshipRequest || mongoose.model<IMentorshipRequest>('MentorshipRequest', MentorshipRequestSchema);
