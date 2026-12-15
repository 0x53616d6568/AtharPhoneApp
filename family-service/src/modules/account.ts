import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, eq, gt, lt, ne, or, sql } from 'drizzle-orm';
import { Secret, TOTP } from 'otpauth';
import { z } from 'zod';
import type { createDatabase } from '../db/client.js';
import { familyActivations, familyAuditLog, familyDeliveries, familyFactors, familyMembers, familyRecoveryGrants, familySessions } from '../db/schema.js';
import { bearerToken, hashToken, newToken } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import type { RateLimiter } from '../lib/rate-limit.js';
import { openField, phoneNumber, sealField } from '../lib/private-fields.js';
import { registerStaffRoutes } from './staff.js';
import { registerMemoryRoutes } from './memories.js';
import { registerReferenceRoutes } from './reference.js';
import { registerFounderRoutes } from './founders.js';
import { registerFamilyRoutes } from './families.js';
import { registerChatRoutes } from './chat.js';
import { approveMembership } from './membership.js';
import { typedCode } from '../lib/codes.js';

export type AccountOptions = {
  db: ReturnType<typeof createDatabase>;
  authKey: string;
  ttlHours: number;
  staffKey?: string;
};
export type FamilyTransaction = Parameters<Parameters<AccountOptions['db']['transaction']>[0]>[0];
export type AccountAudit = (tx: FamilyTransaction, memberId: string, action: string, staffId?: string) => Promise<void>;
const derive = promisify(scrypt);
const phone = z.string().max(32).transform(phoneNumber).pipe(z.string().regex(/^\+[1-9]\d{7,14}$/));
const password = z.string().min(1).max(128);
const factorCode = z.string().trim().toUpperCase().regex(/^(\d{6}|[A-F0-9]{16})$/);
const login = z.union([
  z.object({ phone, password, code: factorCode.optional() }).strict(),
  z.object({ email: z.email().max(254), password, code: factorCode.optional() }).strict(),
]);
const register = z.object({
  phone,
  password: z.string().min(15).max(128),
  displayName: z.string().trim().min(1).max(80).regex(/^[^\p{Cc}]+$/u),
  locale: z.enum(['ar','fr','en']).default('ar'),
}).strict();

async function validPassword(password: string, encoded: string | null | undefined) {
  const [salt = '0'.repeat(32), expected = '0'.repeat(128)] = (encoded ?? '').split(':');
  const validHash = /^[a-f0-9]{32}$/.test(salt) && /^[a-f0-9]{128}$/.test(expected);
  const candidate = await derive(password, validHash ? salt : '0'.repeat(32), 64) as Buffer;
  return timingSafeEqual(candidate, Buffer.from(validHash ? expected : '0'.repeat(128), 'hex')) && validHash;
}

async function passwordHashFor(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64) as Buffer).toString('hex');
}

function codeStep(secret: string, token: string) {
  const timestamp = Date.now();
  const offset = new TOTP({ secret }).validate({ token, timestamp, window: 1 });
  return offset === null ? null : Math.floor(timestamp / 30000) + offset;
}

