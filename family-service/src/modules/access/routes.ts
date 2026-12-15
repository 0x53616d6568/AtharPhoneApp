import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { bearerToken, hashToken } from '../../lib/auth.js';
import { ApiError } from '../../lib/errors.js';
import type { RateLimiter } from '../../lib/rate-limit.js';
import type { AccessRepository } from './repository.js';
import { resolveAccessState, type SessionMember } from './state.js';

export const relationshipType = z.enum([
  'mother',
  'father',
  'sibling',
  'spouse',
  'child',
  'relative',
  'friend',
  'other',
]);

const requestBody = z.object({
  relationshipType,
  memorialPublicId: z.string().trim().regex(/^[A-Za-z0-9-]{1,32}$/).optional(),
  note: z.string().trim().max(1000).optional(),
});

export type AccessDeps = {
  repo: AccessRepository;
  limiter: RateLimiter;
};

export function registerAccessRoutes(app: FastifyInstance, deps: AccessDeps): void {
  const memberOf = async (req: FastifyRequest): Promise<SessionMember | null> => {
    const token = bearerToken(req.headers.authorization);
    if (!token) return null;
    return deps.repo.memberForToken(hashToken(token));
  };

  const requireMember = async (req: FastifyRequest): Promise<SessionMember> => {
    const member = await memberOf(req);
    if (!member) throw new ApiError('unauthorized', 'A valid session is required.');
    return member;
  };

  const limit = async (
    memberId: string,
    action: string,
    max: number,
    windowSeconds: number,
  ): Promise<void> => {
    const allowed = await deps.limiter.consume(`${action}:${memberId}`, max, windowSeconds);
    if (!allowed) throw new ApiError('rate_limited', 'Too many requests. Try again later.');
  };

  const parse = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value);
    if (!result.success) {
      throw new ApiError(
        'invalid_parameter',
        result.error.issues[0]?.message ?? 'Invalid request body.',
      );
    }
    return result.data;
  };

  /**
   * Public. Returns only the caller's own state: no member list, no counts,
   * no group or post previews, whatever the status.
   */
  app.get('/access', async (req) => {
    const member = await memberOf(req);
    const request = member ? await deps.repo.latestRequest(member.id) : null;
    return {
      data: resolveAccessState({ authenticated: member !== null, member, request }),
    };
  });

  /** Creates the member's single open join request. */
  app.post('/access/request', async (req, reply) => {
    const member = await requireMember(req);
    if (member.requiresReference) throw new ApiError('ACCESS_REQUIRED', 'A family reference code is required.');
    await limit(member.id, 'access-request', 3, 86_400);

    if (member.status === 'approved') {
      throw new ApiError('CONFLICT', 'Membership is already approved.');
    }
    if (member.status === 'suspended' || member.status === 'revoked') {
      throw new ApiError('MEMBERSHIP_SUSPENDED', 'Membership is not active.');
    }
    if (await deps.repo.openRequest(member.id)) {
      throw new ApiError('CONFLICT', 'A request is already open.');
    }

    const input = parse(requestBody, req.body);
    const request = await deps.repo.createRequest(member.id, input);
    reply.code(201);
    return { data: resolveAccessState({ authenticated: true, member, request }) };
  });

  /** Answers a clarification request and returns the request to review. */
  app.post('/access/information', async (req, reply) => {
    const member = await requireMember(req);
    if (member.requiresReference) throw new ApiError('ACCESS_REQUIRED', 'A family reference code is required.');
    await limit(member.id, 'access-information', 5, 86_400);

    const open = await deps.repo.openRequest(member.id);
    if (!open || open.status !== 'needs_information') {
      throw new ApiError('CONFLICT', 'No clarification was requested.');
    }

    const input = parse(requestBody, req.body);
    const request = await deps.repo.updateRequest(open.id, input);
    reply.code(200);
    return {
      data: resolveAccessState({
        authenticated: true,
        member: { ...member, status: 'pending_review' },
        request,
      }),
    };
  });
}
