import { buildApp } from './app.js';
import { createDatabase, createPool } from './db/client.js';
import { loadEnv } from './env.js';
import { startDeliveries, transportsFromEnv } from './lib/delivery.js';
import { postgresRateLimiter } from './lib/rate-limit.js';
import { DrizzleAccessRepository } from './modules/access/drizzle-repository.js';

const env = loadEnv();
if (!env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to start the family service.');
}

const pool = createPool(env.DATABASE_URL);
const db = createDatabase(pool);
const authKey = process.env.FAMILY_AUTH_KEY;
if (!authKey || !/^[a-f0-9]{64}$/i.test(authKey)) {
  throw new Error('FAMILY_AUTH_KEY must be 32 random bytes encoded as hex.');
}

const app = await buildApp({
  repo: new DrizzleAccessRepository(db),
  limiter: postgresRateLimiter(pool),
  accounts: { db, authKey, ttlHours: Math.min(env.SESSION_TTL_HOURS, 8),
    ...(process.env.FAMILY_STAFF_KEY ? { staffKey: process.env.FAMILY_STAFF_KEY } : {}) },
  corsOrigins: env.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  logger: true,
});

const stopDeliveries = startDeliveries(db, authKey, transportsFromEnv(process.env),
  () => app.log.error('Activation delivery failed'));

await app.listen({ host: env.HOST, port: env.PORT });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void (async () => {
      stopDeliveries();
      await app.close();
      await pool.end();
      process.exit(0);
    })();
  });
}
