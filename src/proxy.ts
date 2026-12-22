import { NextResponse, type NextRequest } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { rateLimiters, getClientIdentifier } from '@/lib/rate-limit';

/**
 * Optimistic gate for signed-in areas: no session cookie → send to login.
 * Pages still verify the session (and the admin role) on the server.
 * Also applies rate limiting to API and admin routes.
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Admin route protection
  if (pathname.startsWith('/admin')) {
    if (!getSessionCookie(request)) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
  }
  
  // Account route protection
  if (pathname.startsWith('/account')) {
    if (!getSessionCookie(request)) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
  }
  
  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const strictPaths = ['/api/auth', '/api/admin', '/api/webhooks', '/api/tracking/search'];
    const isStrict = strictPaths.some(path => pathname.startsWith(path));
    const limiter = isStrict ? rateLimiters.apiStrict : rateLimiters.api;
    
    if (limiter) {
      const identifier = getClientIdentifier(request);
      const { success, limit, remaining, reset } = await limiter.limit(identifier);
      
      const response = success
        ? NextResponse.next()
        : NextResponse.json(
            { error: 'Too many requests. Please try again later.' },
            { status: 429 }
          );
      
      response.headers.set('X-RateLimit-Limit', limit.toString());
      response.headers.set('X-RateLimit-Remaining', remaining.toString());
      response.headers.set('X-RateLimit-Reset', reset.toString());
      
      return response;
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/api/:path*'],
};
