# Security Audit Investigation Report
## FOLSEY LIMITED E-commerce Platform

**Date:** December 22, 2026  
**Platform:** Next.js 16 App Router with TypeScript  
**Database:** PostgreSQL (Neon) with Drizzle ORM  
**Authentication:** Better Auth v1.7.30  

---

## 1. System Architecture Overview

### 1.1 Technology Stack
- **Frontend:** React 19.3.1 + Next.js 16.5.1 (App Router)
- **Backend:** Next.js API Routes + Server Actions
- **Database:** PostgreSQL (Neon serverless) + Drizzle ORM 0.45.4
- **Authentication:** Better Auth 1.7.30 with admin plugin
- **Payment:** Flutterwave integration
- **Email:** Resend (optional, falls back to console logging)
- **File Upload:** Cloudinary (optional)
- **Validation:** Zod 4.6.7

### 1.2 Project Structure
```
src/
├── app/
│   ├── actions/          # Server Actions (business logic)
│   ├── api/              # API Routes
│   │   ├── auth/         # Better Auth handlers
│   │   ├── admin/        # Admin API endpoints
│   │   ├── payments/     # Payment callbacks
│   │   ├── webhooks/     # External webhooks
│   │   └── search/       # Search endpoints
│   └── admin/            # Admin dashboard pages
├── db/
│   ├── schema.ts         # Database schema
│   ├── client.ts         # Database connection
│   ├── seed.ts           # Seed data
│   └── migrate.ts        # Migration runner
├── lib/
│   ├── auth.ts           # Auth configuration
│   ├── session.ts        # Session helpers
│   ├── email.ts          # Email templates
│   ├── flutterwave.ts    # Payment gateway
│   └── tracking.ts       # Delivery tracking
└── server/
    ├── cart.ts           # Cart logic
    ├── catalog.ts        # Product queries
    ├── orders.ts         # Order management
    ├── admin.ts          # Admin queries
    └── delivery.ts       # Delivery tracking
```

---

## 2. Authentication & Authorization Analysis

### 2.1 Authentication System (Better Auth)
- **Email/Password Authentication:** Minimum 8 characters, max 128
- **Google OAuth:** Optional (requires GOOGLE_CLIENT_ID/SECRET)
- **Account Linking:** Enabled for same email across providers
- **Session Management:** 30-day expiry, 24-hour update window
- **Rate Limiting:** Database-backed, configurable per endpoint
- **Password Reset:** 1-hour token expiry, revokes all sessions on reset

**Key Configuration (`src/lib/auth.ts`):**
```typescript
session: {
  expiresIn: 60 * 60 * 24 * 30,  // 30 days
  updateAge: 60 * 60 * 24,        // Update daily
  cookieCache: { enabled: true, maxAge: 5 * 60 }  // 5-minute cache
}
rateLimit: {
  enabled: true,
  storage: 'database',
  window: 60,
  max: 100,
  customRules: {
    '/sign-in/email': { window: 60, max: 8 },
    '/sign-up/email': { window: 60, max: 5 },
    '/request-password-reset': { window: 300, max: 3 }
  }
}
```

### 2.2 Authorization Patterns
- **Admin Check Functions:**
  - `requireAdmin()` - Redirects non-admins to home
  - `assertAdmin()` - Throws error (for server actions)
- **User Check Functions:**
  - `requireUser(returnTo)` - Redirects to login with return URL
  - `getSession()` - Returns current session or null
- **Admin Assignment:** First user with ADMIN_EMAIL becomes admin automatically

### 2.3 Session Management
- **Storage:** Database-backed sessions
- **Cookie:** `better-auth.session_token` (httpOnly, sameSite: lax, secure in prod)
- **Visitor ID:** Separate `fl_vid` cookie for guest carts (90-day expiry)
- **Session Cache:** 5-minute server-side cache via React cache()

---

## 3. Database Schema Analysis

### 3.1 Core Tables
1. **user** - User accounts (Better Auth)
2. **session** - Active sessions
3. **account** - OAuth provider accounts
4. **verification** - Email verification tokens
5. **rateLimit** - Rate limiting records
6. **category** - Product categories
7. **product** - Product catalog
8. **productVariant** - SKUs (size/color combinations)
9. **cart** / **cartItem** - Shopping carts
10. **wishlistItem** - User wishlists
11. **order** / **orderItem** / **orderEvent** - Order system
12. **deliveryTracking** / **deliveryLocationHistory** - Delivery tracking
13. **coupon** - Discount codes
14. **review** - Product reviews
15. **sourcingRequest** / **sourcingQuote** / **sourcingMessage** - Sourcing service
16. **address** - Saved delivery addresses
17. **stockAlert** - Back-in-stock notifications
18. **newsletterSubscriber** - Newsletter emails

