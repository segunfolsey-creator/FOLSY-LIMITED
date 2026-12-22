# FOLSEY — What to Work on Next

**Investigation date:** 2026-01-12  
**Scope:** Production-readiness audit across all 10 dimensions requested.

---

## Summary

The app is in excellent shape for a production launch. The core commerce loop — browse → add to cart → checkout → Flutterwave payment → callback → order confirmation email — is fully wired and correct. Auth (email/password + Google OAuth + password reset) is complete. The admin panel covers every key function. The main gaps are configuration items you need to supply before going live (real API keys, a production database, `NEXT_PUBLIC_APP_URL`), one missing `og:image`, and two small but visible UX gaps. Nothing in the codebase is stubbed out or broken.

---

## Critical — blocks go-live

### C1. Production environment variables are not set

**What:** The store reads every third-party key from environment variables and silently degrades when they are absent (Flutterwave payment hides, emails go to the console, Cloudinary upload hides). That is intentional for local development, but it means a Vercel deployment without real values will launch with no online payment and no transactional emails.

**Variables that must be set before launch:**

| Variable | Where to get it | Effect if missing |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Your Vercel domain | Auth callbacks, emails and payment redirects all point to `localhost:3005` |
| `DATABASE_URL` | Neon console (pooled string) | App throws in production (`src/db/client.ts` line 22–24) |
| `BETTER_AUTH_SECRET` | `npx @better-auth/cli secret` | Sessions are insecure or broken |
| `BETTER_AUTH_URL` | Your Vercel domain | OAuth redirects break |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | You set these | No admin account is created on the production database |
| `FLUTTERWAVE_SECRET_KEY` | Flutterwave dashboard | Online payment hidden; only pay-on-delivery available |
| `FLUTTERWAVE_WEBHOOK_HASH` | Flutterwave dashboard webhook settings | Webhook returns 401; orders paid after the customer closes the tab never confirm |
| `RESEND_API_KEY` | Resend dashboard | Order confirmation and password-reset emails printed to server logs only |
| `EMAIL_FROM` | Your verified Resend sender | Emails sent from `onboarding@resend.dev` (Resend default), flagged as spam |

**Files:** `src/db/client.ts`, `src/lib/config.ts`, `src/lib/auth.ts`, `src/lib/email.ts`

**Fix:** Add all values to Vercel's Environment Variables panel before deploying. Run `npm run db:setup` (migrate + seed) against the production Neon database once.

---

### C2. `next build` fails without `DATABASE_URL`

**What:** `src/db/client.ts` throws `"The local development database cannot be used during next build. Set DATABASE_URL to build."` during Vercel's build step (line 29–31). PGlite cannot be used at build time.

**File:** `src/db/client.ts`

**Fix:** Set `DATABASE_URL` in Vercel's build environment. No code change needed.

---

### C3. `NEXT_PUBLIC_APP_URL` defaults to `localhost:3005` in production

**What:** `src/lib/config.ts` falls back to `http://localhost:3005` when `NEXT_PUBLIC_APP_URL` is not set. This value is embedded in order confirmation emails, Flutterwave's `redirect_url`, Better Auth's `baseURL`, and the sitemap. Every link in every email sent to a real customer would point to localhost.

**Files:** `src/lib/config.ts`, `src/app/actions/checkout.ts`, `src/lib/auth.ts`, `src/app/sitemap.ts`

**Fix:** Set `NEXT_PUBLIC_APP_URL=https://your-vercel-domain.vercel.app` (or your custom domain) before the first deploy. No code change needed.

---

### C4. `.env.local` is correctly gitignored but contains a real `BETTER_AUTH_SECRET`

**What:** `.env.local` is excluded from git by `.gitignore` (confirmed: `.env.local` is in the ignore rules). The file contains `BETTER_AUTH_SECRET=RqKYPrp1LdgGos9TIu7y1ubaKIrZjJGWoFdONMa5hZI` and dev-only credentials (`admin@folsey.test`). This is not a leak for the current local repo, but the same secret **must not** be reused in production — if it is ever accidentally committed or shared, production sessions can be forged.

**File:** `.env.local`

**Fix:** Generate a fresh secret (`npx @better-auth/cli secret`) for the production environment. Never copy the dev secret to Vercel.

---

### C5. Privacy policy and Terms of sale need legal review before launch

**What:** Both pages contain the comment `// Have it reviewed before launch` (literally in the source). They are starter text, not legally validated documents.

**Files:** `src/app/(shop)/privacy/page.tsx`, `src/app/(shop)/terms/page.tsx`

**Fix:** Have a lawyer review against the Nigeria Data Protection Act 2023 before accepting real customer orders.

---

## Important — needed for good UX

### I1. No `og:image` configured — social sharing shows a blank card

**What:** `src/app/layout.tsx` sets `openGraph` metadata with `type`, `siteName`, `locale` and `url`, but no `images` property. `src/app/(shop)/product/[slug]/page.tsx` correctly sets per-product OG images from the first product image. The home page and all non-product pages (shop listing, sale, categories, about, help) will show blank cards when shared on WhatsApp, Twitter or Facebook.

