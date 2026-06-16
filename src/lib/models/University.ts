import mongoose, { Schema, Document } from 'mongoose';

export interface IUniversity extends Document {
  name: string;
  country: string;
  ranking: number;
  fees: string;
  acceptanceRate: string;
  program: string;
  degreeType: string;
}

const UniversitySchema = new Schema<IUniversity>({
  name: { type: String, required: true },
  country: { type: String, required: true, index: true },
  ranking: { type: Number, required: true },
  fees: { type: String, required: true },
  acceptanceRate: { type: String, required: true },
  program: { type: String, required: true },
  degreeType: { type: String, required: true, index: true }
});

export default mongoose.models.University || mongoose.model<IUniversity>('University', UniversitySchema);
