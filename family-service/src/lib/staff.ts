import { timingSafeEqual } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { bearerToken, hashToken } from './auth.js';
import { ApiError } from './errors.js';

/** The website's staff user id, recorded in the audit log. */
export const staffActor = z.string().regex(/^\d{1,16}$/);
export const memorialId = z.string().regex(/^[A-Za-z0-9-]{1,32}$/);

/** Every internal route calls this first. The comparison takes the same time whatever the key. */
export function staffGuard(staffKey: string) {
  const expected = Buffer.from(hashToken(staffKey), 'hex');
  return (request: FastifyRequest) => {
    const token = bearerToken(request.headers.authorization);
    if (!token || !timingSafeEqual(expected, Buffer.from(hashToken(token), 'hex'))) {
      throw new ApiError('unauthorized', 'Staff access required.');
    }
  };
}
