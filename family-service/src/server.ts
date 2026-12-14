import { buildApp } from './app.js';
import { createDatabase, createPool } from './db/client.js';
import { loadEnv } from './env.js';
import { postgresRateLimiter } from './lib/rate-limit.js';
import { DrizzleAccessRepository } from './modules/access/drizzle-repository.js';

const env = loadEnv();
if (!env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to start the family service.');
}

const pool = createPool(env.DATABASE_URL);
const db = createDatabase(pool);

const app = await buildApp({
  repo: new DrizzleAccessRepository(db),
  limiter: postgresRateLimiter(pool),
  corsOrigins: env.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  logger: true,
});

await app.listen({ host: env.HOST, port: env.PORT });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void (async () => {
      await app.close();
      await pool.end();
      process.exit(0);
    })();
  });
}
