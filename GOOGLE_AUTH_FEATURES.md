# Google Authentication Features in FOLSY

## 🎯 Overview

FOLSY uses **Better Auth** with Google OAuth 2.0 integration, providing seamless authentication across the entire platform.

---

## 🔐 Authentication Features

### 1. Multiple Sign-In Methods

**Users can choose:**
- ✅ Email & Password (traditional)
- ✅ Google Sign-In (one-click)
- ✅ Account Linking (use both methods for the same account)

**Locations:**
- `/login` - Sign in page
- `/register` - Create account page
- Checkout flow (when not logged in)

---

### 2. Account Linking

**Automatic Merging:**
When a user signs in with Google using an email that already exists:
- Accounts automatically link
- All data preserved (orders, addresses, wishlist)
- Can sign in with either method going forward

**Example:**
1. User creates account: `john@gmail.com` with password
2. Later signs in with Google using `john@gmail.com`
3. → Accounts merge automatically
4. → Can now use either email/password OR Google to sign in

---

### 3. Admin Auto-Promotion

**Special Handling for Owner:**
- Email: `segunfolsey@gmail.com`
- When signs in (email OR Google) → automatically becomes admin
- Access to `/admin` dashboard
- Personalized greeting: "Good morning/afternoon/evening, Segun!"

**Security:**
- Only the configured email gets admin access
- Set in `.env.local`: `ADMIN_EMAIL=segunfolsey@gmail.com`
- Cannot be changed without server restart

---

### 4. Profile Management

**For Google-Only Accounts:**
```
Profile & Security
├── Name (editable)
├── Phone (editable)
├── Email (shown, not editable)
└── Password section: "You sign in with Google, so there's no FOLSY password to manage."
```

**For Linked Accounts (Email + Google):**
```
Profile & Security
├── Name (editable)
├── Phone (editable)
├── Email (shown, not editable)
├── Password (can change)
└── Note: "Google sign-in is also linked to this account."
```

---

### 5. Session Management

**Session Duration:**
- **Default**: 30 days (stays logged in)
- **"Keep me signed in"**: Extends to 30 days
- **Cookies**: Secure, HTTP-only, SameSite=Lax

**Multiple Sessions:**
- Same user can be logged in on multiple devices
- Sessions are independent
- Logging out on one device doesn't affect others

**Session Storage:**
- Database-backed (not just JWT)
- Can revoke sessions remotely (admin feature)
- Automatic cleanup of expired sessions

---

### 6. Security Features

**Rate Limiting:**
```
/sign-in/email     → 8 attempts per minute
/sign-up/email     → 5 attempts per minute
/forgot-password   → 3 attempts per 5 minutes
```

**Password Requirements:**
- Minimum 8 characters
- No maximum (hashed with bcrypt)
- Password reset link expires in 1 hour

**Account Security:**
- Password reset revokes all existing sessions
- Account deletion requires password confirmation
- Google-only accounts can delete immediately (OAuth trusted)

---

### 7. Error Handling

**User-Friendly Messages:**

| Scenario | Message Shown |
|----------|---------------|
| Wrong password | "That email and password don't match. Check them and try again." |
| Email already exists | "An account with this email already exists. Sign in instead, or reset your password." |
| Google cancelled | "Google sign-in didn't complete. Try again or use your email." |
| Too many attempts | "Too many attempts. Wait a minute and try again." |
| Reset link expired | "This reset link has expired or was already used. Request a new one." |

---

## 🎨 User Experience Flow

### New User Registration with Google

```
1. User clicks "Continue with Google" on /register
   ↓
2. Google popup opens
   ↓
3. User selects Google account
   ↓
4. Google asks for permissions (email, profile)
   ↓
5. User approves
   ↓
6. Redirected back to FOLSY
   ↓
7. Account created automatically
   ↓
8. Logged in immediately
   ↓
9. Welcome! User icon appears in header
```

### Existing User Sign-In

```
1. User clicks "Continue with Google" on /login
   ↓
2. Google popup opens (may auto-select if already signed in)
   ↓
3. Redirected back to FOLSY
   ↓
4. Logged in immediately
   ↓
5. Returns to previous page (or /account if no redirect)
```

### Checkout Flow for Guest Users

```
1. Guest adds items to cart
   ↓
2. Proceeds to checkout
   ↓
3. Prompted to sign in or continue as guest
   ↓
4. Clicks "Continue with Google"
   ↓
5. After Google auth, redirected back to checkout
   ↓
6. Cart items preserved
   ↓
7. Can complete purchase
```

---

## 🔧 Technical Implementation

### Authentication Flow

