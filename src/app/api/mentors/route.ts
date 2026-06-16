import { NextResponse } from 'next/server';
import { 
  getMentors, 
  getMentorFilterOptions, 
  createMentorshipRequest,
  createMentorAdmin,
  updateMentorAdmin,
  deleteMentorAdmin
} from '@/lib/services/mentorService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'filters') {
      const filters = await getMentorFilterOptions();
      return NextResponse.json({ success: true, filters });
    }

    const country = searchParams.get('country') || undefined;
    const university = searchParams.get('university') || undefined;
    const adminMode = searchParams.get('admin') === 'true';

    const mentors = await getMentors({ 
      country, 
      university, 
      includeInactive: adminMode 
    });
    
    return NextResponse.json({ success: true, mentors });
  } catch (error: any) {
    console.error('Mentors GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Check if it's a student connection request or an admin CRUD create
    if (body.studentName || body.studentEmail || body.message || body.question) {
      const { mentorId, studentName, studentEmail, message, question } = body;
      const finalQuestion = question || message;
      
      if (!mentorId || !studentName || !studentEmail || !finalQuestion) {
        return NextResponse.json({ error: 'All fields are required', success: false }, { status: 400 });
      }

      const newRequest = await createMentorshipRequest(mentorId, studentName, studentEmail, finalQuestion);
      return NextResponse.json({ success: true, request: newRequest });
    } else {
      // Admin CRUD Create
      const newMentor = await createMentorAdmin(body);
      return NextResponse.json({ success: true, mentor: newMentor });
    }
  } catch (error: any) {
    console.error('Mentors POST error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { mentorId, ...mentorDetails } = await request.json();

    if (!mentorId) {
      return NextResponse.json({ error: 'Mentor ID is required for update', success: false }, { status: 400 });
    }

    const updatedMentor = await updateMentorAdmin(mentorId, mentorDetails);
    if (!updatedMentor) {
      return NextResponse.json({ error: 'Mentor not found', success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true, mentor: updatedMentor });
  } catch (error: any) {
    console.error('Mentors PUT error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let mentorId = searchParams.get('mentorId');

    if (!mentorId) {
      // Try parsing from body
      const body = await request.json().catch(() => ({}));
      mentorId = body.mentorId;
    }

    if (!mentorId) {
      return NextResponse.json({ error: 'Mentor ID is required for deletion', success: false }, { status: 400 });
    }

    const deletedMentor = await deleteMentorAdmin(mentorId);
    if (!deletedMentor) {
      return NextResponse.json({ error: 'Mentor not found', success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true, mentor: deletedMentor });
  } catch (error: any) {
    console.error('Mentors DELETE error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
