# Google Authentication Setup for FOLSY

## ✅ Current Status

Google OAuth credentials have been added to the project:
- **Client ID**: `128070871983-ci52p29q7oaa1feogttpkvkmj4bmtg9i.apps.googleusercontent.com`
- **Client Secret**: Configured ✓
- **Dev Server**: Restarted with new credentials ✓

## 🔧 Google Cloud Console Configuration

### Required Redirect URIs (Add both in Google Cloud Console)

1. **For Local Development:**
   ```
   http://localhost:3005/api/auth/callback/google
   ```

2. **For Production (after deployment):**
   ```
   https://folsylimited.com/api/auth/callback/google
   ```

### How to Add Redirect URIs:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Click on your OAuth 2.0 Client ID: `128070871983-...`
4. Under **Authorized redirect URIs**, click **+ ADD URI**
5. Add the redirect URI exactly as shown above
6. Click **Save**

### Important Notes:

- The redirect URI must match **exactly** (including protocol, port, and path)
- For local testing, use `http://localhost:3005/api/auth/callback/google`
- For production, use `https://folsylimited.com/api/auth/callback/google`
- No trailing slashes!

## 🧪 Testing Google Sign-In

### Local Testing (Right Now):

1. Make sure the dev server is running: `http://localhost:3005`
2. Go to: `http://localhost:3005/login`
3. Click **"Continue with Google"**
4. Sign in with your Google account
5. You should be redirected back to FOLSY and logged in

### What to Expect:

- **First time**: Creates a new FOLSY account linked to your Google email
- **Existing account**: Links your Google account to your existing FOLSY account (if emails match)
- **Segun's account**: If you sign in with `segunfolsey@gmail.com`, you'll automatically get admin access

## 🚀 Production Deployment Checklist

Before deploying to production (`https://folsylimited.com`):

1. ✅ Update `.env` on production server:
   ```env
   NEXT_PUBLIC_APP_URL=https://folsylimited.com
   BETTER_AUTH_URL=https://folsylimited.com
   GOOGLE_CLIENT_ID=128070871983-ci52p29q7oaa1feogttpkvkmj4bmtg9i.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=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
   ```

2. ✅ Add production redirect URI to Google Cloud Console:
   ```
   https://folsylimited.com/api/auth/callback/google
   ```

3. ✅ Update OAuth Consent Screen:
   - **Authorized domains**: Add `folsylimited.com`
   - **Privacy Policy URL**: `https://folsylimited.com/privacy`
   - **Terms of Service URL**: `https://folsylimited.com/terms`

4. ✅ Update Authorized JavaScript Origins:
   - Add: `https://folsylimited.com`

## 🔐 Security Notes

- **Client Secret** is sensitive - never commit it to version control
- The `.env.local` file is in `.gitignore` ✓
- Keep your Google Cloud Console access secure
- Regularly review authorized users in Google Cloud Console

## 📱 OAuth Consent Screen

Your app will show:
- **App name**: FOLSY
- **User support email**: segunfolsey@gmail.com
- **Requested scopes**: 
  - Email address
  - Basic profile information

Users see: "FOLSY wants to access your Google Account" with your email visible.

## 🆘 Troubleshooting

### "redirect_uri_mismatch" error:
- Check that the redirect URI in Google Console matches exactly
- Clear browser cache and try again
- Verify you're using the correct environment (local vs production)

### "Access blocked: This app's request is invalid" error:
- Make sure OAuth consent screen is configured
- Check that the app is in "Testing" mode (for development)
- Verify the email is added as a test user (if in Testing mode)

### Google sign-in button doesn't appear:
- Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
- Restart the dev server after changing `.env.local`
- Check browser console for errors

## 📞 Support

If you encounter issues:
1. Check the dev server logs
2. Check browser console (F12)
3. Verify Google Cloud Console settings
4. Contact: segunfolsey@gmail.com
