import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import Fastify, { type FastifyInstance } from 'fastify';
import { ApiError } from './lib/errors.js';
import { allowAll, type RateLimiter } from './lib/rate-limit.js';
import type { AccessRepository } from './modules/access/repository.js';
import { registerAccessRoutes } from './modules/access/routes.js';
import { registerAccountRoutes, type AccountOptions } from './modules/account.js';
import { maxVideoBytes } from './lib/private-media.js';

export type AppDeps = {
  repo: AccessRepository;
  limiter?: RateLimiter;
  corsOrigins?: string[];
  logger?: boolean;
  accounts?: AccountOptions;
};

/**
 * Builds the HTTP app without opening sockets or a database connection, so
 * tests can inject requests against fakes.
 */
export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    logger: deps.logger ? { redact: ['req.headers.authorization', 'req.headers.cookie'] } : false,
    bodyLimit: 16384,
  });
  app.addHook('onSend', async (_req, reply) => {
    reply.header('cache-control', 'no-store').header('x-content-type-options', 'nosniff');
  });

  await app.register(cors, {
    origin: deps.corsOrigins && deps.corsOrigins.length > 0 ? deps.corsOrigins : false,
  });

  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof ApiError) {
      return reply.status(error.status).send(error.toBody());
    }
    if (error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number' && error.statusCode < 500) {
      return reply.status(error.statusCode).send({ error: { code: 'invalid_parameter', message: 'Invalid request.' } });
    }
    app.log.error('Family request failed');
    return reply
      .status(500)
      .send({ error: { code: 'server_error', message: 'Unexpected error.' } });
  });

  app.get('/healthz', async () => ({ ok: true }));

  await app.register(
    async (instance) => {
      await instance.register(multipart, { limits: { files: 1, fields: 0, parts: 2, fileSize: maxVideoBytes } });
      registerAccessRoutes(instance, { repo: deps.repo, limiter: deps.limiter ?? allowAll });
      if (deps.accounts && deps.limiter) registerAccountRoutes(instance, deps.accounts, deps.limiter);
    },
    { prefix: '/api/family/v1' },
  );

  return app;
}
