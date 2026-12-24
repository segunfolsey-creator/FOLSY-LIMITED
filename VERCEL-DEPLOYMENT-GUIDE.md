# 🚀 FOLSY Vercel Deployment Guide

**Domain:** folsylimited.com  
**Platform:** Vercel (Free hosting)  
**Status:** Ready to deploy!

---

## ✅ Pre-Deployment Checklist

- [x] Domain purchased: folsylimited.com ✅
- [x] Code updated with domain
- [x] Environment variables prepared
- [ ] Build tested locally
- [ ] Vercel account created
- [ ] GitHub repository (optional but recommended)

---

## 🎯 Deployment Options

### Option A: Deploy via Vercel Website (Easiest)
Best for first deployment

### Option B: Deploy via Vercel CLI
Better for future updates

### Option C: Deploy via GitHub
Best for team collaboration

**We'll use Option A first (easiest), then set up Option C (best practice)**

---

## 📋 Option A: Deploy via Vercel Website

### Step 1: Create Vercel Account

1. **Visit Vercel**
   - Go to: https://vercel.com/signup
   - Click "Continue with GitHub" (recommended)
   - Or "Continue with GitLab" or "Continue with Email"

2. **Sign Up with GitHub** (Recommended)
   - Click "Continue with GitHub"
   - Authorize Vercel access
   - Use email: segunfolsey@gmail.com

3. **Or Sign Up with Email**
   - Enter: segunfolsey@gmail.com
   - Create password
   - Verify email

---

### Step 2: Prepare Your Code for Deployment

**In VS Code terminal, run:**

```powershell
# 1. Test build locally
npm run build

# 2. If build successful, initialize git (if not already)
git init
git add .
git commit -m "Initial commit - Ready for deployment"

# 3. Create GitHub repository (we'll do this together)
```

---

### Step 3: Push to GitHub

1. **Create GitHub Repository**
   - Go to: https://github.com/new
   - Repository name: `folsy-ecommerce`
   - Description: "FOLSEY LIMITED E-commerce Platform"
   - Privacy: **Private** (recommended)
   - Click "Create repository"

2. **Push Your Code**
   ```powershell
   # Add GitHub as remote
   git remote add origin https://github.com/YOUR-USERNAME/folsy-ecommerce.git
   
   # Push code
   git branch -M main
   git push -u origin main
   ```

---

### Step 4: Import Project to Vercel

1. **Login to Vercel**
   - Go to: https://vercel.com/dashboard
   - You'll see your dashboard

2. **Import Project**
   - Click "Add New..." button
   - Select "Project"
   - Click "Import Git Repository"

3. **Connect GitHub**
   - If not connected, click "Connect GitHub Account"
   - Authorize Vercel
   - Select your repository: `folsy-ecommerce`

4. **Configure Project**
   ```
   Project Name: folsy
   Framework Preset: Next.js (auto-detected)
   Root Directory: ./
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   ```

5. **Add Environment Variables**
   
   Click "Environment Variables" and add these:

   **Required:**
   ```
   NEXT_PUBLIC_APP_URL = https://folsylimited.com
   DATABASE_URL = file:./data.db
   BETTER_AUTH_SECRET = [Generate: openssl rand -base64 32]
   ```

   **Cloudinary (Already have):**
   ```
   CLOUDINARY_CLOUD_NAME = xdh8obr8
   CLOUDINARY_API_KEY = 546934184947857
   CLOUDINARY_API_SECRET = aSpwejNSJWZT6YKl8QqcKVNLyC0
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = xdh8obr8
   ```

   **Email (If you have Resend API key):**
   ```
   RESEND_API_KEY = [Your Resend key]
   EMAIL_FROM = FOLSY <noreply@folsylimited.com>
   ```

   **Payment (If configured):**
   ```
   FLUTTERWAVE_SECRET_KEY = [Your key]
   NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY = [Your public key]
   FLUTTERWAVE_ENCRYPTION_KEY = [Your encryption key]
   ```

