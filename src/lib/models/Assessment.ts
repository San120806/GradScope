import mongoose, { Schema, Document } from 'mongoose';

export interface IAssessment extends Document {
  userId: mongoose.Types.ObjectId;
  answers: {
    coding: number;
    problemSolving: number;
    leadership: number;
    analytical: number;
    creativity: number;
  };
  recommendations: Array<{
    careerName: string;
    score: number;
  }>;
  createdAt: Date;
  completedAt: Date;
}

const AssessmentSchema = new Schema<IAssessment>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  answers: {
    coding: { type: Number, required: true },
    problemSolving: { type: Number, required: true },
    leadership: { type: Number, required: true },
    analytical: { type: Number, required: true },
    creativity: { type: Number, required: true }
  },
  recommendations: [{
    careerName: { type: String, required: true },
    score: { type: Number, required: true }
  }],
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: Date.now }
});

export default mongoose.models.Assessment || mongoose.model<IAssessment>('Assessment', AssessmentSchema);