**Server-Side (Better Auth):**
```typescript
// src/lib/auth.ts
export const auth = betterAuth({
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: 'select_account',  // Always show account selector
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google', 'email-password'],
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Auto-promote admin email
          if (user.email === ADMIN_EMAIL) {
            return { data: { ...user, role: 'admin' } };
          }
        },
      },
    },
  },
});
```

**Client-Side (React):**
```typescript
// components/auth/auth-forms.tsx
<Button onClick={async () => {
  await authClient.signIn.social({
    provider: 'google',
    callbackURL: next,
    errorCallbackURL: '/login?error=google'
  });
}}>
  Continue with Google
</Button>
```

### Database Schema

**User Table:**
```sql
user (
  id,
  name,
  email,
  email_verified,
  phone,
  role,              -- 'customer' or 'admin'
  created_at,
  updated_at
)
```

**Account Table (Provider Links):**
```sql
account (
  id,
  user_id,
  provider_id,       -- 'google' or 'credential'
  account_id,        -- Google user ID
  access_token,
  refresh_token,
  ...
)
```

**Session Table:**
```sql
session (
  id,
  user_id,
  token,
  expires_at,
  ip_address,
  user_agent,
  ...
)
```

---

## 📊 Account States Matrix

| State | Email/Password | Google | Can Sign In With | Password Section |
|-------|----------------|--------|------------------|------------------|
| Email only | ✅ | ❌ | Email/Password | Change password |
| Google only | ❌ | ✅ | Google | "You sign in with Google..." |
| Both linked | ✅ | ✅ | Either method | Change password + note about Google |

---

## 🚀 Production Configuration

### Environment Variables

**Local Development:**
```env
NEXT_PUBLIC_APP_URL=http://localhost:3005
BETTER_AUTH_URL=http://localhost:3005
GOOGLE_CLIENT_ID=128070871983-ci52p29q7oaa1feogttpkvkmj4bmtg9i.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
ADMIN_EMAIL=segunfolsey@gmail.com
```

**Production:**
```env
NEXT_PUBLIC_APP_URL=https://folsylimited.com
BETTER_AUTH_URL=https://folsylimited.com
GOOGLE_CLIENT_ID=128070871983-ci52p29q7oaa1feogttpkvkmj4bmtg9i.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
ADMIN_EMAIL=segunfolsey@gmail.com
```

### Google Cloud Console URLs

**Authorized JavaScript Origins:**
- `http://localhost:3005` (dev)
- `https://folsylimited.com` (prod)

**Authorized Redirect URIs:**
- `http://localhost:3005/api/auth/callback/google` (dev)
- `https://folsylimited.com/api/auth/callback/google` (prod)

---

## 🎯 Benefits

**For Users:**
- ✅ One-click sign-in (no password to remember)
- ✅ Faster registration
- ✅ Automatic account linking
- ✅ Secure (delegated to Google)
- ✅ Works across devices

**For Business:**
- ✅ Higher conversion rates (less friction)
- ✅ Verified email addresses (Google validates)
- ✅ Reduced support (fewer password resets)
- ✅ Trusted authentication provider
- ✅ Professional user experience

**For Admin:**
- ✅ Automatic admin promotion for owner
- ✅ View authentication method per user
- ✅ No manual role assignment needed
- ✅ Session management built-in

---

## 📱 Mobile Experience

**On Mobile Devices:**
- Google sign-in uses native app integration (if Google app installed)
- Falls back to web OAuth if no app
- Seamless experience on iOS and Android
- Touch-optimized buttons and flows

---

## 🔒 Privacy & Compliance

**Data Collected from Google:**
- Email address (required)
- Full name (required)
- Profile picture (optional, not stored by default)

**Data Storage:**
- Stored in Neon Postgres (EU-Central-1)
- Encrypted in transit (TLS)
- Encrypted at rest (Neon default)
- GDPR compliant

**User Rights:**
- Can delete account anytime
- Can unlink Google account (keep email/password)
- Can export data (via admin or custom tool)
- Can revoke Google app access (in Google account settings)

---

## 📞 Support & Troubleshooting

**Common User Questions:**

**Q: "Can I sign in with Google if I already have an account?"**
A: Yes! Use the same email, and your accounts will link automatically.

**Q: "What if I want to stop using Google sign-in?"**
A: Set a password in your profile, then you can use email/password instead.

**Q: "Is Google sign-in secure?"**
A: Yes, it's often more secure than passwords because Google handles the authentication.

**Q: "Will FOLSY have access to my Google account?"**
A: No, we only receive your email and name. We can't access your Gmail or other Google services.

---

## ✅ Status: Ready for Testing

Google authentication is fully configured and ready to test locally. See `GOOGLE_AUTH_TESTING.md` for comprehensive test cases.