6. **Deploy!**
   - Click "Deploy"
   - Wait 2-5 minutes
   - Vercel will build and deploy your site

---

### Step 5: Get Your Vercel Domain

After deployment completes:

1. **You'll get a Vercel domain:**
   - Format: `folsy.vercel.app`
   - Or: `folsy-username.vercel.app`
   - This is your temporary URL

2. **Test Your Site:**
   - Click the generated URL
   - Verify site loads correctly
   - Test a few pages
   - Check if everything works

---

### Step 6: Connect Your Custom Domain

1. **In Vercel Dashboard:**
   - Go to your project
   - Click "Settings" → "Domains"
   - Click "Add" button

2. **Add Your Domain:**
   ```
   Domain: folsylimited.com
   ```
   - Click "Add"

3. **Add WWW Subdomain:**
   ```
   Domain: www.folsylimited.com
   ```
   - Click "Add"
   - Set to redirect to folsylimited.com

4. **Vercel Will Show DNS Records:**
   
   You'll see something like:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

   **OR (Recommended):**
   ```
   Nameservers:
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```

---

### Step 7: Configure DNS in WhoGoHost

**Now go back to WhoGoHost:**

#### Method A: Use Vercel Nameservers (Easiest)

1. **In WhoGoHost Client Area:**
   - Click on domain: folsylimited.com
   - Find "Nameservers" section
   - Click "Change Nameservers"

2. **Replace with:**
   ```
   Nameserver 1: ns1.vercel-dns.com
   Nameserver 2: ns2.vercel-dns.com
   ```

3. **Save Changes**

#### Method B: Use Custom DNS Records

1. **In WhoGoHost Client Area:**
   - Click "Manage DNS" for folsylimited.com
   - Add/Edit records:

2. **Add A Record:**
   ```
   Type: A
   Host: @ (or leave blank)
   Points to: 76.76.21.21
   TTL: 3600 (or Auto)
   ```

3. **Add CNAME Record:**
   ```
   Type: CNAME
   Host: www
   Points to: cname.vercel-dns.com
   TTL: 3600 (or Auto)
   ```

4. **Save all records**

---

### Step 8: Wait for DNS Propagation

- **Time needed:** 1-48 hours (usually 2-6 hours)
- **Check status:** https://www.whatsmydns.net
- **Enter:** folsylimited.com

**While waiting:**
- Your Vercel URL (folsy.vercel.app) works immediately
- Use this to test everything
- Once DNS propagates, folsylimited.com will work

---

### Step 9: Enable SSL (Automatic)

Vercel automatically provides FREE SSL:
- ✅ HTTPS enabled automatically
- ✅ Certificate auto-renewed
- ✅ No configuration needed
- ✅ Green padlock in browser

**After DNS propagates:**
- Visit: https://folsylimited.com
- Should show green padlock 🔒
- Certificate issued by Let's Encrypt

---

## 🎯 Post-Deployment Checklist

### Immediate Testing

- [ ] Visit https://folsy.vercel.app (Vercel URL)
- [ ] Test homepage loads
- [ ] Test product pages
- [ ] Test cart functionality
- [ ] Test checkout process
- [ ] Test mobile responsiveness
- [ ] Test on different browsers

### After DNS Propagation

- [ ] Visit https://folsylimited.com
- [ ] Verify SSL certificate (green padlock)
- [ ] Test www.folsylimited.com redirects
- [ ] Test all pages work correctly
- [ ] Check images load from Cloudinary
- [ ] Test forms submit correctly
- [ ] Test admin panel access

### Database Setup

- [ ] Run database migrations on Vercel
- [ ] Seed initial data
- [ ] Create admin account
- [ ] Test order placement

### Configuration

- [ ] Update social media links
- [ ] Set up email notifications
- [ ] Configure payment gateway
- [ ] Test payment processing
- [ ] Set up Google Analytics (optional)

---

## 📧 Set Up Email After Deployment

### Option 1: Resend (Recommended)