### 3.2 Sensitive Data Storage
- **Passwords:** Hashed by Better Auth (account.password column)
- **Payment References:** Stored as text (order.paymentReference)
- **Access Tokens:** 
  - Order access tokens (order.accessToken) - UUID for guest order viewing
  - Sourcing request tokens (sourcingRequest.accessToken) - UUID for guest access
- **OAuth Tokens:** Stored in account table (accessToken, refreshToken, idToken)
- **Personal Data:** Names, emails, phones, addresses in various tables

---

## 4. API Endpoints Inventory

### 4.1 Public API Routes
1. **`/api/auth/[...all]`** - Better Auth endpoints (GET, POST)
   - Protected by Better Auth's internal security
   - Rate limited per configuration

2. **`/api/search`** (GET)
   - No authentication required
   - Input: `q` query parameter
   - Returns: Product suggestions
   - Cache: 60s public, 300s stale-while-revalidate

3. **`/api/tracking/search`** (POST)
   - No authentication required (email validation instead)
   - Input: `trackingNumber`, `email`
   - Validates email matches order before returning data

4. **`/api/payments/flutterwave/callback`** (GET)
   - Public callback URL for payment gateway
   - Query params: `tx_ref`, `transaction_id`, `status`
   - Server-side verification via Flutterwave API

5. **`/api/webhooks/flutterwave`** (POST)
   - Webhook from Flutterwave for payment events
   - Protected by `FLUTTERWAVE_WEBHOOK_HASH` header verification

6. **`/api/webhooks/product-import`** (POST)
   - Webhook for external automation (n8n, Zapier)
   - Protected by `PRODUCT_WEBHOOK_SECRET` bearer token
   - **CRITICAL:** Default secret is 'change-this-secret-key'

### 4.2 Admin API Routes
1. **`/api/admin/bulk-products`** (POST)
   - Bulk product import endpoint
   - Protected by `requireAdmin()` check
   - Accepts JSON array of products

---

## 5. Server Actions Inventory

### 5.1 Public Actions (Customer-facing)
- **Account Management:** `src/app/actions/account.ts`
  - `saveAddress()`, `deleteAddress()`, `updateProfile()`, `changePassword()`
- **Cart Operations:** `src/app/actions/cart.ts`
  - `addToCart()`, `updateCartItem()`, `removeCartItem()`, `applyCoupon()`, `toggleWishlist()`, `requestStockAlert()`
- **Checkout:** `src/app/actions/checkout.ts`
  - `placeOrder()`, `retryPayment()`
- **Reviews:** `src/app/actions/reviews.ts`
  - `submitReview()`
- **Sourcing:** `src/app/actions/sourcing.ts`
  - `submitSourcingRequest()`
- **Newsletter:** `src/app/actions/newsletter.ts`
  - `subscribe()`
- **Order Tracking:** `src/app/actions/track.ts`
  - `trackOrder()`

### 5.2 Admin Actions
- **Catalog Management:** `src/app/actions/admin-catalog.ts`
  - `saveProduct()`, `setProductStatus()`, `cloudinarySignature()`, `saveCoupon()`, `toggleCoupon()`, `moderateReview()`
- **Order Management:** `src/app/actions/admin-orders.ts`
  - `updateOrderStatus()`
- **Sourcing Management:** `src/app/actions/admin-sourcing.ts`
  - `createQuote()`, `updateRequestStatus()`
- **Delivery Management:** `src/app/actions/delivery.ts`
  - `createTracking()`, `assignCourierAction()`, `updateLocationAction()`, `updateStatusAction()`, `geocodeAddressAction()`

---

## 6. Payment Integration Analysis

### 6.1 Flutterwave Integration
- **Flow:** Hosted checkout (Standard payment)
- **Configuration:**
  - `FLUTTERWAVE_SECRET_KEY` - API authentication
  - `FLUTTERWAVE_WEBHOOK_HASH` - Webhook verification
  - `FLUTTERWAVE_SUBACCOUNT_ID` - Settlement routing (optional)
  - `NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY` - Client-side key
