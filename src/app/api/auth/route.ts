import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/dbConnect';
import User from '@/lib/models/User';

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin123@';

export async function POST(request: Request) {
  try {
    const { name, email, password, mode } = await request.json();
    // mode: 'login' | 'signup' | undefined (legacy)

    if (!email) {
      return NextResponse.json({ error: 'Email is required', success: false }, { status: 400 });
    }

    await dbConnect();

    /* ── ADMIN ACCOUNT ── */
    if (email.toLowerCase() === ADMIN_EMAIL) {
      if (!password || password !== ADMIN_PASSWORD) {
        return NextResponse.json({ error: 'Invalid admin password.', success: false }, { status: 401 });
      }
      // Find or create admin user (no passwordHash stored for admin — hardcoded)
      let admin = await User.findOne({ email: ADMIN_EMAIL });
      if (!admin) {
        admin = await User.create({ name: 'Admin', email: ADMIN_EMAIL });
      }
      return NextResponse.json({ success: true, user: admin });
    }

    /* ── SIGNUP MODE ── */
    if (mode === 'signup') {
      if (!name?.trim()) {
        return NextResponse.json({ error: 'Name is required', success: false }, { status: 400 });
      }
      if (!password || password.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters', success: false }, { status: 400 });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return NextResponse.json({ error: 'An account with this email already exists. Please log in.', success: false }, { status: 409 });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name: name.trim(), email, passwordHash });
      return NextResponse.json({ success: true, user });
    }

    /* ── LOGIN MODE ── */
    if (mode === 'login') {
      if (!password) {
        return NextResponse.json({ error: 'Password is required', success: false }, { status: 400 });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return NextResponse.json({ error: 'No account found with this email. Please sign up first.', success: false }, { status: 404 });
      }

      // If user has a stored password, verify it
      if (user.passwordHash) {
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
          return NextResponse.json({ error: 'Incorrect password. Please try again.', success: false }, { status: 401 });
        }
      }
      // Legacy users (no passwordHash) — let them in, prompt to set password later

      return NextResponse.json({ success: true, user });
    }

    /* ── LEGACY MODE (no mode specified — old assessment flow) ── */
    const user = await User.findOneAndUpdate(
      { email },
      { $setOnInsert: { name: name || email.split('@')[0], email } },
      { upsert: true, new: true }
    );
    return NextResponse.json({ success: true, user });

  } catch (error: any) {
    console.error('Auth API Error:', error);
    return NextResponse.json({ error: error.message || 'Server error', success: false }, { status: 500 });
  }
}
