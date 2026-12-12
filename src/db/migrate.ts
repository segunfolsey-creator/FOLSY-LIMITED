/* Applies the SQL migrations in ./drizzle to the configured database. */
import { migrate as migrateNeon } from 'drizzle-orm/neon-serverless/migrator';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { createDb, usingLocalDb, LOCAL_DB_DIR } from './client';

async function main() {
  const db = createDb();
  const target = usingLocalDb() ? `local database (${LOCAL_DB_DIR})` : 'Neon (DATABASE_URL)';
  console.log(`→ Migrating ${target}`);
  if (usingLocalDb()) {
    await migratePglite(db as never, { migrationsFolder: './drizzle' });
  } else {
    await migrateNeon(db, { migrationsFolder: './drizzle' });
  }
  console.log('✓ Database is up to date');
  process.exit(0);
}

main().catch((err) => {
  console.error('✗ Migration failed:', err);
  process.exit(1);
});
