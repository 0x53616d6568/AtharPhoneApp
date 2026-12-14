import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { ApiError } from './lib/errors.js';
import { allowAll, type RateLimiter } from './lib/rate-limit.js';
import type { AccessRepository } from './modules/access/repository.js';
import { registerAccessRoutes } from './modules/access/routes.js';

export type AppDeps = {
  repo: AccessRepository;
  limiter?: RateLimiter;
  corsOrigins?: string[];
  logger?: boolean;
};

/**
 * Builds the HTTP app without opening sockets or a database connection, so
 * tests can inject requests against fakes.
 */
export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({ logger: deps.logger ?? false });

  await app.register(cors, {
    origin: deps.corsOrigins && deps.corsOrigins.length > 0 ? deps.corsOrigins : false,
  });

  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof ApiError) {
      return reply.status(error.status).send(error.toBody());
    }
    app.log.error(error);
    return reply
      .status(500)
      .send({ error: { code: 'server_error', message: 'Unexpected error.' } });
  });

  app.get('/healthz', async () => ({ ok: true }));

  await app.register(
    async (instance) => {
      registerAccessRoutes(instance, { repo: deps.repo, limiter: deps.limiter ?? allowAll });
    },
    { prefix: '/api/family/v1' },
  );

  return app;
}
