/**
 * Imported accounts ("founders"): the only accounts allowed to create a family.
 *
 * A staff client sends the rows of a file here. This module owns every check,
 * so the preview and the real import cannot disagree. No password is ever
 * generated: each account gets a single-use activation code.
 */
import { randomUUID, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, desc, eq, inArray, isNull, or } from 'drizzle-orm';
import { z } from 'zod';
import { familyActivations, familyDeliveries, familyImportBatches, familyMembers, familyUnits } from '../db/schema.js';
import { bearerToken, hashToken } from '../lib/auth.js';
import { groupCode, newCode } from '../lib/codes.js';
import { ApiError } from '../lib/errors.js';
import { openField, phoneNumber, sealField } from '../lib/private-fields.js';
import type { AccountAudit, AccountOptions, FamilyTransaction } from './account.js';
import { approveMembership } from './membership.js';

export const MAX_ROWS = 500;
const ACTIVATION_DAYS = 14;

export type ImportIssue =
  | 'name_missing' | 'contact_missing' | 'duplicate_in_file' | 'account_exists'
  | 'phone_missing' | 'phone_invalid' | 'email_missing' | 'email_invalid'
  | 'memorial_missing' | 'memorial_shared';
/** These rows cannot become an account. Every other issue is a warning. */
const blocking: ImportIssue[] = ['name_missing', 'contact_missing', 'duplicate_in_file', 'account_exists'];

const actor = z.string().regex(/^\d{1,16}$/);
const memorialId = z.string().regex(/^[A-Za-z0-9-]{1,32}$/);
const importBody = z.object({
  actor,
  fileHash: z.string().regex(/^[a-f0-9]{64}$/),
  dryRun: z.boolean(),
  acceptIssues: z.boolean().default(false),
  rows: z.array(z.object({
    line: z.number().int().positive(),
    fullName: z.string().max(200),
    phone: z.string().max(64),
    email: z.string().max(254),
    memorialPublicId: memorialId.nullable(),
  }).strict()).min(1).max(MAX_ROWS),
}).strict();

const validName = (value: string) => value.length > 0 && value.length <= 80 && !/\p{Cc}/u.test(value);

