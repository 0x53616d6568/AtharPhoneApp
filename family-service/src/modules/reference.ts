import { randomBytes } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { and, eq, gt, inArray, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { familyMembers, familyReferenceCodes, familyUnitMembers } from '../db/schema.js';
import { hashToken } from '../lib/auth.js';
import { groupCode } from '../lib/codes.js';
import { ApiError } from '../lib/errors.js';
import { enforceLimit, type RateLimiter } from '../lib/rate-limit.js';
import type { AccountAudit, AccountOptions } from './account.js';
import { relationshipType } from './access/routes.js';
import { approveMembership, lockSessionMember } from './membership.js';

const redemption = z.object({
  code: z.string().max(64).transform(code => code.replace(/[\s-]/g, '').toUpperCase())
    .pipe(z.string().regex(/^[0-9A-F]{20}$/)),
  relationship: relationshipType,
}).strict();

export function registerReferenceRoutes(app: FastifyInstance, db: AccountOptions['db'], limiter: RateLimiter, audit: AccountAudit) {
  app.post('/reference/issue', async (request, reply) => {
    const data = await db.transaction(async tx => {
      const member = await lockSessionMember(tx, request);
      if (member.status !== 'approved' || !member.memorialPublicId) {
        throw new ApiError('ACCESS_REQUIRED', 'An approved family account linked to a memorial is required.');
      }
      // Families approve each relative. A direct code would skip that decision.
      const [unit] = await tx.select({ id: familyUnitMembers.unitId }).from(familyUnitMembers)
        .where(and(eq(familyUnitMembers.memberId, member.id), inArray(familyUnitMembers.status, ['pending', 'joined'])));
      if (unit || member.canCreateFamily) throw new ApiError('CONFLICT', 'Use your family code instead.');
      await enforceLimit(limiter, 'reference:issue:' + member.id, 12, 86400);
      const raw = randomBytes(10).toString('hex').toUpperCase();
      const values = {
        codeHash: hashToken(raw),
        memorialPublicId: member.memorialPublicId,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        usedAt: null,
      };
      await tx.insert(familyReferenceCodes).values({ issuerId: member.id, ...values })
        .onConflictDoUpdate({ target: familyReferenceCodes.issuerId, set: values });
      await audit(tx, member.id, 'membership.reference_issued');
      return { code: groupCode(raw), expiresAt: values.expiresAt };
    });
    return reply.header('Cache-Control', 'no-store').code(201).send({ data });
  });

  app.post('/reference/redeem', async (request, reply) => {
    const input = redemption.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter a valid family reference code and relationship.');
    await db.transaction(async tx => {
      const member = await lockSessionMember(tx, request);
      if (member.status !== 'pending_review' || !member.requiresReference || member.memorialPublicId) {
        throw new ApiError('CONFLICT', 'This account cannot redeem a family reference code.');
      }
      await enforceLimit(limiter, 'reference:redeem:' + member.id, 10, 900);
      const invalidCode = () => new ApiError('NOT_FOUND', 'The family reference code is invalid, expired, or used.');
      const codeHash = hashToken(input.data.code);
      const [candidate] = await tx.select().from(familyReferenceCodes).where(eq(familyReferenceCodes.codeHash, codeHash));
      if (!candidate || candidate.issuerId === member.id) throw invalidCode();

      // Lock the issuer before updating the code, in the same order as issuance.
      const [issuer] = await tx.select({ id: familyMembers.id }).from(familyMembers).where(and(
        eq(familyMembers.id, candidate.issuerId),
        eq(familyMembers.status, 'approved'),
        eq(familyMembers.memorialPublicId, candidate.memorialPublicId),
      )).for('share');
      if (!issuer) throw invalidCode();
      const now = new Date();
      const [used] = await tx.update(familyReferenceCodes).set({ usedAt: now }).where(and(
        eq(familyReferenceCodes.issuerId, issuer.id),
        eq(familyReferenceCodes.codeHash, codeHash),
        isNull(familyReferenceCodes.usedAt),
        gt(familyReferenceCodes.expiresAt, now),
      )).returning({ memorialPublicId: familyReferenceCodes.memorialPublicId });
      if (!used) throw invalidCode();

      await approveMembership(tx, member.id, { memorialPublicId: used.memorialPublicId,
        relationship: input.data.relationship, through: issuer.id });
      await audit(tx, member.id, 'membership.reference_redeemed');
    });
    return reply.code(204).send();
  });
}
