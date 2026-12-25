import { Pool } from '@neondatabase/serverless';
import { drizzle as drizzleNeon, type NeonDatabase } from 'drizzle-orm/neon-serverless';
import fs from 'node:fs';
import path from 'node:path';
import * as schema from './schema';

export type Database = NeonDatabase<typeof schema>;

export const LOCAL_DB_DIR = path.join(process.cwd(), '.data', 'pglite');

export function usingLocalDb() {
  return !process.env.DATABASE_URL;
}

/** Creates a database client. Kept separate from `./index` so CLI scripts can use it. */
export function createDb(): Database {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({ connectionString: url });
    return drizzleNeon({ client: pool, schema });
  }

  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_LOCAL_DB !== '1') {
    throw new Error(
      'DATABASE_URL is not set. Add your Neon connection string to the environment before running in production.',
    );
  }

  if (process.env.NEXT_PHASE === 'phase-production-build') {
    throw new Error('The local development database cannot be used during `next build`. Set DATABASE_URL to build.');
  }

  // PGlite is an optional local-dev dependency. It is not installed in production.
  // Using a module path stored in a variable prevents bundlers from statically tracing the import.
  const pglitePkg = '@electric-sql/pglite';
  const pgliteContrib = '@electric-sql/pglite/contrib/pg_trgm';
  const drizzlePglitePkg = 'drizzle-orm/pglite';

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PGlite } = require(pglitePkg) as typeof import('@electric-sql/pglite');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { pg_trgm } = require(pgliteContrib) as typeof import('@electric-sql/pglite/contrib/pg_trgm');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { drizzle: drizzlePglite } = require(drizzlePglitePkg) as typeof import('drizzle-orm/pglite');

    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
    acquireLocalDbLock();
    const client = new PGlite(LOCAL_DB_DIR, { extensions: { pg_trgm } });
    return drizzlePglite({ client, schema }) as unknown as Database;
  } catch {
    throw new Error(
      'PGlite is not installed. Run: npm install --save-optional @electric-sql/pglite\n' +
      'Or set DATABASE_URL to use Neon Postgres instead.',
    );
  }
}

const LOCK_FILE = path.join(process.cwd(), '.data', 'pglite.lock');

function acquireLocalDbLock() {
  try {
    const holder = Number(fs.readFileSync(LOCK_FILE, 'utf8'));
    if (holder && holder !== process.pid && isRunning(holder)) {
      throw new Error(
        `The local database in .data/ is already open in another process (pid ${holder}). ` +
          'Stop `npm run dev` before running `npm run db:*` scripts, or set DATABASE_URL to use Neon.',
      );
    }
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
  fs.writeFileSync(LOCK_FILE, String(process.pid));
  const release = () => {
    try {
      if (Number(fs.readFileSync(LOCK_FILE, 'utf8')) === process.pid) fs.unlinkSync(LOCK_FILE);
    } catch {
      /* already gone */
    }
  };
  process.once('exit', release);
}

function isRunning(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM';
  }
}