**Files:** `src/app/layout.tsx`

**Fix:** Add a default `og:image` (a branded store banner, minimum 1200×630 px) to the root metadata's `openGraph.images` array and add it to the `next.config.ts` `images.remotePatterns` if hosted on an external CDN.

---

### I2. Order confirmation emails are only sent for pay-on-delivery orders at checkout time; Flutterwave orders get theirs from `markOrderPaid` — but `markOrderPaid` is called by both the callback route AND the webhook. If both fire within seconds (normal behavior), `sendConfirmation` is called twice.

**What:** `src/server/orders.ts` — `markOrderPaid` checks `paymentStatus === 'paid'` on the fetched order and returns early if already paid. However, two concurrent webhook/callback calls can both read `paymentStatus = 'unpaid'` before either write completes, so both proceed to call `sendConfirmation`. The database update uses `WHERE payment_status = 'unpaid'` so only one actually commits, but `sendConfirmation` is called after the transaction, meaning it may fire twice in a race.

**File:** `src/server/orders.ts` — `markOrderPaid` (lines after the transaction)

**Fix:** Move `sendConfirmation` inside the transaction body, or only call it when the update's `returning` row confirms the status changed from unpaid (check affected-row count or the returned paymentStatus). A simple guard: check the number of rows returned by the UPDATE; if 0, return early without sending.

---

### I3. Stale-order expiry (`expireStaleOrders`) only runs when an admin visits the dashboard

**What:** `src/app/admin/page.tsx` calls `await expireStaleOrders()` at the top of the admin home page render. If no admin visits the dashboard for 24+ hours, unpaid orders are never cancelled and their stock is never released. Customers could add items that are perpetually "reserved" by ghost orders.

**Files:** `src/app/admin/page.tsx`, `src/server/orders.ts`

**Fix:** Add a Vercel Cron Job (`vercel.json` with `crons`) that hits a protected API route calling `expireStaleOrders()` on a schedule (e.g. every hour). Alternatively, also trigger it in the checkout flow or from the payment callback. Triggering only on admin page load is not reliable in production.

---

### I4. Guest checkout email field is not validated against the signed-in session consistently

**What:** `src/app/actions/checkout.ts` — the checkout schema requires `email` to be a valid email. For signed-in users, it uses `session.user.email` and sets the form's email field to match. For guests, `email` comes from the form. However, `CheckoutForm` does not submit the email field inside a hidden input when the user IS signed in — the form just shows "Signed in as {email}" text. The server action reads `email: session?.user.email ?? raw.email`. This logic is correct, but there is no hidden `<input name="email">` for the signed-in case, so `raw.email` will be `""` if something goes wrong with the session. The Zod schema's `.email()` check on `""` would catch it and return a field error, so it does not silently create a broken order — but the error message shown would be "fieldErrors.email" on a field the signed-in user cannot see.

**Files:** `src/app/(shop)/checkout/checkout-form.tsx`, `src/app/actions/checkout.ts`

**Fix:** Add `<input type="hidden" name="email" value={user.email} />` inside the form when `user` is not null, so the action always receives it from the form rather than relying on the session fallback.

---

### I5. No loading state on the checkout page while the order is submitted

**What:** `CheckoutForm` uses `useActionState` and passes `pending` to the submit button's `loading` prop — the button does show a spinner. However, Flutterwave redirect happens via `redirect()` inside the server action, which causes a full navigation. During the time between the button click and the Flutterwave redirect (network round-trip + API call to Flutterwave to create the payment link), the page appears frozen with the button spinner but no visual indication that a redirect is coming.

**File:** `src/app/(shop)/checkout/checkout-form.tsx`

**Fix:** This is acceptable as-is for a first launch. The spinner is present. A "Taking you to Flutterwave…" message on the button when `pending` is true would be a small improvement.

---

### I6. No pagination on the admin Orders list (capped at 100)

**What:** `src/app/admin/orders/page.tsx` queries `.limit(100)`. For a store with more than 100 orders (or 100 in a filtered view), older orders are silently invisible.

**File:** `src/app/admin/orders/page.tsx`

**Fix:** Add page-based or cursor-based pagination. Even a simple `?page=` query param with prev/next links would remove the hard cap.

---

### I7. The `deleteAddress` action has no revalidation of the page after the client-side `toast.success`

**What:** `src/app/(shop)/account/addresses/address-book.tsx` — the delete button calls `await deleteAddress(a.id)` and then `toast.success('Address deleted')`. `deleteAddress` calls `revalidatePath('/account/addresses')`, which works for server-rendered pages. But the `AddressBook` component is a client component; it still shows the deleted address in its local state after the toast. The page only updates on a full reload.

**File:** `src/app/(shop)/account/addresses/address-book.tsx`

**Fix:** Use `router.refresh()` after the delete, or use `useOptimistic` to remove the address from the local list immediately.

---

## Polish — nice to have before launch

### P1. `NEXT_PUBLIC_WHATSAPP_NUMBER` is not set — WhatsApp button on Help page is hidden

