import { NextResponse } from 'next/server';
import { getMentorshipRequests } from '@/lib/services/mentorService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Student email is required', success: false }, { status: 400 });
    }

    const requests = await getMentorshipRequests(email);
    return NextResponse.json({ success: true, requests });
  } catch (error: any) {
    console.error('Requests GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
