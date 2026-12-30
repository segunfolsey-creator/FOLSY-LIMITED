'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export async function signOutAction() {
  try {
    // Call better-auth sign-out API
    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    console.error('Sign out error:', error);
  }
  
  // Redirect to home page
  redirect('/');
}