- **Security Measures:**
  - Server-to-server transaction verification
  - Amount validation before marking paid
  - Transaction ID idempotency
  - Webhook hash verification

### 6.2 Payment Flow Security
1. Order created with `pending_payment` status
2. Payment link generated with `tx_ref = order.number`
3. User redirects to Flutterwave hosted page
4. After payment, redirects to `/api/payments/flutterwave/callback`
5. Server verifies transaction via API (never trusts redirect params)
6. Order marked paid only if: status=successful, currency=NGN, amount≥total
7. Webhook provides backup notification for missed callbacks

---

## 7. Input Validation Patterns

### 7.1 Validation Framework
- **Library:** Zod 4.6.7
- **Pattern:** Schema validation before database operations
- **Coverage:** All server actions use Zod schemas

### 7.2 Common Validation Rules
- **Email:** Lowercased, validated format
- **Phone:** Nigerian format regex, normalized (removes spaces/dashes)
- **Prices:** Integer (whole naira), minimum checks
- **Text Fields:** Min/max length constraints
- **Enums:** Strict enum validation for statuses
- **UUIDs:** Format validation where applicable

### 7.3 SQL Injection Prevention
- **ORM:** Drizzle ORM with parameterized queries
- **Raw SQL:** Uses `sql` tagged template with proper escaping
- **User Input:** Never concatenated directly into SQL strings
- **Search:** Text search uses parameterized `websearch_to_tsquery()` and `ILIKE` with bound parameters

---

## 8. File Upload System

### 8.1 Cloudinary Integration
- **Purpose:** Product image uploads (admin only)
- **Method:** Direct browser upload with signed parameters
- **Security:**
  - Upload signature generated server-side only
  - Requires admin authentication to get signature
  - Signature includes timestamp (prevents replay)
  - Folder restricted to `FOLSY/products`

### 8.2 Upload Flow
1. Admin requests signature via `cloudinarySignature()` action
2. Server generates SHA-1 signature with API secret
3. Browser uploads directly to Cloudinary with signature
4. Admin saves returned URL in product form

---

## 9. Email System

### 9.1 Resend Integration
- **Configuration:** `RESEND_API_KEY`, `EMAIL_FROM`
- **Fallback:** Console logging when API key not set (dev mode)
- **Templates:** HTML + text versions for all emails

### 9.2 Email Types
1. **Password Reset:** 1-hour expiry link
2. **Order Confirmation:** Order summary + payment instructions
3. **Order Status Updates:** Shipped/delivered notifications
4. **Back in Stock:** Inventory alerts

### 9.3 Email Security
- **No user-controlled content in email body** (templates only use validated data)
- **Links include access tokens for guest order viewing**
- **XSS protection via HTML escaping function `esc()`**

---

## 10. Delivery Tracking System

### 10.1 Components
- **Tracking Numbers:** Format `TRK-YYYYMMDD-XXXX`
- **Courier Assignment:** Admin assigns courier info
- **Location Updates:** GPS coordinates + address
- **Status Flow:** pending → picked_up → in_transit → out_for_delivery → delivered/failed

### 10.2 Geocoding
- **Service:** OpenStreetMap Nominatim (free, no API key)
- **Purpose:** Convert addresses to coordinates
- **Privacy:** External API call with address data

---

## 11. Environment Variables

### 11.1 Required Variables
- `BETTER_AUTH_SECRET` - Required for auth (32+ char random)
- `BETTER_AUTH_URL` - Base URL for callbacks

