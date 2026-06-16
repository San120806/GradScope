import dbConnect from '../dbConnect';
import Assessment, { IAssessment } from '../models/Assessment';

const CAREER_PROFILES = [
  {
    name: 'Software Engineer',
    weights: { coding: 5, problemSolving: 5, analytical: 4, leadership: 2, creativity: 3 },
    maxDiff: 16
  },
  {
    name: 'Data Scientist',
    weights: { coding: 4, problemSolving: 5, analytical: 5, leadership: 2, creativity: 2 },
    maxDiff: 17
  },
  {
    name: 'Product Manager',
    weights: { coding: 2, problemSolving: 4, analytical: 3, leadership: 5, creativity: 4 },
    maxDiff: 15
  },
  {
    name: 'Business Analyst',
    weights: { coding: 1, problemSolving: 4, analytical: 5, leadership: 3, creativity: 2 },
    maxDiff: 16
  }
];

export async function getAssessments(userId: string): Promise<IAssessment[]> {
  await dbConnect();
  if (!userId) {
    throw new Error('User ID is required');
  }
  return Assessment.find({ userId }).sort({ completedAt: -1, createdAt: -1 });
}

export async function createAssessment(userId: string, answers: {
  coding: number;
  problemSolving: number;
  leadership: number;
  analytical: number;
  creativity: number;
}): Promise<IAssessment> {
  await dbConnect();
  if (!userId || !answers) {
    throw new Error('User ID and answers are required');
  }

  const { coding, problemSolving, leadership, analytical, creativity } = answers;

  const recommendations = CAREER_PROFILES.map((profile) => {
    const diff =
      Math.abs(coding - profile.weights.coding) +
      Math.abs(problemSolving - profile.weights.problemSolving) +
      Math.abs(leadership - profile.weights.leadership) +
      Math.abs(analytical - profile.weights.analytical) +
      Math.abs(creativity - profile.weights.creativity);

    const score = Math.round(100 * (1 - diff / profile.maxDiff));
    return {
      careerName: profile.name,
      score: Math.max(0, Math.min(100, score))
    };
  }).sort((a, b) => b.score - a.score);

  return Assessment.create({
    userId,
    answers,
    recommendations,
    completedAt: new Date()
  });
}
