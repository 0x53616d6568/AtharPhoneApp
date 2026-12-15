/**
 * One private text chat per family.
 *
 * Joined members only, checked on every request. People see messages from the
 * moment they joined, and lose the chat the moment they are removed. There is
 * no staff route here: the Foundation has no page that reads these messages.
 */
import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, desc, eq, gte, lt, or } from 'drizzle-orm';
import { z } from 'zod';
import { familyMembers, familyUnitMembers, familyUnitMessages as messages } from '../db/schema.js';
import { ApiError } from '../lib/errors.js';
import { openField, sealField } from '../lib/private-fields.js';
import type { RateLimiter } from '../lib/rate-limit.js';
import type { AccountAudit, AccountOptions, FamilyTransaction } from './account.js';
import { lockSessionMember } from './membership.js';

const PAGE = 50;

export function registerChatRoutes(app: FastifyInstance, db: AccountOptions['db'], authKey: string, limiter: RateLimiter, audit: AccountAudit) {
  async function membership(tx: FamilyTransaction, request: FastifyRequest) {
    const member = await lockSessionMember(tx, request);
    const [row] = await tx.select({ unitId: familyUnitMembers.unitId, role: familyUnitMembers.role, since: familyUnitMembers.decidedAt })
      .from(familyUnitMembers).where(and(eq(familyUnitMembers.memberId, member.id), eq(familyUnitMembers.status, 'joined')));
    if (member.status !== 'approved' || !row?.since) throw new ApiError('ACCESS_REQUIRED', 'Join a family first.');
    return { memberId: member.id, unitId: row.unitId, role: row.role, since: row.since };
  }

  /** Newest first. `before` is the oldest message id already shown. */
  app.get('/family/messages', async request => {
    const query = z.object({ before: z.uuid().optional() }).safeParse(request.query);
    if (!query.success) throw new ApiError('invalid_parameter', 'Invalid page.');
    return { data: await db.transaction(async tx => {
      const me = await membership(tx, request);
      const visible = and(eq(messages.unitId, me.unitId), gte(messages.createdAt, me.since));
      const [cursor] = query.data.before ? await tx.select({ id: messages.id, at: messages.createdAt }).from(messages)
        .where(and(visible, eq(messages.id, query.data.before))) : [];
      if (query.data.before && !cursor) throw new ApiError('NOT_FOUND', 'Message not found.');
      const rows = await tx.select({ id: messages.id, body: messages.body, createdAt: messages.createdAt,
        senderId: messages.senderId, senderName: familyMembers.displayName })
        .from(messages).innerJoin(familyMembers, eq(familyMembers.id, messages.senderId))
        .where(and(visible, cursor
          ? or(lt(messages.createdAt, cursor.at), and(eq(messages.createdAt, cursor.at), lt(messages.id, cursor.id))) : undefined))
        .orderBy(desc(messages.createdAt), desc(messages.id)).limit(PAGE + 1);
      return {
        more: rows.length > PAGE,
        messages: rows.slice(0, PAGE).map(({ senderId, body, ...row }) => ({ ...row, mine: senderId === me.memberId,
          canDelete: senderId === me.memberId || me.role !== 'member', body: openField(body, authKey, 'chat:' + row.id) })),
      };
    }) };
  });

  /** A retry with the same clientMessageId never posts twice. */
  app.post('/family/messages', async (request, reply) => {
    const input = z.object({ body: z.string().trim().min(1).max(2000), clientMessageId: z.uuid() }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter a message of at most 2000 characters.');
    await db.transaction(async tx => {
      const me = await membership(tx, request);
      if (!await limiter.consume('chat:' + me.memberId, 30, 60)) throw new ApiError('rate_limited', 'Try again later.');
      const id = randomUUID();
      await tx.insert(messages).values({ id, unitId: me.unitId, senderId: me.memberId, createdAt: new Date(),
        clientMessageId: input.data.clientMessageId, body: sealField(input.data.body, authKey, 'chat:' + id) })
        .onConflictDoNothing({ target: [messages.senderId, messages.clientMessageId] });
    });
    return reply.code(204).send();
  });

  /** Your own messages. The creator and deputies can delete any. */
  app.post('/family/messages/delete', async (request, reply) => {
    const input = z.object({ id: z.uuid() }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid message.');
    await db.transaction(async tx => {
      const me = await membership(tx, request);
      const [removed] = await tx.delete(messages).where(and(eq(messages.id, input.data.id), eq(messages.unitId, me.unitId),
        gte(messages.createdAt, me.since), me.role === 'member' ? eq(messages.senderId, me.memberId) : undefined))
        .returning({ senderId: messages.senderId });
      if (!removed) throw new ApiError('NOT_FOUND', 'Message not found.');
      if (removed.senderId !== me.memberId) await audit(tx, me.memberId, 'family.message_removed');
    });
    return reply.code(204).send();
  });
}