### 11.2 Optional Variables
- `DATABASE_URL` - Neon connection (uses local PGLite if empty)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - OAuth
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Auto-admin account
- `FLUTTERWAVE_SECRET_KEY` - Payment processing
- `FLUTTERWAVE_WEBHOOK_HASH` - Webhook security
- `FLUTTERWAVE_SUBACCOUNT_ID` - Settlement routing
- `RESEND_API_KEY` - Email sending
- `EMAIL_FROM` - Sender address
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` - Image uploads
- `PRODUCT_WEBHOOK_SECRET` - Bulk import webhook auth
- `NEXT_PUBLIC_APP_URL` - Public site URL
- `NEXT_PUBLIC_WHATSAPP_NUMBER` - Customer support
- `NEXT_PUBLIC_SUPPORT_EMAIL` - Support email

### 11.3 Secrets Management
- **Storage:** `.env.local` file (gitignored)
- **Example:** `.env.example` with placeholders
- **Access:** Server-side only via `process.env`

---

## 12. Admin Dashboard

### 12.1 Admin Routes
- `/admin` - Dashboard overview
- `/admin/products` - Product management
- `/admin/orders` - Order management
- `/admin/customers` - Customer list
- `/admin/coupons` - Discount codes
- `/admin/reviews` - Review moderation
- `/admin/deliveries` - Delivery tracking
- `/admin/sourcing` - Sourcing requests
- `/admin/bulk-import` - Bulk product import UI

### 12.2 Admin Protection
- **Layout:** `requireAdmin()` in `src/app/admin/layout.tsx`
- **Redirects:** Non-admins sent to home page
- **Actions:** Use `assertAdmin()` which throws errors
- **No middleware:** Protection at page/action level only

---

## 13. Sourcing Service

### 13.1 Purpose
Custom sourcing service for products not in catalog (clothing, electronics, vehicles, etc.)

### 13.2 Components
- **Request Form:** Public form with category, description, budget
- **Request Tracking:** Guest access via UUID token
- **Admin Dashboard:** View/quote/message on requests
- **Quote System:** Admin creates quotes with price/terms
- **Messaging:** Two-way communication between admin and customer

### 13.3 Access Control
- **Public:** Submit requests
- **Guest:** View own request via token
- **Admin:** View all, create quotes, send messages

---

## 14. Rate Limiting

### 14.1 Configuration
- **Storage:** Database (rateLimit table)
- **Default:** 100 requests per 60-second window
- **Custom Rules:**
  - Sign-in: 8/minute
  - Sign-up: 5/minute
  - Password reset: 3 per 5 minutes

### 14.2 Limitations
- **Scope:** Only Better Auth endpoints
- **Missing:** No rate limiting on other API routes or server actions
- **Bypass:** Direct server action calls not rate limited

---

## 15. CSRF Protection

### 15.1 Next.js Server Actions
- **Built-in:** Next.js verifies origin header matches host
- **Cookies:** SameSite=Lax on all cookies
- **No tokens:** Relies on Next.js framework protection

### 15.2 API Routes
- **Better Auth:** Internal CSRF protection
- **Custom Routes:** No explicit CSRF token validation
- **Webhooks:** Use secret header validation instead

---

## 16. Error Handling

### 16.1 Error Logging
- **Console.error:** Used in catch blocks
- **Sensitive Data:** May leak in error messages (needs review)
- **Stack Traces:** Exposed in development mode

### 16.2 Error Responses
- **User-facing:** Generic messages in most places
- **API Routes:** Return JSON errors with appropriate status codes
- **Server Actions:** Return error objects, not throwing

---

## 17. Third-Party Integrations

### 17.1 External API Calls
1. **Flutterwave** - Payment processing (api.flutterwave.com)
2. **OpenStreetMap Nominatim** - Geocoding (nominatim.openstreetmap.org)
3. **Cloudinary** - Image hosting (cloudinary.com)
4. **Resend** - Email delivery (resend.com)
5. **Google OAuth** - Authentication (accounts.google.com)

### 17.2 Webhook Endpoints
- **Incoming:** Flutterwave, Product Import
- **Outgoing:** None currently

---

## Subsystems Summary

| Subsystem | Entry Points | Auth Required | Validation |
|-----------|-------------|---------------|------------|
| Authentication | Better Auth API | No (self-managed) | ✅ Built-in |
| Product Catalog | Server actions | No (read), Admin (write) | ✅ Zod |
| Shopping Cart | Server actions | Optional | ✅ Zod |
| Checkout | Server action | Optional | ✅ Zod |
| Payment | API + webhooks | Verified tokens | ✅ Server verification |
| Order Management | Server actions, Admin pages | User/Admin | ✅ Zod |
| Admin Dashboard | Admin pages + actions | Admin only | ✅ requireAdmin() |
| Delivery Tracking | Admin actions + public API | Admin/Email verification | ✅ Zod |
| Sourcing Service | Server actions | Optional | ✅ Zod |
| File Uploads | Cloudinary direct | Admin signature | ✅ Signed upload |
| Email Notifications | Server-side only | N/A | ✅ Template-based |
| Webhooks | API routes | Secret headers | ⚠️ Needs review |
