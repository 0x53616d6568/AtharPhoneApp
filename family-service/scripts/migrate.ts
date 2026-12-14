/** Applies SQL migrations from ./drizzle. Run: npm run db:migrate */
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createPool } from '../src/db/client.js';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is required. Run: node --env-file=.env --import tsx scripts/migrate.ts');
  process.exit(1);
}

const pool = createPool(url);
await migrate(drizzle(pool), { migrationsFolder: './drizzle' });
console.log('family migrations applied');
await pool.end();
