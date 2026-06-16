import { NextResponse } from 'next/server';
import { getUniversities, getUniversityFilterOptions } from '@/lib/services/universityService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'filters') {
      const filters = await getUniversityFilterOptions();
      return NextResponse.json({ success: true, filters });
    }

    const search = searchParams.get('search') || undefined;
    const country = searchParams.get('country') || undefined;
    const program = searchParams.get('program') || undefined;
    const degreeType = searchParams.get('degreeType') || undefined;

    const universities = await getUniversities({ search, country, program, degreeType });
    return NextResponse.json({ success: true, universities });
  } catch (error: any) {
    console.error('Universities GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
