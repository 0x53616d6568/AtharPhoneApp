import { randomBytes } from 'node:crypto';
import { and, eq, gt, inArray } from 'drizzle-orm';
import type { FastifyRequest } from 'fastify';
import { familyAccessRequests, familyMembers, familySessions } from '../db/schema.js';
import { bearerToken, hashToken } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import type { FamilyTransaction } from './account.js';

export const isInactive = (status: string) => status === 'suspended' || status === 'revoked';

/** The signed-in member, locked for the rest of the transaction. */
export async function lockSessionMember(tx: FamilyTransaction, request: FastifyRequest) {
  const token = bearerToken(request.headers.authorization);
  if (!token) throw new ApiError('unauthorized', 'Sign in first.');
  const sessionId = hashToken(token);
  const [row] = await tx.select({ member: familyMembers }).from(familyMembers)
    .innerJoin(familySessions, eq(familySessions.memberId, familyMembers.id))
    .where(and(eq(familySessions.id, sessionId), gt(familySessions.expiresAt, new Date())))
    .for('update', { of: familyMembers });
  if (!row || isInactive(row.member.status)) throw new ApiError('unauthorized', 'Sign in first.');
  return { ...row.member, sessionId };
}

/**
 * Approves a member and records it as an access request, so the Foundation's
 * existing review, recovery and revocation tools cover every approved account.
 */
export async function approveMembership(tx: FamilyTransaction, memberId: string,
  input: { memorialPublicId: string; relationship: string; through?: string }) {
  const now = new Date();
  await tx.update(familyMembers).set({
    status: 'approved', requiresReference: false, memorialPublicId: input.memorialPublicId,
    relationship: input.relationship, verifiedAt: now, updatedAt: now,
    ...(input.through ? { joinedThroughMemberId: input.through } : {}),
  }).where(eq(familyMembers.id, memberId));
  const values = { status: 'approved' as const, memorialPublicId: input.memorialPublicId, updatedAt: now };
  const updated = await tx.update(familyAccessRequests).set(values).where(and(
    eq(familyAccessRequests.memberId, memberId),
    inArray(familyAccessRequests.status, ['pending_review', 'needs_information', 'approved']),
  )).returning({ id: familyAccessRequests.id });
  if (updated.length) return;
  await tx.insert(familyAccessRequests).values({ memberId, ...values, relationshipType: input.relationship,
    reference: 'ATH-FAM-' + randomBytes(10).toString('hex').toUpperCase() });
}
