import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins';
import { createAuthMiddleware } from 'better-auth/api';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { features, siteConfig } from './config';
import { passwordResetEmail, sendEmail, welcomeEmail } from './email';
import { ipFromHeaderList } from './fraud';
import { recordFailedAttempt } from './fraud-counters';

const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

export const auth = betterAuth({
  appName: siteConfig.name,
  baseURL: process.env.BETTER_AUTH_URL ?? siteConfig.url,
  trustedOrigins: [
    'https://folsylimited.com',
    'https://www.folsylimited.com',
    'http://localhost:3005',
  ],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
      rateLimit: schema.rateLimit,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail(passwordResetEmail(user.email, url));
    },
  },
  socialProviders: features.google
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: 'select_account',
        },
      }
    : {},
  account: {
    // One person, one account: signing in with Google links to an existing
    // email/password account with the same verified email.
    accountLinking: { enabled: true, trustedProviders: ['google', 'email-password'] },
  },
  user: {
    additionalFields: {
      phone: { type: 'string', required: false, input: true },
    },
    deleteUser: { enabled: true },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 8 },
      '/sign-up/email': { window: 60, max: 5 },
      '/request-password-reset': { window: 300, max: 3 },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (adminEmail && user.email?.toLowerCase() === adminEmail) {
            return { data: { ...user, role: 'admin' } };
          }
        },
      },
    },
  },
  hooks: {
    // Feed failed password sign-ins into the shared credential-stuffing counter
    // (successful sign-ins are never recorded). Best effort: an unreachable
    // counter must never break sign-in.
    after: createAuthMiddleware(async (ctx) => {
      const c = ctx as unknown as {
        path?: string;
        headers?: Headers;
        request?: { headers?: Headers };
        context?: { returned?: unknown };
      };

      // Welcome email on successful sign-up
      if (c.path === '/sign-up/email') {
        const returned = c.context?.returned as Record<string, unknown> | null | undefined;
        const hasError =
          returned == null ||
          (typeof returned === 'object' &&
            typeof (returned as { statusCode?: unknown }).statusCode === 'number' &&
            (returned as { statusCode: number }).statusCode >= 400);
        if (!hasError) {
          const user = (returned as { user?: { email?: string; name?: string } } | undefined)?.user;
          if (user?.email) {
            sendEmail(welcomeEmail(user.email, user.name ?? user.email)).catch((e) =>
              console.error('[email] welcome email failed', e),
            );
          }
        }
        return;
      }

      // Failed login counter
      if (c.path !== '/sign-in/email') return;
      const returned = c.context?.returned;
      const failed =
        returned == null ||
        (typeof returned === 'object' && typeof (returned as { statusCode?: unknown }).statusCode === 'number' && (returned as { statusCode: number }).statusCode >= 400);
      if (!failed) return;
      const h = c.headers ?? c.request?.headers;
      const ip = h ? ipFromHeaderList({ get: (name) => h.get(name) }) : null;
      await recordFailedAttempt(ip, 'login_failed');
    }),
  },
  plugins: [admin({ defaultRole: 'customer', adminRoles: ['admin'] }), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
