# ⚡ Quick Start: Testing Google Authentication

## 1️⃣ One-Time Google Cloud Setup (5 minutes)

### Step 1: Add Redirect URI

1. Open: [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on OAuth 2.0 Client: **128070871983-ci52p29q7oaa1feogttpkvkmj4bmtg9i.apps.googleusercontent.com**
3. Under **Authorized redirect URIs**, click **+ ADD URI**
4. Paste exactly: `http://localhost:3005/api/auth/callback/google`
5. Click **SAVE**
6. Wait 1-2 minutes for Google to propagate changes

✅ **Done!** You'll never need to do this again for local testing.

---

## 2️⃣ Start the Dev Server

```bash
cd "c:\Games\FOLSEY LIMITED\FOLSEY LIMITED"
npm run dev
```

Wait for: `✓ Ready in...` message

---

## 3️⃣ Test Google Sign-In (2 minutes)

### Quick Test:

1. Open: `http://localhost:3005/login`
2. Click **"Continue with Google"**
3. Select your Google account
4. Click **Allow** when asked for permissions
5. ✅ You should be redirected back and logged in!

### Verify It Worked:

- Look for your user icon in the top-right header (instead of "Sign in")
- Click the icon → should see "My account", "Orders", etc.
- Go to: `http://localhost:3005/account/profile`
- Should see your Google email and name

---

## 4️⃣ Test Admin Access (Segun Only)

If you sign in with **segunfolsey@gmail.com**:

1. Click user icon in header
2. Should see **"Store admin"** option
3. Click it or visit: `http://localhost:3005/admin`
4. Should see: "Good morning/afternoon/evening, Segun!"
5. ✅ Full admin access to orders, products, sourcing, etc.

---

## 🐛 Troubleshooting

### "redirect_uri_mismatch" error?

**Solution:**
- Check you added the EXACT URI: `http://localhost:3005/api/auth/callback/google`
- Wait 2 minutes after adding it (Google needs time to update)
- Clear browser cache and try again

### Google button not showing?

**Solution:**
1. Check `.env.local` has `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
2. Restart dev server: Press `Ctrl+C`, then run `npm run dev` again
3. Hard refresh browser: `Ctrl+F5`

### "Access blocked" error?

**Solution:**
1. Go to [OAuth Consent Screen](https://console.cloud.google.com/apis/credentials/consent)
2. Make sure your email is added as a **Test User**
3. Click **SAVE**
4. Try again

---

## ✅ Success Checklist

- [ ] Redirect URI added to Google Console
- [ ] Dev server running on localhost:3005
- [ ] Can see "Continue with Google" button on /login
- [ ] Clicking button opens Google popup
- [ ] After signing in with Google, redirected back to FOLSY
- [ ] User icon appears in header
- [ ] Can access /account page
- [ ] (If using segunfolsey@gmail.com) Can access /admin

---

## 🎉 You're Ready!

Google authentication is working. Users can now:
- Sign up with Google (instant account creation)
- Sign in with Google (one-click login)
- Link Google to existing email/password accounts

---

## 📚 More Information

- **Full Setup Guide**: `GOOGLE_AUTH_SETUP.md`
- **Complete Test Cases**: `GOOGLE_AUTH_TESTING.md`
- **Feature Details**: `GOOGLE_AUTH_FEATURES.md`
- **Main README**: `README.md`

---

## 🚀 Next Steps

1. ✅ Test Google sign-in locally
2. Buy domain: `folsylimited.com` on Namecheap
3. Deploy to production (Vercel recommended)
4. Add production redirect URI: `https://folsylimited.com/api/auth/callback/google`
5. Update environment variables on production server
6. Test on live site!

---

**Need help?** Check the troubleshooting sections in `GOOGLE_AUTH_SETUP.md` or contact: segunfolsey@gmail.com
