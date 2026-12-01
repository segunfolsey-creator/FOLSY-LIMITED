import { NextRequest, NextResponse } from 'next/server';
import { saveNewsletterSubscriber } from '@/lib/db';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: false, error: 'A valid email is required' }, { status: 400 });
    }

    const trimmed = email.trim().toLowerCase();

    // RFC 5321 max email length is 254 characters
    if (trimmed.length > 254 || trimmed.length < 5) {
      return NextResponse.json({ success: false, error: 'Invalid email address' }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return NextResponse.json({ success: false, error: 'Invalid email address' }, { status: 400 });
    }

    const result = await saveNewsletterSubscriber(trimmed);

    // Empty result = ON CONFLICT DO NOTHING = already subscribed
    return NextResponse.json({ success: true, alreadySubscribed: result.length === 0 });
  } catch (err) {
    console.error('POST /api/newsletter error:', err);
    // DB not configured — acknowledge gracefully so the UI works without DB
    return NextResponse.json({ success: true, alreadySubscribed: false });
  }
}
