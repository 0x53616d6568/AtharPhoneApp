import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

export function createPool(connectionString: string): Pool {
  return new Pool({ connectionString, max: 10 });
}

export type Database = ReturnType<typeof createDatabase>;

export function createDatabase(pool: Pool) {
  return drizzle(pool, { schema });
}
