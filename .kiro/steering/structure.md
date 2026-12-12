---
inclusion: always
---

# Project structure

- `src/app/(shop)/`: customer-facing routes sharing the header, footer and bag drawer (`layout.tsx` loads the session, cart and wishlist once).
- `src/app/admin/`: admin routes with their own layout; `requireAdmin()` runs in the layout.
- `src/app/actions/`: `'use server'` modules, one per area (`cart`, `checkout`, `account`, `admin-catalog`, `admin-orders`, …).
- `src/app/api/`: only for things that cannot be server actions: the auth handler, search suggestions (GET), and the Flutterwave callback and webhook.
- `src/server/`: data access. `catalog.ts` (listings, facets, search), `cart.ts` (guest and user bags and merging), `orders.ts` (order lifecycle: paid, cancel/restock, status emails), `admin.ts` (dashboard stats).
- `src/components/`: grouped by area (`layout`, `product`, `listing`, `cart`, `auth`, `admin`, `ui`). Client state for the bag, wishlist, recently viewed and compare lives in `shop-provider.tsx`.
- `src/db/`: `schema.ts`, `client.ts` (Neon or PGlite), `migrate.ts`, `seed.ts` and `seed-data.ts`.
