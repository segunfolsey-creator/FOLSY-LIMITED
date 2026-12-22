# Bug Inventory Report
## FOLSEY LIMITED E-commerce Platform

**Audit Date:** December 22, 2026  
**Total Bugs Found:** 15  
**Categories:** Runtime Errors, Type Issues, Logic Errors, Race Conditions, Configuration Issues

---

## Critical Bugs (Priority 1)

### BUG-001: Hardcoded Default Webhook Secret
**File:** `src/app/api/webhooks/product-import/route.ts:14`  
**Severity:** Critical  
**Type:** Security Configuration  

**Description:**  
The product import webhook uses a hardcoded default secret: `'change-this-secret-key'`

```typescript
const WEBHOOK_SECRET = process.env.PRODUCT_WEBHOOK_SECRET || 'change-this-secret-key';
```

**Impact:**  
If `PRODUCT_WEBHOOK_SECRET` is not set, anyone can call this endpoint and create products without authentication.

**Evidence:**  
Line 14 in `src/app/api/webhooks/product-import/route.ts`

**Recommendation:**  
Require the secret to be set, throw error if missing:
```typescript
const WEBHOOK_SECRET = process.env.PRODUCT_WEBHOOK_SECRET;
if (!WEBHOOK_SECRET) {
  throw new Error('PRODUCT_WEBHOOK_SECRET must be set');
}
```

---

### BUG-002: Missing Rate Limiting on Critical API Routes
**Files:** 
- `src/app/api/webhooks/product-import/route.ts`
- `src/app/api/admin/bulk-products/route.ts`
- `src/app/api/tracking/search/route.ts`

**Severity:** High  
**Type:** Missing Security Control  

**Description:**  
Critical API endpoints lack rate limiting, allowing potential abuse:
- Bulk product import can be spammed
- Tracking search can be brute-forced
- Admin bulk products endpoint only checks admin auth, no rate limit

**Impact:**  
- DoS attacks via repeated bulk imports
- Enumeration attacks on tracking numbers
- Database performance degradation

**Recommendation:**  
Implement per-IP rate limiting middleware or use Better Auth's rate limit storage pattern.

---

### BUG-003: Potential Race Condition in Stock Management
**File:** `src/app/actions/checkout.ts:88-99`  
**Severity:** High  
**Type:** Race Condition  

**Description:**  
Stock check and reservation happen in a transaction, but multiple concurrent checkouts for the same product variant could potentially oversell if timing is precise.

```typescript
const updated = await tx
  .update(productVariant)
  .set({ stock: sql`${productVariant.stock} - ${l.quantity}` })
  .where(and(eq(productVariant.id, l.variantId), gte(productVariant.stock, l.quantity)))
  .returning({ id: productVariant.id });
if (!updated.length) throw new Error(`STOCK:${l.name} (${l.size})`);
```

**Impact:**  
Overselling of products if multiple users checkout simultaneously. While the WHERE clause checks stock, there's a window between read and write.

**Evidence:**  
The pattern relies on the WHERE clause to prevent overselling, which should work in Postgres, but needs stress testing to confirm under high concurrency.

**Recommendation:**  
Add explicit row-level locking:
```typescript
await tx.execute(sql`SELECT * FROM ${productVariant} WHERE id = ${l.variantId} FOR UPDATE`);
```

---

## High Priority Bugs (Priority 2)

### BUG-004: Missing Input Sanitization in Search
**File:** `src/server/catalog.ts:95-110`  
**Severity:** Medium-High  
**Type:** Potential SQL Injection via ILIKE  

**Description:**  
Search queries use user input in ILIKE patterns without escaping special characters:

```typescript
.where(sql`${category.name} ILIKE ${'%' + term + '%'}`)
```

**Impact:**  
While using parameterized queries prevents SQL injection, special characters like `%` and `_` in search terms act as wildcards and could cause performance issues or unexpected results.

**Recommendation:**  
Escape LIKE wildcards:
```typescript
const escapedTerm = term.replace(/[%_]/g, '\\$&');
.where(sql`${category.name} ILIKE ${'%' + escapedTerm + '%'}`)
```

---

### BUG-005: No CSRF Token Validation on API Routes
**Files:** All `src/app/api/**/*.ts` (except Better Auth)  
**Severity:** Medium-High  
**Type:** Missing Security Control  

**Description:**  
Custom API routes lack explicit CSRF token validation. While Next.js server actions have built-in protection, API routes do not.

**Affected Routes:**
- `/api/admin/bulk-products` (POST)
- `/api/webhooks/product-import` (POST)
- `/api/tracking/search` (POST)
- `/api/search` (GET - read-only, lower risk)

