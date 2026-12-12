# FOLSEY

The FOLSEY online store: fashion for women, men and kids, delivered across Nigeria.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Drizzle ORM on Neon Postgres and Better Auth.

## What's in it

**Storefront**
- Home page with flash deals and a countdown, departments, new arrivals, best sellers and sale rails
- Category and search pages with filters for size, colour, brand, price, sale and in-stock, plus sort, grid or list view, and infinite scroll. All filters live in the URL, so any view can be shared
- Instant search with keyboard navigation, recent and trending searches, and typo-tolerant matching (Postgres full-text search plus trigram)
- Product page with a zoomable gallery, colour and size picker, low-stock and sold-out states, back-in-stock alerts, size guide, delivery estimate by state, reviews with fit feedback, related items and recently viewed
- Bag drawer and bag page with a free-delivery meter, save for later and coupons
- Wishlist and side-by-side compare. Guests get both too, and they merge into the account on sign-in

**Checkout and orders**
- One-page checkout with saved addresses, all 36 states and the FCT, standard, express and pickup delivery, and live fees
- Pay on delivery, or Flutterwave (card, transfer, USSD) with server-side verification and a webhook
- Stock is reserved inside a transaction, so items can't be oversold. Unpaid online orders expire after 24 hours and release their stock
- Order page with a progress tracker and history. Guests track orders with their number and email
- Emails for the receipt, every status change, password reset and back-in-stock alerts

**Accounts**
- Email and password, plus Google sign-in. Accounts with the same email are linked
- Account area: orders, addresses, profile, password change and account deletion

**Admin** (`/admin`)
- Dashboard with revenue, orders, average order value, a daily revenue chart, low stock and best sellers
- Products: create and edit, with variants, stock, images (URL or Cloudinary upload), flash-deal timer, and draft or archived status
- Orders: filter, search and change status. Every change emails the customer, and cancelling restocks the items
- Customers, discount codes (percent, fixed or free delivery, with minimums, limits and end dates) and review moderation

**Quality**: security headers and CSP, rate-limited auth, guarded redirects, sitemap, robots, JSON-LD structured data, a web manifest, light and dark themes, and keyboard and screen-reader support.

## Run it locally

Requires Node 22.12 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in BETTER_AUTH_SECRET at minimum
npm run db:setup             # create the tables and sample catalogue (run with the dev server stopped)
npm run dev                  # http://localhost:3005
```

With `DATABASE_URL` empty, development uses a local Postgres (PGlite) stored in `./.data`. Only one process can open it at a time, so stop `npm run dev` before running `db:*` scripts. Delete `.data/` to start fresh.

Sign in to `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`; the seed creates that account.

## Connect Neon

1. Create a project at neon.tech and copy the **pooled** connection string.
2. Set `DATABASE_URL` in `.env.local` (and in your host's environment for production).
3. Run `npm run db:setup` once. Use `npm run db:migrate` for later schema changes.

## Turn features on

Every integration is optional and switches itself off when its keys are empty. All of them are documented in `.env.example`.

| Feature | Variables | Without it |
|---|---|---|
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Button hidden |
| Online payment | `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` | Pay on delivery only |
| Email | `RESEND_API_KEY`, `EMAIL_FROM` | Emails print to the server console |
| Image upload | `CLOUDINARY_*` | Admins paste image URLs |
| WhatsApp button | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Hidden |

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on port 3005 |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint |
| `npm run db:generate` | Create a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` / `npm run db:seed` / `npm run db:setup` | Apply migrations, load sample data, or both |
| `npm run db:studio` | Browse the database |

## Project layout

```
src/
  app/(shop)/     storefront, checkout, account and auth pages
  app/admin/      store admin
  app/actions/    server actions (cart, checkout, account, admin)
  app/api/        auth, search suggestions, Flutterwave callback and webhook
  components/     UI, grouped by area
  db/             schema, client, migrations runner, seed
  lib/            auth, config, pricing, shipping, email, formatting
  server/         server-only data access (catalogue, cart, orders, admin)
drizzle/          SQL migrations
```

## Before launch

- Set `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to the real domain, and add the Google redirect URI.
- Replace the sample catalogue and Unsplash photos with real products.
- Have `/privacy`, `/terms` and the returns policy on `/help` reviewed. They are starting text.
- Use live Flutterwave keys and set the webhook URL and secret hash.