/** Spreadsheets drop the leading "+", so 216######## is also a Tunisian number. */
export function importPhone(value: string): string | null {
  const phone = phoneNumber(value).replace(/^216(\d{8})$/, '+216$1');
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

export function registerFounderRoutes(app: FastifyInstance, db: AccountOptions['db'], authKey: string, staffKey: string,
  audit: AccountAudit, digest: (value: string) => string) {
  const expected = Buffer.from(hashToken(staffKey), 'hex');
  const requireStaff = (request: FastifyRequest) => {
    const token = bearerToken(request.headers.authorization);
    if (!token || !timingSafeEqual(expected, Buffer.from(hashToken(token), 'hex'))) {
      throw new ApiError('unauthorized', 'Staff access required.');
    }
  };

  async function inspect(tx: FamilyTransaction, rows: z.infer<typeof importBody>['rows']) {
    const parsed = rows.map(row => {
      const fullName = row.fullName.normalize('NFC').replace(/\s+/g, ' ').trim();
      const rawPhone = row.phone.trim();
      const rawEmail = row.email.trim().toLowerCase();
      const phone = rawPhone ? importPhone(rawPhone) : null;
      const email = rawEmail && z.email().safeParse(rawEmail).success ? rawEmail : null;
      const issues: ImportIssue[] = [];
      if (!validName(fullName)) issues.push('name_missing');
      if (!phone) issues.push(rawPhone ? 'phone_invalid' : 'phone_missing');
      if (!email) issues.push(rawEmail ? 'email_invalid' : 'email_missing');
      if (!phone && !email) issues.push('contact_missing');
      if (!row.memorialPublicId) issues.push('memorial_missing');
      return { line: row.line, fullName, phone, email, memorialPublicId: row.memorialPublicId, issues,
        phoneKey: phone && digest('phone:' + phone), emailKey: email && digest('email:' + email) };
    });

    const keys = parsed.flatMap(row => [row.phoneKey, row.emailKey]).filter(key => key !== null);
    const existing = new Set(keys.length ? (await tx.select({ a: familyMembers.loginKey, b: familyMembers.emailKey }).from(familyMembers)
      .where(or(inArray(familyMembers.loginKey, keys), inArray(familyMembers.emailKey, keys)))).flatMap(row => [row.a, row.b]) : []);
    const memorials = parsed.map(row => row.memorialPublicId).filter(id => id !== null);
    const linked = new Set(memorials.length ? (await tx.select({ id: familyMembers.memorialPublicId }).from(familyMembers)
      .where(inArray(familyMembers.memorialPublicId, memorials))).map(row => row.id) : []);

    const seen = new Set<string>();
    for (const row of parsed) {
      const own = [row.phoneKey, row.emailKey].filter(key => key !== null);
      if (own.some(key => seen.has(key))) row.issues.push('duplicate_in_file');
      if (own.some(key => existing.has(key))) row.issues.push('account_exists');
      // A skipped line must not block or flag a later line that is complete.
      if (!row.issues.some(issue => blocking.includes(issue))) own.forEach(key => seen.add(key));
    }
    const checked = parsed.map(row => ({ ...row, create: !row.issues.some(issue => blocking.includes(issue)) }));
    for (const row of checked) {
      const id = row.memorialPublicId;
      if (row.create && id && (linked.has(id) || checked.some(other => other !== row && other.create && other.memorialPublicId === id))) {
        row.issues.push('memorial_shared');
      }
    }
    return checked;
  }

  /** Replaces any earlier code, so only the latest one works. */
  async function issueActivation(tx: FamilyTransaction, memberId: string) {
    const code = newCode(16);
    const values = { tokenHash: hashToken(code), expiresAt: new Date(Date.now() + ACTIVATION_DAYS * 86_400_000) };
    await tx.insert(familyActivations).values({ memberId, ...values })
      .onConflictDoUpdate({ target: familyActivations.memberId, set: values });
    await tx.delete(familyDeliveries).where(eq(familyDeliveries.memberId, memberId));
    return code;
  }

  async function queueDelivery(tx: FamilyTransaction, memberId: string, code: string, contacts: { phone: string | null; email: string | null }) {
    for (const [channel, to] of [['sms', contacts.phone], ['email', contacts.email]] as const) {
      if (!to) continue;
      const id = randomUUID();
      await tx.insert(familyDeliveries).values({ id, memberId, channel,
        payload: sealField(JSON.stringify({ to, code }), authKey, 'delivery:' + id) });
    }
  }

  app.post('/internal/founders/import', { bodyLimit: 512 * 1024 }, async request => {
    requireStaff(request);
    const input = importBody.safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid import.');
    const { rows, dryRun, acceptIssues, fileHash } = input.data;
    const result = await db.transaction(async tx => {
      const checked = await inspect(tx, rows);
      if (dryRun) return checked;
      if (!acceptIssues && checked.some(row => row.issues.length)) {
        throw new ApiError('CONFLICT', 'The file has issues that were not acknowledged.');
      }
      const accepted = checked.filter(row => row.create);
      if (!accepted.length) throw new ApiError('VALIDATION', 'No row can be imported.');
      for (const row of accepted) {
        const loginKey = row.phoneKey ?? row.emailKey;
        const [member] = await tx.insert(familyMembers).values({
          displayName: row.fullName, loginKey, canCreateFamily: true, memorialPublicId: row.memorialPublicId,
          emailKey: row.emailKey,
          contactPhone: row.phone && sealField(row.phone, authKey, 'contact:' + loginKey),
          contactEmail: row.email && sealField(row.email, authKey, 'contact-email:' + loginKey),
        }).returning({ id: familyMembers.id });
        if (!member) throw new ApiError('server_error', 'Import failed.');
        await queueDelivery(tx, member.id, await issueActivation(tx, member.id), row);
        await audit(tx, member.id, 'account.imported', input.data.actor);
      }
      await tx.insert(familyImportBatches).values({ actor: input.data.actor, fileHash, total: rows.length,
        created: accepted.length, skipped: rows.length - accepted.length });
      return checked;
    });
    return { data: {
      applied: !dryRun,
      create: result.filter(row => row.create).length,
      skip: result.filter(row => !row.create).length,
      rows: result.map(({ line, create, issues }) => ({ line, create, issues })),
    } };
  });

  app.get('/internal/founders', async request => {
    requireStaff(request);
    const founders = await db.select({ id: familyMembers.id, displayName: familyMembers.displayName, status: familyMembers.status,
      memorialPublicId: familyMembers.memorialPublicId, passwordHash: familyMembers.passwordHash,
      loginKey: familyMembers.loginKey, contactPhone: familyMembers.contactPhone, contactEmail: familyMembers.contactEmail,
      expiresAt: familyActivations.expiresAt, family: familyUnits.name, createdAt: familyMembers.createdAt })
      .from(familyMembers).leftJoin(familyActivations, eq(familyActivations.memberId, familyMembers.id))
      .leftJoin(familyUnits, eq(familyUnits.creatorId, familyMembers.id))
      .where(eq(familyMembers.canCreateFamily, true)).orderBy(desc(familyMembers.createdAt)).limit(MAX_ROWS);
    const ids = founders.map(row => row.id);
    const deliveries = ids.length ? await db.select({ memberId: familyDeliveries.memberId, channel: familyDeliveries.channel,
      status: familyDeliveries.status }).from(familyDeliveries).where(inArray(familyDeliveries.memberId, ids)) : [];
    // Enough of the phone to recognise the person, never the full contact.
    return { data: founders.map(({ passwordHash, loginKey, contactPhone, contactEmail, ...row }) => ({
      ...row, activated: passwordHash !== null, hasEmail: contactEmail !== null,
      phoneEnd: contactPhone && loginKey ? openField(contactPhone, authKey, 'contact:' + loginKey).slice(-3) : null,
      deliveries: deliveries.filter(item => item.memberId === row.id).map(({ channel, status }) => ({ channel, status })),
    })) };
  });

  async function founder(tx: FamilyTransaction, id: string) {
    const [member] = await tx.select().from(familyMembers)
      .where(and(eq(familyMembers.id, id), eq(familyMembers.canCreateFamily, true))).for('update');
    if (!member) throw new ApiError('NOT_FOUND', 'Account not found.');
    if (['suspended', 'revoked'].includes(member.status)) throw new ApiError('CONFLICT', 'The account is inactive.');
    return member;
  }

  /** Sends a fresh code, or returns it once so staff can hand it over in person. */
  app.post('/internal/founders/activation', async request => {
    requireStaff(request);
    const input = z.object({ actor, memberId: z.uuid(), mode: z.enum(['send', 'hand']) }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid request.');
    const { mode } = input.data;
    const code = await db.transaction(async tx => {
      const member = await founder(tx, input.data.memberId);
      if (member.passwordHash) throw new ApiError('CONFLICT', 'The account is already active.');
      const fresh = await issueActivation(tx, member.id);
      if (mode === 'send') await queueDelivery(tx, member.id, fresh, {
        phone: member.contactPhone && openField(member.contactPhone, authKey, 'contact:' + member.loginKey),
        email: member.contactEmail && openField(member.contactEmail, authKey, 'contact-email:' + member.loginKey),
      });
      await audit(tx, member.id, 'account.activation_' + mode, input.data.actor);
      return fresh;
    });
    return { data: mode === 'hand' ? { code: groupCode(code) } : { queued: true } };
  });

  /** Links an imported account to its martyr when the file did not settle it. */
  app.post('/internal/founders/memorial', async (request, reply) => {
    requireStaff(request);
    const input = z.object({ actor, memberId: z.uuid(), memorialPublicId: memorialId }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid request.');
    const { memorialPublicId } = input.data;
    await db.transaction(async tx => {
      const member = await founder(tx, input.data.memberId);
      const [unit] = await tx.select({ id: familyUnits.id }).from(familyUnits).where(eq(familyUnits.creatorId, member.id));
      if (unit) throw new ApiError('CONFLICT', 'This account already created a family.');
      if (member.passwordHash) {
        await approveMembership(tx, member.id, { memorialPublicId, relationship: member.relationship || 'relative' });
      } else {
        await tx.update(familyMembers).set({ memorialPublicId, updatedAt: new Date() }).where(eq(familyMembers.id, member.id));
      }
      await audit(tx, member.id, 'account.memorial_linked', input.data.actor);
    });
    return reply.code(204).send();
  });

  /** Deletes an imported account that was never activated, for example a wrong row. */
  app.post('/internal/founders/cancel', async (request, reply) => {
    requireStaff(request);
    const input = z.object({ actor, memberId: z.uuid() }).strict().safeParse(request.body);
    if (!input.success) throw new ApiError('invalid_parameter', 'Invalid request.');
    await db.transaction(async tx => {
      const member = await founder(tx, input.data.memberId);
      const removed = await tx.delete(familyMembers)
        .where(and(eq(familyMembers.id, member.id), isNull(familyMembers.passwordHash))).returning({ id: familyMembers.id });
      if (!removed.length) throw new ApiError('CONFLICT', 'The account is already active.');
      await audit(tx, member.id, 'account.import_cancelled', input.data.actor);
    });
    return reply.code(204).send();
  });
}