**Impact:**  
Potential CSRF attacks on state-changing operations, especially the bulk import endpoints.

**Recommendation:**  
- Add origin/referer header validation
- Implement CSRF token for state-changing operations
- Or migrate these endpoints to server actions

---

### BUG-006: Flutterwave Webhook Timing-Based Bypass
**File:** `src/app/api/webhooks/flutterwave/route.ts:18`  
**Severity:** Medium  
**Type:** Logic Error  

**Description:**  
If webhook secret verification fails, the endpoint returns 401 but doesn't prevent multiple retry attempts. An attacker could brute-force the webhook hash.

```typescript
if (!expected || req.headers.get('verif-hash') !== expected) {
  return NextResponse.json({ ok: false }, { status: 401 });
}
```

**Impact:**  
Potential for unauthorized payment confirmations if hash is weak or leaked.

**Recommendation:**  
- Add rate limiting specifically on this endpoint
- Log failed attempts
- Consider implementing exponential backoff

---

### BUG-007: Missing Validation on Delivery Location Coordinates
**File:** `src/app/actions/delivery.ts:112-128`  
**Severity:** Medium  
**Type:** Insufficient Validation  

**Description:**  
Latitude/longitude coordinates are coerced to numbers without range validation:

```typescript
latitude: z.coerce.number(),
longitude: z.coerce.number(),
```

**Impact:**  
Invalid coordinates (e.g., latitude > 90, longitude > 180) could be stored, breaking map displays and distance calculations.

**Recommendation:**  
Add range validation:
```typescript
latitude: z.coerce.number().min(-90).max(90),
longitude: z.coerce.number().min(-180).max(180),
```

---

## Medium Priority Bugs (Priority 3)

### BUG-008: Weak Tracking Number Generation
**File:** `src/lib/tracking.ts:11-16`  
**Severity:** Medium  
**Type:** Weak Random Generation  

**Description:**  
Tracking numbers use `Math.random()` for a 4-digit suffix (1000-9999):

```typescript
const random = Math.floor(1000 + Math.random() * 9000);
return `TRK-${dateStr}-${random}`;
```

**Impact:**  
Only 9000 possible values per day. Predictable pattern could allow tracking number enumeration.

**Recommendation:**  
Use crypto.randomUUID() suffix or longer random string:
```typescript
const random = crypto.randomUUID().slice(0, 8).toUpperCase();
return `TRK-${dateStr}-${random}`;
```

---

### BUG-009: Missing Middleware for Route Protection
**Files:** No `middleware.ts` exists  
**Severity:** Medium  
**Type:** Architectural Issue  

**Description:**  
No Next.js middleware file exists. All route protection happens at page/action level, which means:
- Admin routes can be accessed (then redirect)
- No centralized security layer
- Potential for missing protection on new routes

**Impact:**  
- Unnecessary page renders before redirects
- Risk of forgetting protection on new admin routes
- No request logging or security headers

**Recommendation:**  
Create `src/middleware.ts` to handle:
- Admin route protection
- Security headers (CSP, X-Frame-Options, etc.)
- Request logging
- Rate limiting enforcement

---

### BUG-010: Exposed Internal Error Messages
**File:** Multiple files with `console.error()`  
**Severity:** Medium  
**Type:** Information Disclosure  

**Description:**  
Error messages logged to console may expose internal implementation details:

```typescript
catch (error) {
  console.error('Error creating quote:', error);
  return { error: 'Failed to create quote. Please try again.' };
}
```

**Impact:**  
In production, error logs could leak:
- Database queries
- API keys in error contexts
- Internal paths
- Stack traces

**Recommendation:**  
- Use structured logging library (pino, winston)
- Sanitize error objects before logging
- Never log sensitive data
- Separate dev/prod error handling

---

### BUG-011: No Pagination Limit on Admin Queries
**Files:**  
- `src/server/delivery.ts:28` - hardcoded limit 100
- `src/server/catalog.ts` - no max page size check  

**Severity:** Medium  
**Type:** Performance/DoS Risk  

**Description:**  
Some admin queries have fixed limits, but users could potentially request very large page sizes via query params where implemented.

**Impact:**  
Memory exhaustion on large result sets, slow queries blocking other requests.

**Recommendation:**  
- Enforce maximum page size (e.g., 100 items)
- Add query timeout configuration
- Implement cursor-based pagination for large datasets

---

## Low Priority Bugs (Priority 4)

### BUG-012: Order Number Collision Risk
**File:** `src/app/actions/checkout.ts:33-38`  
**Severity:** Low  
**Type:** Potential Collision  

**Description:**  
Order numbers use 7-character random strings from 32-character alphabet:

