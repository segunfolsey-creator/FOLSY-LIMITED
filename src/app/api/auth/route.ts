import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserByEmail, createUser } from '@/lib/db';
import sql from '@/lib/db';
// Import JWT utilities from the single source of truth — never define JWT_SECRET twice
import { mintJWT, verifyAuthAsync } from '@/lib/auth';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();

let _adminHashCache: string | null = null;
async function getAdminHash(): Promise<string> {
  if (_adminHashCache) return _adminHashCache;
  const raw = process.env.ADMIN_PASSWORD || '';
  if (!raw) throw new Error('ADMIN_PASSWORD env var is not set');
  _adminHashCache = await bcrypt.hash(raw, 10);
  return _adminHashCache;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    // ── Google Sign-In ─────────────────────────────────────────────────────
    if (action === 'google') {
      const { credential } = body;
      if (!credential || typeof credential !== 'string') {
        return NextResponse.json({ success: false, error: 'Google credential is required' }, { status: 400 });
      }

      let emailLower = '';
      let fullName   = '';

      try {
        const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${credential}` },
        });
        if (infoRes.ok) {
          const info = await infoRes.json();
          if (info.email) {
            emailLower = info.email.toLowerCase().trim();
            fullName   = info.name || emailLower.split('@')[0];
          }
        }
      } catch { /* fall through */ }

      if (!emailLower) {
        return NextResponse.json({ success: false, error: 'Could not verify Google identity. Please try again.' }, { status: 401 });
      }
      if (ADMIN_EMAIL && emailLower === ADMIN_EMAIL) {
        return NextResponse.json({ success: false, error: 'This email cannot be used for Google sign-in.' }, { status: 400 });
      }

      try {
        let user = await getUserByEmail(emailLower);
        if (!user) {
          const userId = `google-${Date.now()}`;
          await createUser({ id: userId, fullName, email: emailLower });
          user = await getUserByEmail(emailLower);
        }
        const token = await mintJWT({ userId: user!.id, email: emailLower, isAdmin: false });
        return NextResponse.json({
          success: true, token,
          user: { id: user!.id, fullName: user!.full_name, email: emailLower, isAdmin: false, rewardPoints: user!.reward_points ?? 50 },
        });
      } catch (err) {
        // SECURITY FIX: DB failure no longer silently creates a fake session
        console.error('[auth/google] DB error:', err);
        return NextResponse.json({ success: false, error: 'Service temporarily unavailable. Please try again.' }, { status: 503 });
      }
    }

    // ── Change Password — REQUIRES valid JWT ───────────────────────────────
    if (action === 'change-password') {
      // Verify the caller owns an active session before allowing password change
      const auth = await verifyAuthAsync(req);
      if (!auth) {
        return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
      }
      const { password, newPassword } = body;
      if (!password || !newPassword) {
        return NextResponse.json({ success: false, error: 'password and newPassword are required' }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ success: false, error: 'New password must be at least 6 characters' }, { status: 400 });
      }
      // Use email from verified token — never trust email from request body
      const emailLower = auth.email;
      try {
        const user = await getUserByEmail(emailLower);
        if (!user) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        const match = user.password ? await bcrypt.compare(password, user.password) : false;
        if (!match) return NextResponse.json({ success: false, error: 'Current password is incorrect' }, { status: 401 });
        const newHash = await bcrypt.hash(newPassword, 12);
        await sql`UPDATE users SET password = ${newHash} WHERE email = ${emailLower}`;
        return NextResponse.json({ success: true });
      } catch (err) {
        console.error('[auth/change-password] DB error:', err);
        return NextResponse.json({ success: false, error: 'Could not update password' }, { status: 500 });
      }
    }

    // ── Update Profile — REQUIRES valid JWT ────────────────────────────────
    if (action === 'update-profile') {
      const auth = await verifyAuthAsync(req);
      if (!auth) {
        return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
      }
      const { fullName, phone } = body;
      if (!fullName?.trim()) {
        return NextResponse.json({ success: false, error: 'fullName is required' }, { status: 400 });
      }
      // Use userId from verified token — never trust email from request body
      const emailLower = auth.email;
      try {
        await sql`
          UPDATE users SET full_name = ${fullName.trim()}, phone = ${phone || null}
          WHERE email = ${emailLower}
        `;
        return NextResponse.json({ success: true });
      } catch (err) {
        console.error('[auth/update-profile] DB error:', err);
        return NextResponse.json({ success: false, error: 'Could not update profile' }, { status: 500 });
      }
    }

    // ── Delete Account — REQUIRES valid JWT ────────────────────────────────
    if (action === 'delete-account') {
      const auth = await verifyAuthAsync(req);
      if (!auth) {
        return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
      }
      // Delete by userId from token — never trust email from request body
      try {
        await sql`DELETE FROM users WHERE id = ${auth.userId}`;
        return NextResponse.json({ success: true });
      } catch (err) {
        console.error('[auth/delete-account] DB error:', err);
        return NextResponse.json({ success: false, error: 'Could not delete account' }, { status: 500 });
      }
    }

    // ── Email + password routes ────────────────────────────────────────────
    const { email, password, fullName, phone } = body;

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    const emailLower = email.trim().toLowerCase();

    // ── Login ──────────────────────────────────────────────────────────────
    if (action === 'login') {
      if (ADMIN_EMAIL && emailLower === ADMIN_EMAIL) {
        const adminRaw = process.env.ADMIN_PASSWORD || '';
        const isAdmin  = adminRaw ? await bcrypt.compare(password, await getAdminHash()) : false;
        if (!isAdmin) return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
        const token = await mintJWT({ userId: 'admin', email: emailLower, isAdmin: true });
        return NextResponse.json({ success: true, token, user: { id: 'admin', fullName: 'Admin', email: emailLower, isAdmin: true, rewardPoints: 9999 } });
      }

      try {
        const user = await getUserByEmail(emailLower);
        if (!user) return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
        const match = user.password ? await bcrypt.compare(password, user.password) : false;
        if (!match) return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
        const token = await mintJWT({ userId: user.id, email: emailLower, isAdmin: false });
        return NextResponse.json({ success: true, token, user: { id: user.id, fullName: user.full_name, email: emailLower, isAdmin: false, rewardPoints: user.reward_points } });
      } catch (err) {
        // SECURITY FIX: DB failure returns 503, NOT a fake successful login
        console.error('[auth/login] DB error:', err);
        return NextResponse.json({ success: false, error: 'Service temporarily unavailable. Please try again.' }, { status: 503 });
      }
    }

    // ── Signup ─────────────────────────────────────────────────────────────
    if (action === 'signup') {
      if (!fullName?.trim()) return NextResponse.json({ success: false, error: 'Full name is required' }, { status: 400 });
      if (password.length < 6) return NextResponse.json({ success: false, error: 'Password must be at least 6 characters' }, { status: 400 });
      if (ADMIN_EMAIL && emailLower === ADMIN_EMAIL) return NextResponse.json({ success: false, error: 'This email is not available' }, { status: 400 });

      try {
        const existing = await getUserByEmail(emailLower);
        if (existing) return NextResponse.json({ success: false, error: 'Email already registered' }, { status: 400 });
        const passwordHash = await bcrypt.hash(password, 12);
        const userId = `user-${Date.now()}`;
        await createUser({ id: userId, fullName, email: emailLower, phone, passwordHash });
        const token = await mintJWT({ userId, email: emailLower, isAdmin: false });
        return NextResponse.json({ success: true, token, user: { id: userId, fullName, email: emailLower, isAdmin: false, rewardPoints: 50 } });
      } catch (err: any) {
        if (err?.message?.includes('unique') || err?.code === '23505') {
          return NextResponse.json({ success: false, error: 'Email already registered' }, { status: 400 });
        }
        // SECURITY FIX: DB failure returns 503, NOT a fake account
        console.error('[auth/signup] DB error:', err);
        return NextResponse.json({ success: false, error: 'Service temporarily unavailable. Please try again.' }, { status: 503 });
      }
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
