---
inclusion: always
---

# Tech stack and conventions

- **Next.js 16 App Router** with Turbopack. `params` and `searchParams` are Promises: `await props.params`. Use the global `PageProps<'/route'>` types. Route protection uses `src/proxy.ts` (formerly middleware) for a fast cookie check, and pages must still call `requireUser()` or `requireAdmin()` from `src/lib/session.ts`.
- **React 19**: forms use server actions with `useActionState`; mutations from buttons use `useTransition`.
- **Tailwind CSS 4**: design tokens are in `@theme` in `src/app/globals.css`; there is no tailwind.config file. Use tokens (`bg-adire`, `text-ink-soft`, `bg-mist`, `border-line`), never raw hex values in components.
- **Drizzle ORM**: schema in `src/db/schema.ts`. After changing it, run `npm run db:generate` and commit the SQL in `drizzle/`. In raw `sql` subqueries, qualify outer columns explicitly (`"product"."id"`), because Drizzle omits the table name in single-table selects.
- **Database**: Neon serverless Postgres in production (`DATABASE_URL`), PGlite in `./.data` for local development. PGlite is single-process, so stop the dev server before running `db:*` scripts.
- **Auth**: Better Auth (`src/lib/auth.ts`) with email and password, Google, the admin plugin (`role` is `customer` or `admin`) and database rate limiting. The account matching `ADMIN_EMAIL` becomes an admin.
- **Server-only code** goes in `src/server/*` and `src/db/*` (they import `server-only`). Every server action re-checks auth; admin actions call `assertAdmin()` first.
- Validate all input with **zod** (v4) at the action boundary.
- Optional integrations are gated by `features.*` in `src/lib/config.ts` and must degrade gracefully when their keys are missing.
- Before finishing a change, run `npm run typecheck` and `npm run lint`.