1. **Sign up:**
   - Go to: https://resend.com
   - Sign up with: segunfolsey@gmail.com
   - Free: 3,000 emails/month

2. **Get API Key:**
   - Dashboard → API Keys
   - Create new key
   - Copy key

3. **Add to Vercel:**
   - Vercel Dashboard → Settings → Environment Variables
   - Add: `RESEND_API_KEY`
   - Redeploy project

4. **Verify Domain:**
   - Add DNS records for email sending
   - WhoGoHost DNS panel

### Option 2: Google Workspace

- Cost: ₦816/user/month
- Get: admin@folsylimited.com
- Professional email service

### Option 3: Zoho Mail (Free)

- Free for 5 users
- Get: admin@folsylimited.com
- Configure MX records in WhoGoHost

---

## 🔄 Future Deployments

### Every time you make changes:

```powershell
# 1. Make your changes
# 2. Test locally
npm run dev

# 3. Build and test
npm run build

# 4. Commit changes
git add .
git commit -m "Description of changes"

# 5. Push to GitHub
git push

# 6. Vercel automatically deploys! ✨
```

**That's it!** Vercel automatically deploys every time you push to GitHub.

---

## 🚨 Troubleshooting

### Build Fails on Vercel

**Check:**
1. Build works locally: `npm run build`
2. All environment variables added
3. Check build logs in Vercel dashboard

**Fix:**
- Add missing environment variables
- Fix any TypeScript errors
- Check Node version compatibility

### Domain Not Working

**Check:**
1. DNS records correct in WhoGoHost
2. Wait 24-48 hours for propagation
3. Use https://whatsmydns.net to check
4. Clear browser cache

**Fix:**
- Verify DNS records match Vercel's requirements
- Contact WhoGoHost support if needed
- Try incognito/private browsing

### SSL Not Working

**Check:**
1. DNS fully propagated
2. Using HTTPS not HTTP
3. Certificate issued (Vercel dashboard)

**Fix:**
- Wait for DNS propagation
- Vercel auto-issues certificate after DNS resolves
- Force refresh: Ctrl + Shift + R

### Database Issues

**Problem:** Vercel uses serverless - file database won't work in production

**Solution:**
You'll need to migrate to a hosted database:
- **Recommended:** Neon (PostgreSQL) - FREE tier
- **Alternative:** Supabase, PlanetScale
- We can set this up together if needed

---

## 💡 Pro Tips

### Performance

1. **Image Optimization:**
   - Already using Cloudinary ✅
   - Images load fast
   - Auto-resize and optimize

2. **Caching:**
   - Vercel edge caching enabled automatically
   - Fast global load times

3. **Analytics:**
   - Enable Vercel Analytics (free)
   - Track page views and performance

### Security

1. **Environment Variables:**
   - Never commit secrets to GitHub
   - Use Vercel environment variables
   - Different values for dev/prod

2. **Domain Security:**
   - SSL/HTTPS automatic ✅
   - Keep WhoGoHost domain locked
   - Enable 2FA on Vercel account

3. **Updates:**
   - Keep dependencies updated
   - Run `npm audit` regularly
   - Review security advisories

---

## 📞 Support Resources

### Vercel
- Docs: https://vercel.com/docs
- Support: https://vercel.com/support
- Status: https://vercel-status.com
- Community: https://github.com/vercel/vercel/discussions

### WhoGoHost
- Support: +234 706 408 6116
- Email: support@whogohost.com
- Live Chat: 24/7

### DNS Checker
- Check propagation: https://whatsmydns.net
- DNS lookup: https://mxtoolbox.com

---

## ✅ You're Ready!

**What we've prepared:**
- ✅ Code updated with domain
- ✅ Environment variables file created
- ✅ Deployment guide ready
- ✅ Domain purchased and active

**Next steps:**
1. Create Vercel account
2. Push code to GitHub
3. Import to Vercel
4. Configure DNS
5. Wait for propagation
6. Launch! 🚀

---

**Let's deploy FOLSY to the world! 🌍✨**
