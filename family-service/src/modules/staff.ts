import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, desc, eq, gt, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { familyAccessRequests as requests, familyMembers as members, familySessions,
  familyMemories, familyMemoryMedia, familyRecoveryGrants, familyUnitMembers } from '../db/schema.js';
import { bearerToken, hashToken } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import { openField } from '../lib/private-fields.js';
import type { AccountAudit, AccountOptions } from './account.js';
import { readMemoryMedia } from './memories.js';
import { sendPrivateMedia } from '../lib/private-media-response.js';

const open = ['pending_review', 'needs_information'] as const;
const decision = z.object({
  requestId: z.uuid(),
  status: z.enum(['approved','needs_information','rejected','revoked']),
  memorialPublicId: z.string().regex(/^[A-Za-z0-9-]{1,32}$/).optional(),
  note: z.string().trim().max(500).default(''),
  actor: z.string().regex(/^\d{1,16}$/),
}).strict();

export function registerStaffRoutes(app: FastifyInstance, db: AccountOptions['db'], authKey: string,
  staffKey: string, audit: AccountAudit) {
  if (!/^[a-f0-9]{64}$/i.test(staffKey) || staffKey === authKey) throw Error('Invalid family staff key');
  const expected = Buffer.from(hashToken(staffKey), 'hex');
  const requireStaff = (request: FastifyRequest) => {
    const token = bearerToken(request.headers.authorization);
    if (!token || !timingSafeEqual(expected, Buffer.from(hashToken(token), 'hex'))) {
      throw new ApiError('unauthorized', 'Staff access required.');
    }
  };
  app.get('/internal/memories', async request => {
    requireStaff(request);
    const rows = await db.select({ id: familyMemories.id, body: familyMemories.body, owner: members.id,
      displayName: members.displayName, sharedAt: familyMemories.sharedAt, media: familyMemoryMedia.mime })
      .from(familyMemories).innerJoin(members, eq(familyMemories.memberId, members.id))
      .leftJoin(familyMemoryMedia, eq(familyMemoryMedia.memoryId, familyMemories.id))
      .where(and(eq(members.status, 'approved'), gt(familyMemories.sharedAt, new Date(0))))
      .orderBy(desc(familyMemories.sharedAt)).limit(100);
    return { data: rows.map(({ owner, body, ...row }) => ({ ...row, body: openField(body, authKey, 'memory:' + owner) })) };
  });
  app.get('/internal/memories/:id/media', async (request, reply) => {
    requireStaff(request);
    const params = z.object({ id: z.uuid() }).safeParse(request.params);
    if (!params.success) throw new ApiError('NOT_FOUND', 'Attachment not found.');
    const media = await db.transaction(tx => readMemoryMedia(tx, params.data.id, authKey));
    return sendPrivateMedia(reply, media, request.headers.range);
  });

  app.post('/internal/recovery', async request => {
    requireStaff(request);
    const input = z.object({ requestId: z.uuid(), actor: z.string().regex(/^\d{1,16}$/), identityChecked: z.literal(true) })
      .strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Verify the identity first.');
    const code = randomBytes(16).toString('hex').toUpperCase();
    await db.transaction(async tx => {
      const [member] = await tx.select({ id: members.id }).from(members)
        .innerJoin(requests, eq(requests.memberId, members.id))
        .where(and(eq(requests.id, input.data.requestId), eq(requests.status, 'approved'), eq(members.status, 'approved')))
        .for('update', { of: members });
      if (!member) throw new ApiError('NOT_FOUND', 'Approved account not found.');
      const grant = { tokenHash: hashToken(code), expiresAt: new Date(Date.now() + 20 * 60000) };
      await tx.insert(familyRecoveryGrants).values({ memberId: member.id, ...grant })
        .onConflictDoUpdate({ target: familyRecoveryGrants.memberId, set: grant });
      await audit(tx, member.id, 'account.recovery_issued', input.data.actor);
    });
    return { data: { code } };
  });

  app.get('/internal/reviews', async request => {
    requireStaff(request);
    const rows = await db.select({
      id: requests.id, status: requests.status, reference: requests.reference, relationship: requests.relationshipType,
      note: requests.note, memorialPublicId: requests.memorialPublicId, displayName: members.displayName,
      loginKey: members.loginKey, contactPhone: members.contactPhone,
    }).from(requests).innerJoin(members, eq(members.id, requests.memberId))
      .where(inArray(requests.status, [...open, 'approved'])).orderBy(desc(requests.submittedAt)).limit(100);
    return { data: rows.map(({ loginKey, contactPhone, ...row }) => ({
      ...row, phone: contactPhone && loginKey ? openField(contactPhone, authKey, 'contact:' + loginKey) : null,
    })) };
  });

  app.post('/internal/reviews', async (request, reply) => {
    requireStaff(request);
    const input = decision.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid review.');
    const { requestId, status, memorialPublicId, actor, note } = input.data;
    if (status === 'approved' && !memorialPublicId) throw new ApiError('invalid_parameter', 'Select a memorial.');
    if (status === 'needs_information' && !note) throw new ApiError('invalid_parameter', 'Enter a clarification.');
    await db.transaction(async tx => {
      const [target] = await tx.select({ memberId: requests.memberId }).from(requests).where(eq(requests.id, requestId));
      if (!target) throw new ApiError('NOT_FOUND', 'Request not found.');
      const [member] = await tx.select({ status: members.status, requiresReference: members.requiresReference }).from(members)
        .where(eq(members.id, target.memberId)).for('update');
      if (!member || member.status === 'suspended' || member.status === 'revoked') {
        throw new ApiError('CONFLICT', 'Membership is inactive.');
      }
      if ((status === 'revoked') !== (member.status === 'approved')) {
        throw new ApiError('CONFLICT', 'The membership is in a different state.');
      }
      if (status === 'approved' && member.requiresReference) {
        throw new ApiError('CONFLICT', 'A family reference code is required.');
      }
      const [row] = await tx.update(requests).set({
        status, reviewerNote: note, updatedAt: new Date(), ...(status === 'approved' ? { memorialPublicId } : {}),
      }).where(and(eq(requests.id, requestId), inArray(requests.status, status === 'revoked' ? ['approved'] : [...open]))).returning();
      if (!row) throw new ApiError('CONFLICT', 'The request was already handled.');
      await tx.update(members).set({
        status, updatedAt: new Date(), verifiedAt: status === 'approved' ? new Date() : null,
        memorialPublicId: status === 'approved' ? memorialPublicId : null,
        ...(status === 'approved' ? { relationship: row.relationshipType } : {}),
      }).where(eq(members.id, target.memberId));
      if (status === 'revoked') {
        await tx.delete(familySessions).where(eq(familySessions.memberId, target.memberId));
        await tx.update(familyUnitMembers).set({ status: 'removed', role: 'member', decidedAt: new Date() })
          .where(eq(familyUnitMembers.memberId, target.memberId));
      }
      await audit(tx, target.memberId, 'membership.' + status, actor);
    });
    return reply.code(204).send();
  });
}
