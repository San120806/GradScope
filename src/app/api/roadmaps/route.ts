import { NextResponse } from 'next/server';
import { getRoadmaps, createRoadmap, updateRoadmapStep } from '@/lib/services/roadmapService';

export async function POST(request: Request) {
  try {
    const { userId, currentDegree, currentSkills = [], targetCareer } = await request.json();

    if (!userId || !targetCareer || !currentDegree) {
      return NextResponse.json({ error: 'User ID, current degree, and target career are required', success: false }, { status: 400 });
    }

    const newRoadmap = await createRoadmap(userId, currentDegree, currentSkills, targetCareer);
    return NextResponse.json({ success: true, roadmap: newRoadmap });
  } catch (error: any) {
    console.error('Roadmaps POST error:', error);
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

    const roadmaps = await getRoadmaps(userId);
    return NextResponse.json({ success: true, roadmaps });
  } catch (error: any) {
    console.error('Roadmaps GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { roadmapId, stepNumber, completed } = await request.json();

    if (!roadmapId || stepNumber === undefined || completed === undefined) {
      return NextResponse.json({ error: 'Roadmap ID, step number, and completed state are required', success: false }, { status: 400 });
    }

    const updatedRoadmap = await updateRoadmapStep(roadmapId, stepNumber, completed);
    if (!updatedRoadmap) {
      return NextResponse.json({ error: 'Roadmap not found', success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true, roadmap: updatedRoadmap });
  } catch (error: any) {
    console.error('Roadmaps PUT error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
