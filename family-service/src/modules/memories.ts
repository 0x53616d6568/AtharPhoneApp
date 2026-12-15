import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { and, desc, eq, gt, lte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { familyMediaUploads, familyMembers, familyMemories, familyMemoryMedia, familySessions } from '../db/schema.js';
import { bearerToken, hashToken } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import { openBytes, openField, sealBytes, sealField } from '../lib/private-fields.js';
import { maxMediaBytes, maxVideoBytes, prepareMedia } from '../lib/private-media.js';
import { sendPrivateMedia } from '../lib/private-media-response.js';
import type { AccountAudit, AccountOptions, FamilyTransaction } from './account.js';
import type { RateLimiter } from '../lib/rate-limit.js';

const memory = z.object({ body: z.string().trim().min(1).max(2000) }).strict();
const dailyLimit = 150_000_000;
const dayMs = 24 * 60 * 60 * 1000;

async function usedBytes(tx: FamilyTransaction, memberId: string, since: Date) {
  const [row] = await tx.select({ bytes: sql<number>`coalesce(sum(${familyMediaUploads.bytes}), 0)`.mapWith(Number) })
    .from(familyMediaUploads).where(and(eq(familyMediaUploads.memberId, memberId), gt(familyMediaUploads.uploadedAt, since)));
  return row?.bytes ?? 0;
}
export async function readMemoryMedia(tx: FamilyTransaction, id: string, privateKey: string, owner?: string) {
  const [row] = await tx.select({ mime: familyMemoryMedia.mime, ciphertext: familyMemoryMedia.ciphertext })
    .from(familyMemoryMedia).innerJoin(familyMemories, eq(familyMemoryMedia.memoryId, familyMemories.id))
    .innerJoin(familyMembers, eq(familyMemories.memberId, familyMembers.id))
    .where(and(eq(familyMemories.id, id), owner
      ? eq(familyMemories.memberId, owner)
      : and(eq(familyMembers.status, 'approved'), gt(familyMemories.sharedAt, new Date(0)))));
  if (!row) throw new ApiError('NOT_FOUND', 'Attachment not found.');
  return { mime: row.mime, bytes: openBytes(row.ciphertext, privateKey, 'media:' + id) };
}
export function registerMemoryRoutes(app: FastifyInstance, db: AccountOptions['db'], privateKey: string, limiter: RateLimiter, audit: AccountAudit) {
  const authorize = async (request: FastifyRequest, tx: FamilyTransaction) => {
    const token = bearerToken(request.headers.authorization);
    if (!token) throw new ApiError('unauthorized', 'Sign in first.');
    const [member] = await tx.select({ id: familyMembers.id, status: familyMembers.status })
      .from(familyMembers).innerJoin(familySessions, eq(familyMembers.id, familySessions.memberId))
      .where(and(eq(familySessions.id, hashToken(token)), gt(familySessions.expiresAt, new Date())))
      .for('share', { of: familyMembers });
    if (!member || member.status !== 'approved') throw new ApiError('ACCESS_REQUIRED', 'Membership approval required.');
    return member.id;
  };
  app.get('/memories', async request => db.transaction(async tx => {
    const owner = await authorize(request, tx);
    const rows = await tx.select({ memory: familyMemories, mime: familyMemoryMedia.mime })
      .from(familyMemories).leftJoin(familyMemoryMedia, eq(familyMemoryMedia.memoryId, familyMemories.id))
      .where(eq(familyMemories.memberId, owner))
      .orderBy(desc(familyMemories.createdAt)).limit(50);
    return { data: rows.map(({ memory: row, mime }) => ({ id: row.id, body: openField(row.body, privateKey, 'memory:' + owner),
      createdAt: row.createdAt, sharedAt: row.sharedAt, media: mime })) };
  }));
  app.post('/memories', async (request, reply) => {
    const input = memory.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter a memory.');
    await db.transaction(async tx => {
      const owner = await authorize(request, tx);
      if (!await limiter.consume('memory:' + owner, 20, 3600)) throw new ApiError('rate_limited', 'Try again later.');
      await tx.insert(familyMemories).values({ memberId: owner, body: sealField(input.data.body, privateKey, 'memory:' + owner) });
      await audit(tx, owner, 'memory.created');
    });
    return reply.code(201).send({ data: { saved: true } });
  });
  app.get('/memories/upload-budget', async request => db.transaction(async tx => {
    const memberId = await authorize(request, tx);
    const used = await usedBytes(tx, memberId, new Date(Date.now() - dayMs));
    return { data: { limitBytes: dailyLimit, usedBytes: used, remainingBytes: Math.max(0, dailyLimit - used) } };
  }));
  app.post('/memories/media', { bodyLimit: maxVideoBytes + 16384 }, async (request, reply) => {
    const params = z.object({ kind: z.enum(['photo', 'voice', 'video']) }).safeParse(request.query);
    if (!params.success || !request.isMultipart()) throw new ApiError('invalid_parameter', 'Choose a photo, voice recording or video.');
    const kind = params.data.kind;
    const owner = await db.transaction(tx => authorize(request, tx));
    if (!await limiter.consume('memory-media:' + owner, 8, 3600)) throw new ApiError('rate_limited', 'Try again later.');
    let bytes: Buffer | undefined;
    for await (const part of request.parts({ limits: { fileSize: kind === 'video' ? maxVideoBytes : maxMediaBytes } })) {
      if (part.type !== 'file' || part.fieldname !== 'file' || bytes) throw new ApiError('invalid_parameter', 'Send one file.');
      bytes = await part.toBuffer();
    }
    if (!bytes) throw new ApiError('invalid_parameter', 'Choose a file.');
    const size = bytes.length;
    await db.transaction(async tx => {
      if (await usedBytes(tx, owner, new Date(Date.now() - dayMs)) + size > dailyLimit) {
        throw new ApiError('daily_upload_limit', 'The 150 MB upload budget has been reached.');
      }
    });
    const prepared = await prepareMedia(bytes, kind);
    await db.transaction(async tx => {
      await authorize(request, tx);
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'family-upload:' + owner}, 0))`);
      const now = new Date();
      const since = new Date(now.getTime() - dayMs);
      if (await usedBytes(tx, owner, since) + size > dailyLimit) {
        throw new ApiError('daily_upload_limit', 'The 150 MB upload budget has been reached.');
      }
      await tx.delete(familyMediaUploads).where(and(eq(familyMediaUploads.memberId, owner), lte(familyMediaUploads.uploadedAt, since)));
      await tx.insert(familyMediaUploads).values({ memberId: owner, bytes: size, uploadedAt: now });
      const [row] = await tx.insert(familyMemories).values({ memberId: owner, body: sealField('', privateKey, 'memory:' + owner) })
        .returning({ id: familyMemories.id });
      if (!row) throw Error('Memory insert failed.');
      await tx.insert(familyMemoryMedia).values({ memoryId: row.id, mime: prepared.mime,
        ciphertext: sealBytes(prepared.bytes, privateKey, 'media:' + row.id) });
      await audit(tx, owner, 'memory.media_created');
    });
    return reply.code(201).send({ data: { saved: true } });
  });
  app.get('/memories/:id/media', async (request, reply) => {
    const params = z.object({ id: z.uuid() }).safeParse(request.params);
    if (!params.success) throw new ApiError('NOT_FOUND', 'Attachment not found.');
    const media = await db.transaction(async tx => readMemoryMedia(tx, params.data.id, privateKey, await authorize(request, tx)));
    return sendPrivateMedia(reply, media, request.headers.range);
  });
  app.post('/memories/:id/share', async (request, reply) => {
    const params = z.object({ id: z.uuid() }).safeParse(request.params);
    const input = z.object({ shared: z.boolean() }).strict().safeParse(request.body);
    if (!params.success || !input.success) throw new ApiError('invalid_parameter', 'Invalid sharing choice.');
    await db.transaction(async tx => {
      const owner = await authorize(request, tx);
      const [row] = await tx.update(familyMemories).set({ sharedAt: input.data.shared ? new Date() : null })
        .where(and(eq(familyMemories.id, params.data.id), eq(familyMemories.memberId, owner))).returning({ id: familyMemories.id });
      if (!row) throw new ApiError('NOT_FOUND', 'Memory not found.');
      await audit(tx, owner, input.data.shared ? 'memory.shared_with_foundation' : 'memory.sharing_stopped');
    });
    return reply.code(204).send();
  });
  const deleteMemory = async (request: FastifyRequest, reply: FastifyReply) => {
    const id = z.object({ id: z.uuid() }).safeParse(request.params);
    if (!id.success) throw new ApiError('NOT_FOUND', 'Memory not found.');
    await db.transaction(async tx => {
      const owner = await authorize(request, tx);
      const [row] = await tx.delete(familyMemories).where(and(eq(familyMemories.id, id.data.id), eq(familyMemories.memberId, owner))).returning();
      if (!row) throw new ApiError('NOT_FOUND', 'Memory not found.');
      await audit(tx, owner, 'memory.deleted');
    });
    return reply.code(204).send();
  };
  app.delete('/memories/:id', deleteMemory);
  // Mobile uses the same operation through the gateway's existing POST policy.
  app.post('/memories/:id/delete', deleteMemory);
}
