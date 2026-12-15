import { randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, eq, gt, inArray, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { familyAccessRequests, familyMembers, familyReferenceCodes, familySessions, familyUnitMembers } from '../db/schema.js';
import { bearerToken, hashToken } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import type { RateLimiter } from '../lib/rate-limit.js';
import type { AccountAudit, AccountOptions, FamilyTransaction } from './account.js';
import { relationshipType } from './access/routes.js';

const redemption = z.object({
  code: z.string().max(64).transform(code => code.replace(/[\s-]/g, '').toUpperCase())
    .pipe(z.string().regex(/^[0-9A-F]{20}$/)),
  relationship: relationshipType,
}).strict();

async function sessionMember(tx: FamilyTransaction, request: FastifyRequest) {
  const token = bearerToken(request.headers.authorization);
  if (!token) throw new ApiError('unauthorized', 'Sign in first.');
  const [member] = await tx.select({
    id: familyMembers.id,
    status: familyMembers.status,
    requiresReference: familyMembers.requiresReference,
    canCreateFamily: familyMembers.canCreateFamily,
    memorialPublicId: familyMembers.memorialPublicId,
  }).from(familyMembers).innerJoin(familySessions, eq(familySessions.memberId, familyMembers.id))
    .where(and(eq(familySessions.id, hashToken(token)), gt(familySessions.expiresAt, new Date())))
    .for('update', { of: familyMembers });
  if (!member) throw new ApiError('unauthorized', 'Sign in first.');
  return member;
}

export function registerReferenceRoutes(app: FastifyInstance, db: AccountOptions['db'], limiter: RateLimiter, audit: AccountAudit) {
  app.post('/reference/issue', async (request, reply) => {
    const data = await db.transaction(async tx => {
      const member = await sessionMember(tx, request);
      if (member.status !== 'approved' || !member.memorialPublicId) {
        throw new ApiError('ACCESS_REQUIRED', 'An approved family account linked to a memorial is required.');
      }
      // Families approve each relative. A direct code would skip that decision.
      const [unit] = await tx.select({ id: familyUnitMembers.unitId }).from(familyUnitMembers)
        .where(and(eq(familyUnitMembers.memberId, member.id), inArray(familyUnitMembers.status, ['pending', 'joined'])));
      if (unit || member.canCreateFamily) throw new ApiError('CONFLICT', 'Use your family code instead.');
      if (!await limiter.consume('reference:issue:' + member.id, 12, 86400)) {
        throw new ApiError('rate_limited', 'Try again later.');
      }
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
      return { code: raw.match(/.{4}/g)?.join('-') ?? raw, expiresAt: values.expiresAt };
    });
    return reply.header('Cache-Control', 'no-store').code(201).send({ data });
  });

  app.post('/reference/redeem', async (request, reply) => {
    const input = redemption.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter a valid family reference code and relationship.');
    await db.transaction(async tx => {
      const member = await sessionMember(tx, request);
      if (member.status !== 'pending_review' || !member.requiresReference || member.memorialPublicId) {
        throw new ApiError('CONFLICT', 'This account cannot redeem a family reference code.');
      }
      if (!await limiter.consume('reference:redeem:' + member.id, 10, 900)) {
        throw new ApiError('rate_limited', 'Try again later.');
      }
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

      await tx.update(familyMembers).set({
        status: 'approved', requiresReference: false, joinedThroughMemberId: issuer.id,
        memorialPublicId: used.memorialPublicId, relationship: input.data.relationship,
        verifiedAt: now, updatedAt: now,
      }).where(eq(familyMembers.id, member.id));
      await tx.insert(familyAccessRequests).values({
        memberId: member.id, status: 'approved', relationshipType: input.data.relationship,
        memorialPublicId: used.memorialPublicId,
        reference: 'ATH-FAM-' + randomBytes(10).toString('hex').toUpperCase(),
      });
      await audit(tx, member.id, 'membership.reference_redeemed');
    });
    return reply.code(204).send();
  });
}
