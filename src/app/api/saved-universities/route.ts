import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import SavedUniversity from '@/lib/models/SavedUniversity';
import University from '@/lib/models/University';

// GET /api/saved-universities?userId=...
export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required', success: false }, { status: 400 });
    }

    const saved = await SavedUniversity.find({ userId })
      .populate('universityId')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, saved });
  } catch (error: any) {
    console.error('SavedUniversities GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

// POST /api/saved-universities  — { userId, universityId }
export async function POST(request: Request) {
  try {
    await dbConnect();
    const { userId, universityId } = await request.json();

    if (!userId || !universityId) {
      return NextResponse.json({ error: 'userId and universityId are required', success: false }, { status: 400 });
    }

    // Fetch the university name for denormalisation
    const university = await University.findById(universityId);
    if (!university) {
      return NextResponse.json({ error: 'University not found', success: false }, { status: 404 });
    }

    // Upsert — ignore if already saved
    const saved = await SavedUniversity.findOneAndUpdate(
      { userId, universityId },
      { userId, universityId, universityName: university.name },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, saved });
  } catch (error: any) {
    // Duplicate key is fine — already saved
    if (error.code === 11000) {
      return NextResponse.json({ success: true, message: 'Already saved' });
    }
    console.error('SavedUniversities POST error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

// DELETE /api/saved-universities?userId=...&universityId=...
export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const universityId = searchParams.get('universityId');

    if (!userId || !universityId) {
      return NextResponse.json({ error: 'userId and universityId are required', success: false }, { status: 400 });
    }

    await SavedUniversity.findOneAndDelete({ userId, universityId });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('SavedUniversities DELETE error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
