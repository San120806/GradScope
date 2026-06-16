import mongoose, { Schema, Document } from 'mongoose';

export interface IRoadmapStep {
  stepNumber: number;
  title: string;
  description: string;
  completed: boolean;
}

export interface IRoadmap extends Document {
  userId: mongoose.Types.ObjectId;
  targetCareer: string;
  currentDegree: string;
  currentSkills: string[];
  steps: IRoadmapStep[];
  createdAt: Date;
}

const RoadmapSchema = new Schema<IRoadmap>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  targetCareer: { type: String, required: true },
  currentDegree: { type: String, required: true },
  currentSkills: [{ type: String }],
  steps: [{
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    completed: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

if (mongoose.models && mongoose.models.Roadmap) {
  delete mongoose.models.Roadmap;
}

export default mongoose.models.Roadmap || mongoose.model<IRoadmap>('Roadmap', RoadmapSchema);