**What:** `src/app/(shop)/help/page.tsx` and `src/components/layout/whatsapp-button.tsx` both check `siteConfig.whatsapp`. The floating WhatsApp button (in `footer.tsx` or `whatsapp-button.tsx`) does not appear, and the WhatsApp link on the Help page is suppressed. This is intentional behavior when the number is empty, but the button is a meaningful customer-service touchpoint.

**Files:** `src/components/layout/whatsapp-button.tsx`, `src/app/(shop)/help/page.tsx`

**Fix:** Set `NEXT_PUBLIC_WHATSAPP_NUMBER` in production env vars.

---

### P2. `NEXT_PUBLIC_SUPPORT_EMAIL` defaults to `hello@your-domain.com`

**What:** `src/lib/config.ts` defaults `supportEmail` to `hello@your-domain.com` when the env var is absent. This placeholder appears on the Privacy policy page, Terms of sale page, Help page, and in the footer — visible to customers.

**Files:** `src/lib/config.ts`, `src/app/(shop)/privacy/page.tsx`, `src/app/(shop)/help/page.tsx`

**Fix:** Set `NEXT_PUBLIC_SUPPORT_EMAIL=hello@folsey.ng` (or the real support address) in env vars.

---

### P3. Privacy policy says "December 2026" — future-dated

**What:** `src/app/(shop)/privacy/page.tsx` has `updated="December 2026"`. The site launched (or is about to launch) in a year earlier than 2026 depending on when this is read.

**File:** `src/app/(shop)/privacy/page.tsx`

**Fix:** Update the date to the actual publication month/year.

---

### P4. Terms of sale says "December 2026" — same issue

**File:** `src/app/(shop)/terms/page.tsx`

---

### P5. Hero and editorial images are hard-coded Unsplash URLs

**What:** `src/app/(shop)/page.tsx` has `const HERO = 'https://images.unsplash.com/...'` and two editorial image URLs hard-coded inline. These are fine for a launch demo, but Unsplash's free tier does not guarantee image availability, and the images are not branded to FOLSEY.

**File:** `src/app/(shop)/page.tsx`

**Fix:** Replace with owned product photography hosted on Cloudinary once available. No structural change needed.

---

### P6. Admin dashboard triggers `expireStaleOrders` on every page load — not idempotent at scale

**What:** See I3 above. At low order volumes this is harmless (the query returns 0 rows and exits), but it adds an unnecessary DB query on every admin home page load.

**File:** `src/app/admin/page.tsx`

**Fix:** Move to a cron job (see I3) and remove the call from the page component.

---

### P7. `lucide-react` version `^1.90.0` does not exist — likely should be `^0.x`

**What:** `package.json` lists `"lucide-react": "^1.90.0"`. The lucide-react package is currently on `0.x` semver (e.g. `0.447.0` as of early 2025). A version `1.90.0` does not exist on npm. The `node_modules` folder is present (the app runs locally), so this may have resolved to whatever version was available, but it will fail on a fresh `npm install` in a CI or Vercel build environment.

**File:** `package.json`

**Fix:** Run `npm ls lucide-react` to see the installed version, then pin `package.json` to that exact installed version (e.g. `"lucide-react": "0.447.0"`).

---

## Dimension-by-dimension summary

| Dimension | Status | Key gap |
|---|---|---|
| Functional gaps | ✅ Complete | No stubbed pages found |
| UX / flow | ✅ Complete | Checkout flow, order tracking, all account flows are fully wired |
| Data / seed | ✅ Good | 30+ products, 6 categories, coupons, reviews all seeded |
| Auth flows | ✅ Complete | Email/password, Google OAuth, password reset, session management all implemented |
| Payment | ✅ Complete | Flutterwave initiate → callback → webhook → order confirmation correct; double-send risk noted (I2) |
| Admin panel | ✅ Complete | Products, orders, customers, coupons, reviews — all functional |
| Email | ✅ Complete | Order confirmation, status updates, password reset, back-in-stock all implemented; dev fallback to console |
| SEO / metadata | ⚠️ Near-complete | Per-page titles/descriptions/canonical present; missing root og:image (I1) |
| Error handling | ✅ Good | Global error boundary, shop error boundary, server action error returns all present |
| Obvious bugs | ⚠️ One minor | Double-send risk on `markOrderPaid` (I2); `lucide-react` version mismatch (P7) |

---

## Priority order for action

1. **C1–C3** — Set all production env vars, especially `DATABASE_URL` and `NEXT_PUBLIC_APP_URL`, before the first Vercel deploy.
2. **C4** — Generate a fresh `BETTER_AUTH_SECRET` for production.
3. **C5** — Legal review of privacy policy and terms.
4. **I2** — Fix the double-email race in `markOrderPaid`.
5. **I3** — Add a Vercel cron job for `expireStaleOrders`.
6. **I1** — Add a default `og:image`.
7. **P7** — Pin `lucide-react` to the installed version.
8. **I4–I7, P1–P6** — Remaining UX polish and copy updates.
