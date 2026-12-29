'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export async function signOutAction() {
  try {
    // Call better-auth sign-out API
    await auth.api.signOut({ headers: await headers() });
    
    // Clear all auth-related cookies manually as a fallback
    const jar = await cookies();
    const allCookies = jar.getAll();
    
    // Delete better-auth session cookies
    for (const cookie of allCookies) {
      if (cookie.name.includes('better-auth') || cookie.name.includes('session')) {
        jar.delete(cookie.name);
      }
    }
  } catch (error) {
    console.error('Sign out error:', error);
  }
  
  // Redirect to home page
  redirect('/');
}
