# FOLSY - Fashion & Lifestyle E-Commerce Platform

**Website:** https://folsylimited.com  
**Company:** FOLSEY LIMITED  
**Location:** Nigeria

---

## 🚀 Production Deployment

This is a Next.js e-commerce platform built for FOLSEY LIMITED.

### Tech Stack
- **Framework:** Next.js 15.1 (App Router)
- **Database:** PostgreSQL (Neon) with Drizzle ORM
- **Authentication:** Better Auth
- **Payments:** Flutterwave
- **Images:** Cloudinary
- **Email:** Resend
- **Hosting:** Vercel

---

## 📋 Environment Variables Required

See `.env.vercel.example` for all required environment variables.

**Critical Variables:**
- `DATABASE_URL` - PostgreSQL connection string (required)
- `BETTER_AUTH_SECRET` - 32+ character random string (required)
- `BETTER_AUTH_URL` - Your production domain (required)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `NEXT_PUBLIC_CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

**Optional Variables:**
- `RESEND_API_KEY` - For email notifications
- `PAYSTACK_SECRET_KEY` - For payment processing
- `PRODUCT_WEBHOOK_SECRET` - For bulk import webhook

---

## 🔒 Security Features

✅ Rate limiting on all API routes  
✅ CSRF protection  
✅ XSS prevention  
✅ SQL injection protection  
✅ Secure session management  
✅ Admin route protection  

**Security Rating:** B+ (Penetration tested)

See `SECURITY-FIXES-DEPLOYED.md` for details.

---

## 📦 Installation

```bash
# Install dependencies
npm install

# Setup database
npm run db:push

# Run development server
npm run dev
```

---

## 🌐 Deployment to Vercel

See `VERCEL-DEPLOYMENT-GUIDE.md` for complete step-by-step instructions.

---

## 📧 Contact

For business inquiries: info@folsylimited.com

---

## 📄 License

Proprietary - FOLSEY LIMITED © 2026
