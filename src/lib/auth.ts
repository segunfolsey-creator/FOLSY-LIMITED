import { jwtVerify, SignJWT } from 'jose';
import { NextRequest } from 'next/server';

// ── Lazy secret — resolved on first use, not at module load ──────────────────
// This avoids a build-time crash when JWT_SECRET is not set.
function getSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET;
  if (!raw) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('[auth] JWT_SECRET environment variable is not set.');
    }
    // Dev/test fallback — never used in production
    return new TextEncoder().encode('dev-only-secret-not-for-production');
  }
  return new TextEncoder().encode(raw);
}

export interface AuthPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

/**
 * Mint a signed JWT. Single source of truth — used by auth/route.ts.
 */
export async function mintJWT(payload: { userId: string; email: string; isAdmin: boolean }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(getSecret());
}

/**
 * Full async JWT verification — cryptographically validates the signature.
 * Returns null if token is missing, malformed, expired, or has invalid signature.
 */
export async function verifyAuthAsync(req: NextRequest): Promise<AuthPayload | null> {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7);
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.userId || !payload.email) return null;
    return {
      userId:  payload.userId  as string,
      email:   payload.email   as string,
      isAdmin: payload.isAdmin as boolean,
    };
  } catch {
    return null;
  }
}

/**
 * Requires any authenticated user. Returns null if token missing/invalid.
 */
export async function requireAuth(req: NextRequest): Promise<AuthPayload | null> {
  return verifyAuthAsync(req);
}

/**
 * Requires admin. Returns null if not admin or token invalid.
 */
export async function verifyAdmin(req: NextRequest): Promise<AuthPayload | null> {
  const auth = await verifyAuthAsync(req);
  if (!auth?.isAdmin) return null;
  return auth;
}

/**
 * @deprecated Use verifyAuthAsync instead.
 */
export async function verifyAuth(req: NextRequest): Promise<AuthPayload | null> {
  return verifyAuthAsync(req);
}