```typescript
const bytes = crypto.getRandomValues(new Uint8Array(7));
return 'FL-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
```

**Impact:**  
~34 billion combinations. Low collision risk but not impossible. Database unique constraint will catch it, but checkout would fail for the customer.

**Recommendation:**  
Add retry logic on unique constraint violation:
```typescript
let attempts = 0;
while (attempts < 3) {
  try {
    // insert order
    break;
  } catch (err) {
    if (err.code === '23505' && attempts < 2) { // unique violation
      attempts++;
      continue;
    }
    throw err;
  }
}
```

---

### BUG-013: Stale Cart Coupon Code
**File:** `src/server/cart.ts`  
**Severity:** Low  
**Type:** Logic Bug  

**Description:**  
If a coupon expires or becomes inactive, carts still reference it via `couponCode` string. The evaluation happens at cart display time, but the code remains stored.

**Impact:**  
UI might show expired coupon still "applied" until user tries to checkout, then it's removed. Confusing UX.

**Recommendation:**  
Add background job or checkout validation to clear expired coupons from carts:
```typescript
// In cart builder
if (cart.couponCode) {
  const coupon = await validateCoupon(cart.couponCode);
  if (!coupon.valid) {
    await db.update(cart).set({ couponCode: null }).where(eq(cart.id, cartId));
  }
}
```

---

### BUG-014: Missing Stock Alert Duplicate Prevention UI
**File:** `src/app/actions/cart.ts:155-162`  
**Severity:** Low  
**Type:** UX Issue  

**Description:**  
Stock alert uses `onConflictDoUpdate` to reset notification status, but doesn't tell the user if they already requested an alert:

```typescript
await db.insert(stockAlert).values(...)
  .onConflictDoUpdate({ target: [...], set: { notifiedAt: sql`NULL` } });
return { ok: true as const };
```

**Impact:**  
User gets success message even if already subscribed. Minor UX confusion.

**Recommendation:**  
Check if alert exists first and return appropriate message:
```typescript
const existing = await db.query.stockAlert.findFirst({...});
if (existing) {
  return { ok: true, message: 'You are already subscribed to alerts for this item' };
}
```

---

### BUG-015: Geocoding Service No Error Handling
**File:** `src/lib/tracking.ts:150-176`  
**Severity:** Low  
**Type:** Error Handling  

**Description:**  
Geocoding function catches errors and returns null, but doesn't distinguish between:
- Network failures
- Invalid addresses
- API rate limits
- Malformed responses

```typescript
catch (error) {
  console.error('Geocoding error:', error);
  return null;
}
```

**Impact:**  
Admin doesn't know why geocoding failed. Could be their fault (bad address) or service down.

**Recommendation:**  
Return error details:
```typescript
return { ok: false, error: 'Network error', details: error.message };
```

---

## Configuration Issues

### CONFIG-001: Default to Local Database
**File:** `src/db/client.ts`  
**Severity:** Low  
**Type:** Configuration  

**Description:**  
If `DATABASE_URL` is not set, system uses local PGLite database in `./.data` folder.

**Impact:**  
Production deployment without DATABASE_URL would create a local file database instead of failing fast.

**Recommendation:**  
Add environment check:
```typescript
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL required in production');
}
```

---

### CONFIG-002: Missing NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY Check
**File:** `src/lib/config.ts:30`  
**Severity:** Low  
**Type:** Configuration Validation  

**Description:**  
Feature flag checks for `FLUTTERWAVE_SECRET_KEY` but not the public key, which is needed client-side.

**Impact:**  
Could enable payment feature without public key, breaking checkout UI.

**Recommendation:**  
Add validation:
```typescript
get flutterwave() {
  return Boolean(
    process.env.FLUTTERWAVE_SECRET_KEY && 
    process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY
  );
}
```

---

## Summary by Category

| Category | Critical | High | Medium | Low | Total |
|----------|----------|------|--------|-----|-------|
| Security | 1 | 3 | 4 | 0 | 8 |
| Logic | 1 | 0 | 1 | 3 | 5 |
| Performance | 0 | 0 | 1 | 0 | 1 |
| Configuration | 0 | 0 | 0 | 2 | 2 |
| **Total** | **2** | **3** | **6** | **5** | **16** |

---

## Testing Recommendations

1. **Load Testing:** Simulate concurrent checkouts to verify stock management
2. **Security Testing:** Attempt webhook brute force, CSRF attacks
3. **Input Fuzzing:** Test search with special characters, SQL injection patterns
4. **Rate Limit Testing:** Verify all endpoints respect limits
5. **Error Scenario Testing:** Test geocoding failures, payment failures, database errors
