import { NextResponse } from 'next/server';
import { getAssessments, createAssessment } from '@/lib/services/assessmentService';

export async function POST(request: Request) {
  try {
    const { userId, answers } = await request.json();

    if (!userId || !answers) {
      return NextResponse.json({ error: 'User ID and answers are required', success: false }, { status: 400 });
    }

    const newAssessment = await createAssessment(userId, answers);
    return NextResponse.json({ success: true, assessment: newAssessment });
  } catch (error: any) {
    console.error('Assessment POST error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required', success: false }, { status: 400 });
    }

    const assessments = await getAssessments(userId);
    return NextResponse.json({ success: true, assessments });
  } catch (error: any) {
    console.error('Assessment GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
