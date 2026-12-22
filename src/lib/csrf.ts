import { NextRequest, NextResponse } from 'next/server';
import { siteConfig } from './config';

export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  
  const allowedOrigins = [
    siteConfig.url,
    'http://localhost:3005',
    'http://127.0.0.1:3005',
  ];
  
  // If origin header present, validate it
  if (origin && !allowedOrigins.includes(origin)) {
    return false;
  }
  
  // If referer present, validate it starts with allowed origin
  if (referer && !allowedOrigins.some(allowed => referer.startsWith(allowed))) {
    return false;
  }
  
  // For same-origin requests, one of these headers should be present
  if (!origin && !referer) {
    return false;
  }
  
  return true;
}

export function csrfProtection(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      if (!validateOrigin(request)) {
        return NextResponse.json(
          { error: 'Invalid origin' },
          { status: 403 }
        );
      }
    }
    return handler(request);
  };
}
