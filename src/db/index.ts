import 'server-only';
import { createDb, type Database } from './client';

/**
 * Shared database handle.
 * - DATABASE_URL set   → Neon Postgres over a pooled WebSocket connection.
 * - DATABASE_URL empty → (development only) PGlite, a real Postgres engine
 *   stored in ./.data, so the store runs with zero setup.
 */
const globalForDb = globalThis as unknown as { __folseyDb?: Database };

function getDb(): Database {
  return (globalForDb.__folseyDb ??= createDb());
}

/** Connects on first use, so importing this module (e.g. while Next collects page data) opens nothing. */
export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === 'function' ? value.bind(real) : value;
  },
});

export * as schema from './schema';
