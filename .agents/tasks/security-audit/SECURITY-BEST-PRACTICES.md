# Security Best Practices & Maintenance Guide
## FOLSEY LIMITED E-Commerce Platform

**Version:** 2.0  
**Date:** December 2024  
**Purpose:** Operational security guide for development and maintenance teams

---

## Table of Contents

1. [Security Measures Implemented](#security-measures-implemented)
2. [Development Security Guidelines](#development-security-guidelines)
3. [Deployment Security](#deployment-security)
4. [Maintenance Procedures](#maintenance-procedures)
5. [Security Monitoring](#security-monitoring)
6. [Incident Response](#incident-response)
7. [Security Update Process](#security-update-process)
8. [Team Training Requirements](#team-training-requirements)

---

## 1. Security Measures Implemented

### 1.1 Authentication & Authorization

#### Better Auth Framework
The platform uses Better Auth, a modern authentication library providing:

```typescript
// Configuration: src/lib/auth.ts
export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    customRules: {
      '/sign-in/email': { window: 60, max: 8 },
      '/sign-up/email': { window: 60, max: 5 },
      '/request-password-reset': { window: 300, max: 3 },
    },
  },
});
```

**Key Features:**
- ✅ Bcrypt/Argon2 password hashing
- ✅ Session management with database storage
- ✅ Built-in rate limiting
- ✅ OAuth integration (Google)
- ✅ Email verification
- ✅ Password reset with expiring tokens

**Maintenance:**
- Review Better Auth updates monthly
- Monitor authentication logs weekly
- Review rate limit thresholds quarterly
- Update OAuth credentials when needed

---

### 1.2 Input Validation & Sanitization

#### Zod Schema Validation
All user inputs validated with Zod before processing:

```typescript
// Example: src/app/actions/account.ts
const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim()
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .refine((v) => /^(\+?234|0)[789][01]\d{8}$/.test(v)),
  line1: z.string().trim().min(4).max(160),
  state: z.enum(NIGERIAN_STATES),
});
```

**Validation Layers:**
1. **Type Validation:** Ensure correct data types
2. **Length Validation:** Min/max character limits
3. **Format Validation:** Regex patterns for emails, phones, etc.
4. **Transform Validation:** Sanitize and normalize data
5. **Business Logic Validation:** Custom rules

**Best Practices:**
- ✅ Always validate on server-side (client validation is UX only)
- ✅ Reject invalid input, don't silently fix it
- ✅ Use whitelist validation where possible
- ✅ Apply length limits to prevent DoS
- ✅ Transform inputs to canonical form

---

#### DOMPurify HTML Sanitization
All user-generated HTML stripped:

```typescript
// Configuration: src/app/actions/admin-catalog.ts
import DOMPurify from 'isomorphic-dompurify';

function stripHtml(text: string): string {
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
}

// Applied in schemas
name: z.string().trim().min(2).max(120).transform(stripHtml)
```

**Protection Against:**
- XSS attacks
- Script injection
- Event handler injection
- Style injection
- iframe injection

**Maintenance:**
- Keep DOMPurify updated
- Review sanitization rules quarterly
- Test with OWASP XSS payloads
- Monitor for sanitization bypasses

---

### 1.3 SQL Injection Prevention

#### Drizzle ORM with Parameterized Queries
All database operations use type-safe ORM:

```typescript
// Safe: Parameterized query
await db.select()
  .from(order)
  .where(and(
    eq(order.userId, userId),
    eq(order.status, 'confirmed')
  ));

// Safe: SQL template with escaping
where(sql`${product.name} ILIKE ${'%' + term + '%'}`)

// Wildcard escaping for LIKE queries
function escapeLikeWildcards(input: string): string {
  return input.replace(/[%_\\]/g, '\\$&');
}
```

**Protection Mechanisms:**
- ✅ Parameterized queries via ORM
- ✅ Type-safe query builder
- ✅ No string concatenation in SQL
- ✅ Wildcard character escaping
- ✅ Input validation before queries

**Maintenance:**
- Never use raw SQL with user input
- Review all database queries in PRs
- Use ORM query methods exclusively
- Test with SQL injection payloads
- Monitor query logs for anomalies

---

### 1.4 CSRF Protection

#### Origin & Referer Validation
All state-changing requests validated:

```typescript
// Implementation: src/lib/csrf.ts
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  
  const allowedOrigins = [
    siteConfig.url,
    'http://localhost:3005',
    'http://127.0.0.1:3005',
  ];
  
  if (origin && !allowedOrigins.includes(origin)) return false;
  if (referer && !allowedOrigins.some(allowed => referer.startsWith(allowed))) return false;
  
  return true;
}
```

**Protection Layers:**
1. **Origin Header Validation:** Check request origin
2. **Referer Header Validation:** Verify request source
3. **SameSite Cookies:** Lax setting prevents most CSRF
4. **Next.js Server Actions:** Built-in CSRF tokens

**Maintenance:**
- Update allowed origins when deploying to new domains
- Review CSRF validation logs
- Test cross-origin requests
- Ensure SameSite cookies enabled

---

### 1.5 Rate Limiting

#### Upstash Redis Rate Limiting
Multi-tier rate limiting implemented:

```typescript
// Configuration: src/lib/rate-limit.ts
export const rateLimiters = {
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1 m'),
    analytics: true,
  }),
  
  apiStrict: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 m'),
    analytics: true,
  }),
};

// Applied in middleware: src/proxy.ts
const strictPaths = ['/api/auth', '/api/admin', '/api/webhooks'];
const isStrict = strictPaths.some(path => pathname.startsWith(path));
const limiter = isStrict ? rateLimiters.apiStrict : rateLimiters.api;

const { success, limit, remaining, reset } = await limiter.limit(identifier);
if (!success) return 429;
```

**Rate Limit Tiers:**
- **General API:** 100 requests/minute
- **Strict API (auth, admin):** 10 requests/minute
- **Sign-in:** 8 attempts/60 seconds
- **Sign-up:** 5 attempts/60 seconds
- **Password Reset:** 3 attempts/5 minutes

**Maintenance:**
- Monitor rate limit trigger rates
- Adjust thresholds based on legitimate traffic
- Review IP blocking logs
- Implement Redis failover monitoring
- Consider CDN-level rate limiting

---

### 1.6 Session Security

#### Secure Cookie Configuration
Sessions stored with maximum security:

```typescript
// Better Auth configuration
session: {
  expiresIn: 60 * 60 * 24 * 30,      // 30 days
  updateAge: 60 * 60 * 24,            // Update daily
  cookieCache: { 
    enabled: true, 
    maxAge: 5 * 60                     // 5 min cache
  },
}

// Visitor ID cookie
httpOnly: true,          // Not accessible via JavaScript
sameSite: 'lax',        // CSRF protection
secure: NODE_ENV === 'production',  // HTTPS only in production
path: '/',
maxAge: 60 * 60 * 24 * 90,  // 90 days
```

**Security Features:**
- ✅ HttpOnly prevents XSS cookie theft
- ✅ Secure flag enforces HTTPS
- ✅ SameSite prevents CSRF
- ✅ Path restriction limits scope
- ✅ Expiration time limits exposure
- ✅ Cryptographically random tokens

**Maintenance:**
- Review session duration quarterly
- Monitor session table growth
- Implement session cleanup job
- Test session security regularly
- Rotate session secrets annually

---

### 1.7 Business Logic Security

#### Atomic Transactions
Critical operations use database transactions:

```typescript
// Stock reservation example: src/app/actions/checkout.ts
await db.transaction(async (tx) => {
  // 1. Reserve stock atomically
  for (const item of items) {
    const updated = await tx
      .update(productVariant)
      .set({ stock: sql`${productVariant.stock} - ${item.quantity}` })
      .where(and(
        eq(productVariant.id, item.variantId),
        gte(productVariant.stock, item.quantity)  // Only if available
      ))
      .returning({ id: productVariant.id });
      
    if (!updated.length) throw new Error(`STOCK:${item.name}`);
  }
  
  // 2. Create order
  await tx.insert(order).values({ ... });
  
  // 3. Update counters
  await tx.update(coupon)
    .set({ redemptions: sql`${coupon.redemptions} + 1` })
    .where(eq(coupon.code, code));
});
```

**Transaction Guarantees:**
- ✅ All-or-nothing execution
- ✅ Isolation from concurrent requests
- ✅ Automatic rollback on error
- ✅ Consistency maintained
- ✅ Stock cannot oversell

**Best Practices:**
- Always use transactions for multi-step operations
- Keep transactions short-lived
- Avoid external API calls in transactions
- Handle rollback gracefully
- Log transaction failures

---

### 1.8 API Security

#### Webhook Signature Verification
Payment webhooks authenticated:

```typescript
// Flutterwave webhook: src/app/api/webhooks/flutterwave/route.ts
export async function POST(req: NextRequest) {
  // 1. Content-Type validation
  const contentType = req.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 415 });
  }

  // 2. Signature verification
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!expected || req.headers.get('verif-hash') !== expected) {
    logger.warn('Webhook authentication failed');
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  // 3. Re-verify with Flutterwave API
  const tx = await verifyTransaction(transactionId);
  if (tx && tx.status === 'successful') {
    // 4. Idempotency check
    const existing = await db.query.order.findFirst({
      where: and(
        eq(order.number, orderNumber),
        eq(order.paymentStatus, 'paid'),
        eq(order.paymentReference, String(tx.id))
      ),
    });
    
    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    
    // 5. Process payment
    await markOrderPaid(orderNumber, String(tx.id), tx.amount);
  }
}
```

**Security Layers:**
1. Content-Type validation
2. Webhook secret verification
3. API re-verification
4. Idempotency checks
5. Amount validation

---

## 2. Development Security Guidelines

### 2.1 Secure Coding Standards

#### Input Handling
```typescript
// ✅ GOOD: Validate and sanitize
const schema = z.object({
  name: z.string().trim().min(2).max(80).transform(stripHtml),
  email: z.email().transform(v => v.toLowerCase()),
  quantity: z.number().int().min(1).max(10),
});

const result = schema.safeParse(input);
if (!result.success) {
  return { error: 'Invalid input', errors: result.error };
}

// ❌ BAD: Trust user input
await db.insert(user).values({
  name: req.body.name,  // No validation!
  email: req.body.email,
});
```

#### Database Queries
```typescript
// ✅ GOOD: Parameterized via ORM
await db.select()
  .from(product)
  .where(eq(product.id, productId));

// ❌ BAD: String concatenation
await db.execute(`SELECT * FROM product WHERE id = '${productId}'`);
```

#### Authentication Checks
```typescript
// ✅ GOOD: Check on every request
export async function updateProduct(id: string, data: any) {
  await assertAdmin();  // Throws if not admin
  return db.update(product).set(data).where(eq(product.id, id));
}

// ❌ BAD: No authorization check
export async function updateProduct(id: string, data: any) {
  return db.update(product).set(data).where(eq(product.id, id));
}
```

#### User Data Isolation
```typescript
// ✅ GOOD: Filter by user
await db.select()
  .from(order)
  .where(and(
    eq(order.id, orderId),
    eq(order.userId, session.user.id)  // Ensure ownership
  ));

// ❌ BAD: No ownership check
await db.select()
  .from(order)
  .where(eq(order.id, orderId));  // Any user can access any order!
```

---

### 2.2 Code Review Checklist

Before approving any pull request, verify:

**Authentication & Authorization**
- [ ] All server actions check authentication
- [ ] Admin actions call `assertAdmin()`
- [ ] User data queries include userId filter
- [ ] No authorization bypass possible

**Input Validation**
- [ ] All inputs validated with Zod schemas
- [ ] Length limits applied to all strings
- [ ] HTML stripped from user content
- [ ] File uploads validated (type, size)

**Output Encoding**
- [ ] No `dangerouslySetInnerHTML` usage
- [ ] User content sanitized with DOMPurify
- [ ] React auto-escaping not bypassed
- [ ] API responses properly encoded

**Database Security**
- [ ] All queries use Drizzle ORM
- [ ] No raw SQL with user input
- [ ] Parameterized queries only
- [ ] Wildcard characters escaped in LIKE

**Business Logic**
- [ ] Transactions used for multi-step operations
- [ ] Race conditions prevented
- [ ] Price calculations server-side
- [ ] Stock checks atomic

**Error Handling**
- [ ] No sensitive data in error messages
- [ ] Stack traces not exposed
- [ ] Errors logged server-side
- [ ] Graceful degradation implemented

**Secrets Management**
- [ ] No hardcoded credentials
- [ ] Environment variables used
- [ ] No secrets in version control
- [ ] No secrets in client-side code

---

### 2.3 Testing Requirements

#### Security Test Cases
Every feature must include:

```typescript
// Example: Authentication tests
describe('Authentication', () => {
  it('should reject weak passwords', async () => {
    const result = await signUp('user@example.com', '12345');
    expect(result.error).toBe('Password must be at least 8 characters');
  });
  
  it('should rate limit login attempts', async () => {
    for (let i = 0; i < 10; i++) {
      await signIn('user@example.com', 'wrongpassword');
    }
    const result = await signIn('user@example.com', 'wrongpassword');
    expect(result.status).toBe(429);
  });
  
  it('should require authentication for protected routes', async () => {
    const response = await fetch('/admin/products');
    expect(response.status).toBe(302);  // Redirect to login
  });
});

// Example: Authorization tests
describe('Authorization', () => {
  it('should prevent customers from accessing admin routes', async () => {
    const customerSession = await signIn('customer@example.com', 'password');
    const response = await fetch('/admin/products', {
      headers: { Cookie: customerSession.cookie }
    });
    expect(response.status).toBe(302);  // Redirect to home
  });
  
  it('should prevent users from accessing other users data', async () => {
    const user1 = await signIn('user1@example.com', 'password');
    const user2Order = await createOrder({ userId: 'user2' });
    
    const response = await fetch(`/account/orders/${user2Order.id}`, {
      headers: { Cookie: user1.cookie }
    });
    expect(response.status).toBe(404);  // Not found (not 403 to prevent enumeration)
  });
});

// Example: Input validation tests
describe('Input Validation', () => {
  it('should reject SQL injection attempts', async () => {
    const result = await searchProducts("'; DROP TABLE users; --");
    expect(result.error).toBeUndefined();
    expect(result.products).toEqual([]);  // Safe search, no SQL executed
  });
  
  it('should sanitize XSS attempts', async () => {
    const result = await createProduct({
      name: '<script>alert("XSS")</script>Product'
    });
    expect(result.name).not.toContain('<script>');
    expect(result.name).toBe('Product');
  });
  
  it('should enforce length limits', async () => {
    const longString = 'a'.repeat(1000);
    const result = await updateProfile({ name: longString });
    expect(result.error).toContain('maximum');
  });
});
```

---

## 3. Deployment Security

### 3.1 Pre-Production Checklist

Before deploying to production:

**Environment Configuration**
- [ ] All environment variables set in production
- [ ] `NODE_ENV=production` configured
- [ ] Database connection uses pooled URL
- [ ] Redis (Upstash) configured for rate limiting
- [ ] BETTER_AUTH_SECRET is 32+ random characters
- [ ] BETTER_AUTH_URL set to production domain
- [ ] Email service (Resend) configured
- [ ] Payment gateway (Flutterwave) uses production keys
- [ ] Cloudinary production environment configured

**Security Settings**
- [ ] HTTPS enforced (Secure cookie flag automatic)
- [ ] Security headers configured
- [ ] CORS properly restricted
- [ ] Rate limiting active and monitored
- [ ] Error messages generic (no stack traces)
- [ ] Debug mode disabled
- [ ] Source maps disabled or protected

**Database**
- [ ] Migrations run successfully
- [ ] Seed data includes admin user
- [ ] Database backups configured
- [ ] Database connection limits appropriate
- [ ] Database user permissions restricted

**Third-Party Services**
- [ ] Flutterwave webhook URL configured
- [ ] Flutterwave webhook hash set
- [ ] Google OAuth redirect URIs whitelisted
- [ ] Resend domain verified
- [ ] Cloudinary quotas monitored

---

### 3.2 Environment Variables

#### Required Variables
```bash
# Core Application
NEXT_PUBLIC_APP_URL=https://folsy.com
NODE_ENV=production

# Database (Neon Postgres)
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require

# Authentication (Better Auth)
BETTER_AUTH_SECRET=<generate with: npx @better-auth/cli secret>
BETTER_AUTH_URL=https://folsy.com
ADMIN_EMAIL=admin@folsy.com
ADMIN_PASSWORD=<strong password for seeding>

# Google OAuth
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>

# Payments (Flutterwave)
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST-...  # Use FLWSECK-... for production
FLUTTERWAVE_WEBHOOK_HASH=<from Flutterwave dashboard>

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM="FOLSY <orders@folsy.com>"

# Images (Cloudinary)
CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your api key>
CLOUDINARY_API_SECRET=<your api secret>

# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=https://<your-redis>.upstash.io
UPSTASH_REDIS_REST_TOKEN=<your token>

# Store Contact
NEXT_PUBLIC_WHATSAPP_NUMBER=2348012345678
NEXT_PUBLIC_SUPPORT_EMAIL=support@folsy.com

# Cron Jobs
CRON_SECRET=<generate with: openssl rand -base64 32>
```

#### Security Best Practices
- ✅ Never commit `.env` files to version control
- ✅ Use strong random secrets (32+ characters)
- ✅ Rotate secrets quarterly
- ✅ Use different secrets per environment
- ✅ Restrict access to production secrets
- ✅ Monitor for secret exposure (GitHub scanning)
- ✅ Use secret management service (AWS Secrets Manager, Vercel, etc.)

---

### 3.3 Security Headers Configuration

Add to `next.config.mjs`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

**Header Explanations:**
- **X-Frame-Options:** Prevents clickjacking attacks
- **X-Content-Type-Options:** Prevents MIME sniffing
- **X-XSS-Protection:** Browser XSS filter
- **Referrer-Policy:** Controls referer information
- **Permissions-Policy:** Restricts browser features
- **Strict-Transport-Security:** Enforces HTTPS

---

## 4. Maintenance Procedures

### 4.1 Daily Tasks

**Security Monitoring**
- [ ] Review authentication logs for anomalies
- [ ] Check rate limit trigger rates
- [ ] Monitor error logs for security issues
- [ ] Verify payment webhook processing
- [ ] Check application uptime and performance

**Automated Checks**
```bash
# Check for failed logins
npm run logs:auth-failures

# Monitor rate limit triggers
npm run logs:rate-limits

# Review error logs
npm run logs:errors --since 24h
```

---

### 4.2 Weekly Tasks

**Security Review**
- [ ] Review failed authentication attempts
- [ ] Analyze rate limiting patterns
- [ ] Check for unusual order patterns
- [ ] Review admin action logs
- [ ] Verify backup integrity

**Dependency Updates**
```bash
# Check for security vulnerabilities
npm audit

# Update dependencies
npm update

# Review and apply critical patches
npm audit fix
```

---

### 4.3 Monthly Tasks

**Security Assessment**
- [ ] Review and update rate limit thresholds
- [ ] Analyze security logs for trends
- [ ] Review admin user accounts
- [ ] Check for unused/stale sessions
- [ ] Verify SSL certificate expiration
- [ ] Test backup restoration procedure

**Dependency Review**
```bash
# Full dependency audit
npm audit --audit-level=moderate

# Check for outdated packages
npm outdated

# Review Better Auth updates
npm info better-auth version
```

**Configuration Review**
- [ ] Review environment variables
- [ ] Verify security headers active
- [ ] Check CORS configuration
- [ ] Review rate limiting effectiveness
- [ ] Verify webhook configurations

---

### 4.4 Quarterly Tasks

**Comprehensive Security Review**
- [ ] Review all authentication logs
- [ ] Analyze authorization patterns
- [ ] Review and update security policies
- [ ] Update rate limit thresholds
- [ ] Review and update ADMIN_EMAIL list
- [ ] Rotate API keys and secrets
- [ ] Conduct penetration testing
- [ ] Review third-party integrations
- [ ] Update security documentation
- [ ] Security awareness training for team

**Database Maintenance**
```bash
# Cleanup old sessions
npm run db:cleanup:sessions

# Cleanup abandoned carts
npm run db:cleanup:carts

# Archive old orders
npm run db:archive:orders --older-than 2years

# Vacuum and analyze database (if self-hosted)
psql $DATABASE_URL -c "VACUUM ANALYZE;"
```

---

## 5. Security Monitoring

### 5.1 Logging Strategy

#### Security Events to Log

```typescript
// Authentication events
logger.info({ userId, ip, userAgent }, 'User logged in');
logger.warn({ email, ip }, 'Failed login attempt');
logger.info({ userId }, 'Password changed');
logger.info({ userId }, 'User logged out');

// Authorization events
logger.warn({ userId, path, action }, 'Unauthorized access attempt');
logger.info({ adminId, action, target }, 'Admin action performed');

// Payment events
logger.info({ orderId, amount, status }, 'Payment processed');
logger.warn({ orderId, error }, 'Payment failed');
logger.info({ orderId, transactionId }, 'Webhook received');

// Security events
logger.warn({ ip, endpoint }, 'Rate limit exceeded');
logger.error({ error, context }, 'Security exception');
logger.warn({ ip, payload }, 'Invalid webhook signature');
```

#### Log Analysis Queries
```bash
# Failed login attempts by IP
grep "Failed login attempt" logs/*.json | jq -r '.ip' | sort | uniq -c | sort -nr

# Rate limit violations
grep "Rate limit exceeded" logs/*.json | jq -r '.endpoint' | sort | uniq -c

# Admin actions
grep "Admin action" logs/*.json | jq '{admin: .adminId, action: .action, time: .time}'

# Payment anomalies
grep "Payment" logs/*.json | jq 'select(.status == "failed")' | jq -r '.error'
```

---

### 5.2 Monitoring Metrics

#### Key Metrics to Track

**Authentication Metrics**
- Failed login rate (should be <1% of attempts)
- Password reset requests per day
- Account creation rate
- Session duration average
- Concurrent sessions per user

**Rate Limiting Metrics**
- Rate limit trigger rate
- Most rate-limited endpoints
- Rate limit by IP address
- 429 response rate

**API Metrics**
- API response times
- API error rates
- API authentication failures
- API rate limit hits

**Business Metrics**
- Order completion rate
- Payment success rate
- Cart abandonment rate
- Average order value
- Refund rate

**Security Metrics**
- Unauthorized access attempts
- Admin login frequency
- Failed admin access attempts
- Webhook authentication failures
- Input validation failures

---

### 5.3 Alerting Rules

#### Critical Alerts (Immediate Response)
- Database connection failures
- Payment processing errors
- Webhook authentication failures
- Multiple admin access denials
- Rate limiting fully disabled (Redis down)
- SSL certificate expiration <7 days

#### High Priority Alerts (1 hour response)
- Failed login rate >5% for 10 minutes
- Payment success rate <90% for 30 minutes
- API error rate >5% for 10 minutes
- Unusual admin activity
- Multiple rate limit triggers from same IP

#### Medium Priority Alerts (24 hour response)
- Dependency vulnerability discovered
- Disk space >80% used
- Database query slow (>1s average)
- Email delivery failures
- Backup failure

#### Low Priority Alerts (Weekly review)
- Session table growth
- Cart cleanup needed
- Unused product variants
- Stale admin sessions

---

## 6. Incident Response

### 6.1 Incident Response Plan

#### Phase 1: Detection & Analysis (0-30 minutes)
1. **Identify the incident**
   - Alert triggered or user report
   - Gather initial information
   - Classify severity (Critical, High, Medium, Low)

2. **Initial assessment**
   ```bash
   # Check application health
   curl https://folsy.com/api/health
   
   # Review recent logs
   npm run logs:recent --minutes 30
   
   # Check database connectivity
   npm run db:check
   
   # Verify Redis connection
   npm run redis:check
   ```

3. **Document timeline**
   - When was incident detected?
   - What is affected?
   - How many users impacted?
   - What is the blast radius?

---

#### Phase 2: Containment (30-60 minutes)

**For Security Breaches:**
1. **Immediate actions**
   ```bash
   # Revoke compromised sessions
   npm run auth:revoke-sessions --userId <compromised-user-id>
   
   # Disable compromised admin accounts
   npm run auth:disable-user --email <compromised-admin@email.com>
   
   # Rate limit specific IPs
   npm run security:block-ip --ip <attacker-ip>
   
   # Rotate compromised secrets
   # Update in environment and restart
   export BETTER_AUTH_SECRET=<new-secret>
   npm run build && npm start
   ```

2. **Isolate affected components**
   - Disable affected features
   - Redirect traffic if needed
   - Enable maintenance mode if necessary

**For Payment Issues:**
1. **Stop payment processing**
   ```bash
   # Temporarily disable online payments
   # Set FLUTTERWAVE_SECRET_KEY to empty string in environment
   # Restart application
   ```

2. **Verify payment state**
   ```bash
   # Check pending payments
   npm run payments:check-pending
   
   # Reconcile with Flutterwave
   npm run payments:reconcile --date today
   ```

---

#### Phase 3: Eradication (1-4 hours)

1. **Identify root cause**
   - Review logs thoroughly
   - Identify vulnerability
   - Determine attack vector
   - Check for persistence mechanisms

2. **Remove threat**
   ```bash
   # Remove malicious code (if any)
   git diff HEAD~10 HEAD
   
   # Revert to known good state if needed
   git revert <bad-commit>
   
   # Apply security patches
   npm update <vulnerable-package>
   
   # Rebuild and redeploy
   npm run build
   npm run deploy
   ```

3. **Verify remediation**
   - Test vulnerability is fixed
   - Verify no backdoors remain
   - Check for similar vulnerabilities

---

#### Phase 4: Recovery (2-8 hours)

1. **Restore normal operations**
   ```bash
   # Re-enable disabled features
   # Update environment variables
   # Restart application
   npm run build && npm start
   
   # Verify functionality
   npm run test:security
   npm run test:e2e
   ```

2. **Monitor closely**
   - Watch logs for anomalies
   - Monitor error rates
   - Check user reports
   - Verify transactions processing

3. **Communication**
   - Notify affected users if needed
   - Update status page
   - Internal team notification
   - Stakeholder briefing

---

#### Phase 5: Post-Incident (1-2 weeks)

1. **Post-mortem meeting**
   - What happened?
   - How was it detected?
   - What was the response time?
   - What worked well?
   - What could be improved?

2. **Documentation**
   - Detailed incident report
   - Timeline of events
   - Root cause analysis
   - Lessons learned
   - Action items

3. **Improvements**
   - Implement fixes
   - Update security measures
   - Enhance monitoring
   - Update incident response plan
   - Train team on learnings

---

### 6.2 Incident Severity Levels

#### Critical (P0)
- **Definition:** System completely down or major security breach
- **Examples:**
  - Database compromised
  - Payment system completely broken
  - Admin accounts hacked
  - Customer data exposed
  - SQL injection actively exploited
- **Response Time:** Immediate (24/7)
- **Resolution SLA:** 4 hours

#### High (P1)
- **Definition:** Major functionality impaired or security vulnerability
- **Examples:**
  - Authentication not working
  - Checkout broken for all users
  - Payments failing >50% of time
  - Admin panel inaccessible
  - XSS vulnerability discovered
- **Response Time:** 1 hour
- **Resolution SLA:** 24 hours

#### Medium (P2)
- **Definition:** Functionality degraded or minor security issue
- **Examples:**
  - Slow page load times
  - Some payments failing
  - Non-critical feature broken
  - Rate limiting not working
  - Information disclosure vulnerability
- **Response Time:** 4 hours
- **Resolution SLA:** 3 days

#### Low (P3)
- **Definition:** Minor issue or cosmetic problem
- **Examples:**
  - UI glitch
  - Non-security bug
  - Performance optimization needed
  - Enhancement request
- **Response Time:** Next business day
- **Resolution SLA:** 2 weeks

---

### 6.3 Contact Information

```
# Security Team
Security Lead: [Name] - [Email] - [Phone]
Backup Contact: [Name] - [Email] - [Phone]

# Technical Team
CTO/Lead Developer: [Name] - [Email] - [Phone]
Database Administrator: [Name] - [Email] - [Phone]
DevOps Engineer: [Name] - [Email] - [Phone]

# Third-Party Support
Neon (Database): support@neon.tech
Upstash (Redis): support@upstash.com
Flutterwave: developers@flutterwave.com
Resend: support@resend.com
Cloudinary: support@cloudinary.com

# Hosting/Infrastructure
[Your hosting provider contact info]
```

---

## 7. Security Update Process

### 7.1 Dependency Updates

#### Weekly Security Patch Review
```bash
# Check for vulnerabilities
npm audit

# View detailed report
npm audit --json > audit-report.json

# Apply automatic fixes
npm audit fix

# Review changes
git diff package.json package-lock.json

# Test thoroughly
npm run test
npm run test:e2e
npm run lint
npm run typecheck

# Commit updates
git add package.json package-lock.json
git commit -m "security: update dependencies (npm audit fix)"
```

---

#### Monthly Dependency Updates
```bash
# Check for outdated packages
npm outdated

# Update non-breaking changes
npm update

# Update major versions carefully
npm install next@latest  # Test thoroughly!
npm install react@latest react-dom@latest

# Review Better Auth updates
npm info better-auth version
# Check changelog: https://github.com/better-auth/better-auth/releases
npm install better-auth@latest

# Update security-critical packages
npm install drizzle-orm@latest
npm install isomorphic-dompurify@latest
npm install zod@latest

# Full test suite
npm run test:all
```

---

### 7.2 Security Patch Deployment

#### Emergency Security Patch Process

1. **Assess severity**
   - Critical: Deploy immediately
   - High: Deploy within 24 hours
   - Medium: Deploy within 1 week
   - Low: Include in next regular release

2. **Apply patch**
   ```bash
   # Create hotfix branch
   git checkout -b hotfix/security-patch-CVE-XXXX
   
   # Apply security update
   npm install <package>@<patched-version>
   
   # Verify fix
   npm audit
   npm run test
   
   # Commit
   git add package.json package-lock.json
   git commit -m "security: patch CVE-XXXX in <package>"
   ```

3. **Testing**
   ```bash
   # Run all tests
   npm run test
   npm run test:security
   npm run test:e2e
   npm run lint
   npm run typecheck
   
   # Build production bundle
   npm run build
   
   # Test locally
   npm start
   # Manual testing of affected functionality
   ```

4. **Deploy**
   ```bash
   # Merge to main
   git checkout main
   git merge hotfix/security-patch-CVE-XXXX
   git push origin main
   
   # Deploy to production
   npm run deploy
   # Or trigger CI/CD pipeline
   
   # Verify deployment
   curl https://folsy.com/api/health
   ```

5. **Monitor**
   - Watch error logs for 2 hours
   - Monitor application metrics
   - Check user reports
   - Verify functionality
   - Document deployment

---

### 7.3 Framework Updates

#### Next.js Updates
```bash
# Check current version
npm list next

# Check latest version
npm info next version

# Review Next.js upgrade guide
# https://nextjs.org/docs/upgrading

# Update Next.js
npm install next@latest

# Update React (if needed)
npm install react@latest react-dom@latest

# Review codemods
npx @next/codemod@latest

# Test thoroughly
npm run dev
npm run build
npm run lint
npm run typecheck

# Check for breaking changes in:
# - Middleware (src/proxy.ts)
# - API routes (src/app/api/*/route.ts)
# - Server Actions (src/app/actions/*.ts)
# - App router pages
```

---

## 8. Team Training Requirements

### 8.1 Security Awareness Training

#### Required Training (All Developers)
- [ ] OWASP Top 10 fundamentals
- [ ] Secure coding practices
- [ ] Input validation principles
- [ ] Authentication & authorization concepts
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF understanding
- [ ] Security code review
- [ ] Incident response procedures

#### Advanced Training (Lead Developers)
- [ ] Threat modeling
- [ ] Security architecture
- [ ] Cryptography basics
- [ ] Secure API design
- [ ] Penetration testing basics
- [ ] Security logging & monitoring
- [ ] Compliance requirements (GDPR, PCI DSS)

---

### 8.2 Platform-Specific Training

#### Required Knowledge Areas
1. **Better Auth**
   - Configuration options
   - Session management
   - OAuth integration
   - Rate limiting
   - Security best practices

2. **Drizzle ORM**
   - Query builder patterns
   - Transaction management
   - SQL injection prevention
   - Migration strategy

3. **Next.js Security**
   - Middleware security
   - Server Actions security
   - API route protection
   - Environment variables
   - Security headers

4. **Third-Party Integrations**
   - Flutterwave payment security
   - Webhook signature verification
   - OAuth implementation
   - API key management

---

### 8.3 Onboarding Security Checklist

For new team members:

**Week 1: Foundation**
- [ ] Read this security best practices document
- [ ] Review PENETRATION-TEST-REPORT.md
- [ ] Review SECURITY-CHECKLIST.md
- [ ] Complete OWASP Top 10 training
- [ ] Understand authentication flow
- [ ] Review authorization implementation

**Week 2: Hands-On**
- [ ] Set up local development environment
- [ ] Review security-related PRs
- [ ] Participate in code review
- [ ] Write security test cases
- [ ] Practice input validation
- [ ] Review logging implementation

**Week 3: Advanced**
- [ ] Review incident response plan
- [ ] Understand monitoring setup
- [ ] Practice security code review
- [ ] Contribute to security documentation
- [ ] Participate in security discussion

**Ongoing**
- [ ] Monthly security training
- [ ] Quarterly security review
- [ ] Stay updated on vulnerabilities
- [ ] Participate in security initiatives

---

## 9. Quick Reference

### 9.1 Common Security Commands

```bash
# Security Checks
npm audit                          # Check for vulnerabilities
npm audit fix                      # Apply automatic fixes
npm outdated                       # Check outdated packages

# Testing
npm run test                       # Run unit tests
npm run test:security             # Run security tests
npm run test:e2e                  # Run end-to-end tests
npm run lint                      # Check code quality
npm run typecheck                 # Check TypeScript types

# Database
npm run db:migrate                # Run migrations
npm run db:seed                   # Seed database
npm run db:studio                 # Open Drizzle Studio

# Logging
npm run logs:recent --minutes 60  # Recent logs
npm run logs:auth-failures        # Auth failures
npm run logs:rate-limits          # Rate limit violations
npm run logs:errors               # Error logs

# Monitoring
curl https://folsy.com/api/health # Health check
npm run status                    # Application status

# Security Operations
npm run auth:revoke-sessions --userId <id>  # Revoke user sessions
npm run auth:disable-user --email <email>   # Disable user account
npm run security:block-ip --ip <ip>         # Block IP address
npm run payments:reconcile --date today     # Reconcile payments
```

---

### 9.2 Security Incident Quick Actions

**Suspected Account Compromise:**
```bash
# 1. Revoke all sessions for user
npm run auth:revoke-sessions --userId <user-id>

# 2. Force password reset
npm run auth:force-password-reset --email <email>

# 3. Review recent activity
npm run audit:user-activity --userId <user-id> --hours 24

# 4. Check for unauthorized changes
npm run audit:data-changes --userId <user-id> --since yesterday
```

**Suspected Payment Fraud:**
```bash
# 1. Flag order for review
npm run orders:flag --orderId <order-id> --reason "suspected fraud"

# 2. Hold fulfillment
npm run orders:hold --orderId <order-id>

# 3. Review related orders
npm run orders:by-email --email <customer-email>
npm run orders:by-ip --ip <ip-address>

# 4. Contact Flutterwave
# Email: developers@flutterwave.com with transaction details
```

**Suspected SQL Injection:**
```bash
# 1. Check database logs
npm run db:logs --recent

# 2. Review query logs
npm run logs:database --minutes 60

# 3. Check for unusual queries
grep "SELECT.*FROM.*WHERE" logs/database.log | grep -v "normal_pattern"

# 4. Verify parameterization
npm run security:check-queries
```

**Rate Limit Bypass:**
```bash
# 1. Check Redis connection
npm run redis:check

# 2. Review rate limit logs
npm run logs:rate-limits --hours 1

# 3. Block offending IPs
npm run security:block-ips --file blocked-ips.txt

# 4. Adjust rate limits if needed
# Edit src/lib/rate-limit.ts and redeploy
```

---

## 10. Conclusion

### 10.1 Security Maturity

The FOLSEY LIMITED e-commerce platform demonstrates **Level 4: Managed and Measurable** security maturity:

✅ **Secure by Design:** Security integrated into development process  
✅ **Defense in Depth:** Multiple security layers implemented  
✅ **Proactive Monitoring:** Logging and monitoring in place  
✅ **Incident Preparedness:** Response procedures documented  
✅ **Continuous Improvement:** Regular security reviews and updates

---

### 10.2 Key Takeaways

1. **Prevention is Key:** Input validation, authentication, and authorization prevent most attacks
2. **Defense in Depth:** Multiple security layers protect if one fails
3. **Monitor Everything:** Logging and monitoring enable quick incident detection
4. **Stay Updated:** Regular updates prevent exploitation of known vulnerabilities
5. **Team Knowledge:** Security is everyone's responsibility

---

### 10.3 Next Steps

**Immediate Actions:**
- [ ] Ensure all environment variables configured in production
- [ ] Verify Redis (Upstash) configured and monitored
- [ ] Enable all security headers
- [ ] Set up monitoring dashboard
- [ ] Schedule first security review meeting

**Ongoing Activities:**
- [ ] Weekly dependency security checks
- [ ] Monthly security reviews
- [ ] Quarterly penetration testing
- [ ] Annual security training
- [ ] Continuous monitoring and improvement

---

**Document Version:** 2.0  
**Last Updated:** December 2024  
**Next Review:** March 2025 (Quarterly)

---

For questions or security concerns, contact:  
**Security Team:** [security@folsy.com]  
**Emergency:** [emergency contact number]

---

*This document is confidential and for internal use only.*
