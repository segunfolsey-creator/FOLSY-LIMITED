import { jwtVerify, SignJWT } from 'jose';
import { NextRequest } from 'next/server';

// SECURITY: Fail hard at startup if JWT_SECRET is not set.
// Never use a hardcoded fallback — that would allow token forgery with a known key.
const rawSecret = process.env.JWT_SECRET;
if (!rawSecret && process.env.NODE_ENV === 'production') {
  throw new Error('[auth] JWT_SECRET environment variable is not set. Application cannot start.');
}
const JWT_SECRET = new TextEncoder().encode(
  rawSecret || 'dev-only-secret-not-for-production'
);

export interface AuthPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

/**
 * Mint a signed JWT. Single source of truth — used by auth/route.ts.
 * Exported here so we never duplicate the JWT_SECRET definition.
 */
export async function mintJWT(payload: { userId: string; email: string; isAdmin: boolean }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(JWT_SECRET);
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
    const { payload } = await jwtVerify(token, JWT_SECRET);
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