export function registerAccountRoutes(app: FastifyInstance, { db, authKey, ttlHours, staffKey }: AccountOptions, limiter: RateLimiter) {
  const digest = (value: string) => createHmac('sha256', Buffer.from(authKey, 'hex')).update(value).digest('hex');
  const take = async (bucket: string, limit: number) => {
    if (!await limiter.consume(bucket, limit, 900)) throw new ApiError('rate_limited', 'Try again later.');
  };
  const audit: AccountAudit = async (tx, memberId, action, staffId) => {
    await tx.execute(sql`select pg_advisory_xact_lock(75188310)`);
    const [last] = await tx.select({ hash: familyAuditLog.hash, at: familyAuditLog.at })
      .from(familyAuditLog).orderBy(sql`${familyAuditLog.at} desc`).limit(1);
    const at = new Date(Math.max(Date.now(), (last?.at.getTime() ?? 0) + 1));
    const prevHash = last?.hash ?? '';
    const fields = { at, actorId: staffId ?? memberId, actorKind: staffId ? 'staff' : 'member',
      action, entity: 'family_member',
      entityId: memberId, summary: '', prevHash };
    await tx.insert(familyAuditLog).values({ ...fields, hash: digest(JSON.stringify(fields)) });
  };
  const ipLimit = (request: FastifyRequest, action: string, limit: number) =>
    take(action + ':ip:' + digest((process.env.FAMILY_TRUST_CADDY === 'true' &&
      request.headers['x-athar-client-ip']?.toString()) || request.ip), limit);
  if (staffKey) {
    registerStaffRoutes(app, db, authKey, staffKey, audit);
    registerFounderRoutes(app, db, authKey, staffKey, audit, digest);
  }
  registerFamilyRoutes(app, db, authKey, limiter, audit, digest);
  registerChatRoutes(app, db, authKey, limiter, audit);
  registerMemoryRoutes(app, db, authKey, limiter, audit);
  registerReferenceRoutes(app, db, limiter, audit);
  const activeSession = async (tx: FamilyTransaction, request: FastifyRequest) => {
    const token = bearerToken(request.headers.authorization);
    if (!token) throw new ApiError('unauthorized', 'Sign in first.');
    const id = hashToken(token);
    const [member] = await tx.select({ id: familyMembers.id, passwordHash: familyMembers.passwordHash, status: familyMembers.status })
      .from(familyMembers).innerJoin(familySessions, eq(familySessions.memberId, familyMembers.id))
      .where(and(eq(familySessions.id, id), gt(familySessions.expiresAt, new Date())))
      .for('update', { of: familyMembers });
    if (!member || ['suspended','revoked'].includes(member.status)) throw new ApiError('unauthorized', 'Sign in first.');
    return { ...member, sessionId: id };
  };

  app.post('/auth/mfa/setup', async request => {
    await ipLimit(request, 'mfa-setup', 12);
    const input = z.object({ password }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter your password.');
    return db.transaction(async tx => {
      const member = await activeSession(tx, request);
      await take('mfa-setup:' + member.id, 5);
      if (!await validPassword(input.data.password, member.passwordHash)) throw new ApiError('unauthorized', 'Invalid sign-in details.');
      const [factor] = await tx.select().from(familyFactors).where(eq(familyFactors.memberId, member.id));
      if (factor?.enabled) throw new ApiError('CONFLICT', 'Authenticator already enabled.');
      const secret = new Secret({ size: 20 }).base32;
      const recovery = Array.from({ length: 6 }, () => randomBytes(8).toString('hex').toUpperCase());
      const recoveryHashes = recovery.map(code => digest('recovery:' + member.id + ':' + code));
      const encrypted = sealField(secret, authKey, 'factor:' + member.id);
      await tx.insert(familyFactors).values({ memberId: member.id, secret: encrypted, recoveryHashes })
        .onConflictDoUpdate({ target: familyFactors.memberId, set: { secret: encrypted, recoveryHashes } });
      return { data: { secret, recovery } };
    });
  });

  app.post('/auth/mfa/confirm', async (request, reply) => {
    await ipLimit(request, 'mfa-confirm', 30);
    const input = z.object({ code: z.string().regex(/^\d{6}$/) }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter six digits.');
    await db.transaction(async tx => {
      const member = await activeSession(tx, request);
      await take('mfa-confirm:' + member.id, 10);
      const [factor] = await tx.select().from(familyFactors).where(eq(familyFactors.memberId, member.id));
      if (!factor || factor.enabled) throw new ApiError('CONFLICT', 'Begin authenticator setup first.');
      const step = codeStep(openField(factor.secret, authKey, 'factor:' + member.id), input.data.code);
      if (step === null) throw new ApiError('unauthorized', 'Invalid authenticator code.');
      await tx.update(familyFactors).set({ enabled: true, lastStep: step }).where(eq(familyFactors.memberId, member.id));
      await tx.delete(familySessions).where(and(eq(familySessions.memberId, member.id), ne(familySessions.id, member.sessionId)));
      await audit(tx, member.id, 'account.mfa_enabled');
    });
    return reply.code(204).send();
  });

  app.post('/auth/sessions/revoke-others', async (request, reply) => {
    await db.transaction(async tx => {
      const member = await activeSession(tx, request);
      await tx.delete(familySessions).where(and(eq(familySessions.memberId, member.id), ne(familySessions.id, member.sessionId)));
      await audit(tx, member.id, 'account.sessions_revoked');
    });
    return reply.code(204).send();
  });

  app.post('/auth/register', async (request, reply) => {
    await ipLimit(request, 'signup', 8);
    const input = register.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid registration details.');
    const { phone, password, displayName, locale } = input.data;
    const key = digest('phone:' + phone);
    const passwordHash = await passwordHashFor(password);
    await db.transaction(async tx => {
      const [member] = await tx.insert(familyMembers).values({ displayName, locale, loginKey: key, passwordHash, requiresReference: true,
        contactPhone: sealField(phone, authKey, 'contact:' + key) })
        .onConflictDoNothing({ target: familyMembers.loginKey }).returning({ id: familyMembers.id });
      if (member) await audit(tx, member.id, 'account.registered');
    });
    return reply.code(202).send({ data: { accepted: true } });
  });

  /** First sign-in of an imported account: the holder chooses the password, nobody sends one. */
  app.post('/auth/activate', async (request, reply) => {
    await ipLimit(request, 'activate', 20);
    const input = z.object({ code: typedCode(16), password: z.string().min(15).max(128) })
      .strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter the activation code and a password of at least 15 characters.');
    const invalidCode = () => new ApiError('unauthorized', 'This activation code is invalid or expired.');
    const live = and(eq(familyActivations.tokenHash, hashToken(input.data.code)), gt(familyActivations.expiresAt, new Date()));
    const [candidate] = await db.select({ memberId: familyActivations.memberId }).from(familyActivations).where(live);
    if (!candidate) throw invalidCode();
    const passwordHash = await passwordHashFor(input.data.password);
    await db.transaction(async tx => {
      const [member] = await tx.select().from(familyMembers).where(eq(familyMembers.id, candidate.memberId)).for('update');
      const [used] = await tx.delete(familyActivations).where(live).returning();
      if (!member || !used || member.passwordHash || ['suspended','revoked'].includes(member.status)) throw invalidCode();
      await tx.update(familyMembers).set({ passwordHash, updatedAt: new Date() }).where(eq(familyMembers.id, member.id));
      await tx.delete(familyDeliveries).where(eq(familyDeliveries.memberId, member.id));
      // Without a confirmed martyr the account stays under review until staff link one.
      if (member.memorialPublicId) {
        await approveMembership(tx, member.id, { memorialPublicId: member.memorialPublicId, relationship: 'relative' });
      }
      await audit(tx, member.id, 'account.activated');
    });
    return reply.code(204).send();
  });

  app.post('/auth/login', async (request) => {
    await ipLimit(request, 'login', 45);
    const input = login.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid sign-in details.');
    const key = digest('phone' in input.data ? 'phone:' + input.data.phone : 'email:' + input.data.email.toLowerCase());
    await take('login:account:' + key, 10);
    const [member] = await db.select().from(familyMembers)
      .where(or(eq(familyMembers.loginKey, key), eq(familyMembers.emailKey, key))).limit(1);
    const valid = await validPassword(input.data.password, member?.passwordHash);
    if (!member || !valid || ['suspended','revoked'].includes(member.status)) {
      if (member) await db.transaction(tx => audit(tx, member.id, 'account.login_failed'));
      throw new ApiError('unauthorized', 'Invalid sign-in details.');
    }
    const token = newToken();
    const outcome = await db.transaction(async tx => {
      const [active] = await tx.select({ status: familyMembers.status }).from(familyMembers)
        .where(eq(familyMembers.id, member.id)).for('update');
      if (!active || ['suspended','revoked'].includes(active.status)) throw new ApiError('unauthorized', 'Invalid sign-in details.');
      const [factor] = await tx.select().from(familyFactors).where(eq(familyFactors.memberId, member.id));
      if (factor?.enabled) {
        if (!input.data.code) return 'required';
        if (input.data.code.length === 16) {
          const codeHash = digest('recovery:' + member.id + ':' + input.data.code);
          if (!factor.recoveryHashes.includes(codeHash)) {
            await audit(tx, member.id, 'account.mfa_failed');
            return 'invalid';
          }
          await tx.update(familyFactors).set({ recoveryHashes: factor.recoveryHashes.filter(hash => hash !== codeHash) })
            .where(eq(familyFactors.memberId, member.id));
          await audit(tx, member.id, 'account.mfa_recovered');
        } else {
          const step = codeStep(openField(factor.secret, authKey, 'factor:' + member.id), input.data.code);
          if (step === null || step <= factor.lastStep) {
            await audit(tx, member.id, 'account.mfa_failed');
            return 'invalid';
          }
          await tx.update(familyFactors).set({ lastStep: step }).where(eq(familyFactors.memberId, member.id));
        }
      }
      await tx.delete(familySessions).where(and(eq(familySessions.memberId, member.id), lt(familySessions.expiresAt, new Date())));
      await tx.insert(familySessions).values({ id: hashToken(token), memberId: member.id, expiresAt: new Date(Date.now() + ttlHours * 3600000) });
      await audit(tx, member.id, 'account.login');
      return 'verified';
    });
    if (outcome === 'required') return { data: { mfaRequired: true } };
    if (outcome === 'invalid') throw new ApiError('unauthorized', 'Invalid authenticator code.');
    return { data: { token } };
  });

  app.post('/auth/logout', async (request, reply) => {
    const token = bearerToken(request.headers.authorization);
    if (token) await db.transaction(async tx => {
      const [session] = await tx.delete(familySessions).where(eq(familySessions.id, hashToken(token))).returning();
      if (session) await audit(tx, session.memberId, 'account.logout');
    });
    return reply.code(204).send();
  });

  app.post('/auth/recover', async (request, reply) => {
    await ipLimit(request, 'assisted-recovery', 10);
    const input = z.object({ code: z.string().trim().toUpperCase().regex(/^[0-9A-F]{32}$/),
      password: z.string().min(15).max(128) }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Enter a recovery code and new password.');
    const codeHash = hashToken(input.data.code);
    const [candidate] = await db.select({ memberId: familyRecoveryGrants.memberId }).from(familyRecoveryGrants)
      .where(and(eq(familyRecoveryGrants.tokenHash, codeHash), gt(familyRecoveryGrants.expiresAt, new Date())));
    if (!candidate) throw new ApiError('unauthorized', 'Invalid or expired recovery code.');
    const passwordHash = await passwordHashFor(input.data.password);
    await db.transaction(async tx => {
      const [member] = await tx.select({ status: familyMembers.status }).from(familyMembers)
        .where(eq(familyMembers.id, candidate.memberId)).for('update');
      if (member?.status !== 'approved') throw new ApiError('unauthorized', 'Invalid or expired recovery code.');
      const [used] = await tx.delete(familyRecoveryGrants)
        .where(and(eq(familyRecoveryGrants.memberId, candidate.memberId), eq(familyRecoveryGrants.tokenHash, codeHash),
          gt(familyRecoveryGrants.expiresAt, new Date()))).returning();
      if (!used) throw new ApiError('unauthorized', 'Invalid or expired recovery code.');
      await tx.update(familyMembers).set({ passwordHash, updatedAt: new Date() }).where(eq(familyMembers.id, candidate.memberId));
      await tx.delete(familyFactors).where(eq(familyFactors.memberId, candidate.memberId));
      await tx.delete(familySessions).where(eq(familySessions.memberId, candidate.memberId));
      await audit(tx, candidate.memberId, 'account.recovered_by_staff_grant');
    });
    return reply.code(204).send();
  });
}
