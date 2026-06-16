import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedUniversity extends Document {
  userId: mongoose.Types.ObjectId;
  universityId: mongoose.Types.ObjectId;
  universityName: string; // Denormalised for fast dashboard display
  createdAt: Date;
}

const SavedUniversitySchema = new Schema<ISavedUniversity>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
  universityName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Prevent duplicate saves
SavedUniversitySchema.index({ userId: 1, universityId: 1 }, { unique: true });

export default mongoose.models.SavedUniversity || mongoose.model<ISavedUniversity>('SavedUniversity', SavedUniversitySchema);
