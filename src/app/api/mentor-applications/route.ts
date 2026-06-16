import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import MentorApplication from '@/lib/models/MentorApplication';
import { createMentorApplication, getMentorApplications, updateMentorApplicationStatus } from '@/lib/services/mentorService';

// GET /api/mentor-applications?status=pending|approved|rejected  (Admin use)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const applications = await getMentorApplications();
    const filtered = status
      ? applications.filter((a: any) => a.status === status)
      : applications;

    return NextResponse.json({ success: true, applications: filtered });
  } catch (error: any) {
    console.error('MentorApplications GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

// POST /api/mentor-applications  — Submit new application
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, university, program, country, linkedin, reason } = body;

    if (!name || !university || !program || !country || !linkedin || !reason) {
      return NextResponse.json({ error: 'All fields are required', success: false }, { status: 400 });
    }

    const application = await createMentorApplication({ name, university, program, country, linkedin, reason });
    return NextResponse.json({ success: true, application });
  } catch (error: any) {
    console.error('MentorApplications POST error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

// PUT /api/mentor-applications  — Approve or Reject
export async function PUT(request: Request) {
  try {
    const { applicationId, status } = await request.json();

    if (!applicationId || !status) {
      return NextResponse.json({ error: 'applicationId and status are required', success: false }, { status: 400 });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'status must be approved or rejected', success: false }, { status: 400 });
    }

    const updated = await updateMentorApplicationStatus(applicationId, status as 'approved' | 'rejected');
    return NextResponse.json({ success: true, application: updated });
  } catch (error: any) {
    console.error('MentorApplications PUT error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
