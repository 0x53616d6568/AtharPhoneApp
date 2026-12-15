/**
 * Families: one creator, one reusable join code, and an approval for every relative.
 *
 * The code only lets someone ask. The creator or a deputy decides, so a code
 * forwarded to the wrong person never opens the family by itself.
 */
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { familyAccessRequests, familyMembers, familyUnitMembers as unitMembers, familyUnits } from '../db/schema.js';
import { groupCode, newCode, typedCode } from '../lib/codes.js';
import { ApiError } from '../lib/errors.js';
import { openField, sealField } from '../lib/private-fields.js';
import type { RateLimiter } from '../lib/rate-limit.js';
import { relationshipType } from './access/routes.js';
import type { AccountAudit, AccountOptions, FamilyTransaction } from './account.js';
import { approveMembership, lockSessionMember } from './membership.js';

const CODE_LENGTH = 8;
const familyName = z.string().trim().min(2).max(80).regex(/^[^\p{Cc}]+$/u);

export function registerFamilyRoutes(app: FastifyInstance, db: AccountOptions['db'], authKey: string, limiter: RateLimiter,
  audit: AccountAudit, digest: (value: string) => string) {
  const codeFields = () => {
    const code = newCode(CODE_LENGTH);
    const codeHash = digest('family-code:' + code);
    return { codeHash, codeSealed: sealField(code, authKey, 'family-code:' + codeHash) };
  };
  const limit = async (key: string, max: number, seconds: number) => {
    if (!await limiter.consume(key, max, seconds)) throw new ApiError('rate_limited', 'Try again later.');
  };
  const invalid = (message: string) => new ApiError('invalid_parameter', message);

  async function currentFamily(tx: FamilyTransaction, memberId: string) {
    const [row] = await tx.select({ unit: familyUnits, role: unitMembers.role, status: unitMembers.status })
      .from(unitMembers).innerJoin(familyUnits, eq(familyUnits.id, unitMembers.unitId))
      .where(and(eq(unitMembers.memberId, memberId), inArray(unitMembers.status, ['pending', 'joined'])));
    return row;
  }

  async function view(tx: FamilyTransaction, member: typeof familyMembers.$inferSelect) {
    const current = await currentFamily(tx, member.id);
    // Someone waiting learns only that they are waiting.
    if (current?.status === 'pending') return { state: 'waiting' };
    if (!current || member.status !== 'approved') {
      if (!member.canCreateFamily) return { state: 'none' };
      return { state: member.status === 'approved' && member.memorialPublicId ? 'can_create' : 'needs_memorial' };
    }
    const manages = current.role !== 'member';
    const people = await tx.select({ id: familyMembers.id, displayName: familyMembers.displayName, role: unitMembers.role,
      relationship: unitMembers.relationship, status: unitMembers.status, requestedAt: unitMembers.requestedAt })
      .from(unitMembers).innerJoin(familyMembers, eq(familyMembers.id, unitMembers.memberId))
      .where(and(eq(unitMembers.unitId, current.unit.id), inArray(unitMembers.status, manages ? ['pending', 'joined'] : ['joined'])))
      .orderBy(asc(unitMembers.requestedAt));
    const code = manages ? openField(current.unit.codeSealed, authKey, 'family-code:' + current.unit.codeHash) : null;
    return {
      state: 'joined', id: current.unit.id, name: current.unit.name, role: current.role, me: member.id,
      ...(code ? { code: groupCode(code) } : {}),
      members: people.filter(row => row.status === 'joined')
        .map(({ id, displayName, role, relationship }) => ({ id, displayName, role, relationship })),
      requests: people.filter(row => row.status === 'pending')
        .map(({ id, displayName, relationship, requestedAt }) => ({ id, displayName, relationship, requestedAt })),
    };
  }

  async function manager(tx: FamilyTransaction, request: FastifyRequest) {
    const member = await lockSessionMember(tx, request);
    const current = await currentFamily(tx, member.id);
    if (member.status !== 'approved' || current?.status !== 'joined' || current.role === 'member') {
      throw new ApiError('ACCESS_REQUIRED', 'Only the family creator or a deputy can do this.');
    }
    return { member, unit: current.unit, role: current.role };
  }

  app.get('/family', async request => ({
    data: await db.transaction(async tx => view(tx, await lockSessionMember(tx, request))),
  }));

  app.post('/family', async (request, reply) => {
    const input = z.object({ name: familyName, relationship: relationshipType }).strict().safeParse(request.body);
    if (!input.success) throw invalid('Enter the family name and your relationship.');
    const { name, relationship } = input.data;
    const data = await db.transaction(async tx => {
      const member = await lockSessionMember(tx, request);
      if (!member.canCreateFamily || member.status !== 'approved' || !member.memorialPublicId) {
        throw new ApiError('ACCESS_REQUIRED', 'Only an account issued by the Foundation can create a family.');
      }
      if (await currentFamily(tx, member.id)) throw new ApiError('CONFLICT', 'You already belong to a family.');
      const [unit] = await tx.insert(familyUnits).values({ name, memorialPublicId: member.memorialPublicId,
        creatorId: member.id, ...codeFields() }).onConflictDoNothing().returning({ id: familyUnits.id });
      if (!unit) throw new ApiError('CONFLICT', 'A family already exists for this martyr.');
      await tx.insert(unitMembers).values({ unitId: unit.id, memberId: member.id, role: 'creator', status: 'joined',
        relationship, decidedAt: new Date() });
      await tx.update(familyMembers).set({ relationship, updatedAt: new Date() }).where(eq(familyMembers.id, member.id));
      await audit(tx, member.id, 'family.created');
      return view(tx, member);
    });
    return reply.code(201).send({ data });
  });

  /** Replaces the code. The previous one stops working at once. */
  app.post('/family/code', async request => ({
    data: await db.transaction(async tx => {
      const { member, unit } = await manager(tx, request);
      await limit('family:code:' + unit.id, 12, 86_400);
      await tx.update(familyUnits).set(codeFields()).where(eq(familyUnits.id, unit.id));
      await audit(tx, member.id, 'family.code_replaced');
      return view(tx, member);
    }),
  }));

  app.post('/family/join', async (request, reply) => {
    const input = z.object({ code: typedCode(CODE_LENGTH), relationship: relationshipType }).strict().safeParse(request.body);
    if (!input.success) throw invalid('Enter the family code and your relationship.');
    const data = await db.transaction(async tx => {
      const member = await lockSessionMember(tx, request);
      await limit('family:join:' + member.id, 10, 900);
      if (await currentFamily(tx, member.id)) throw new ApiError('CONFLICT', 'You already belong to a family or asked to join one.');
      const [unit] = await tx.select().from(familyUnits).where(eq(familyUnits.codeHash, digest('family-code:' + input.data.code)));
      if (!unit) throw new ApiError('NOT_FOUND', 'The family code is not valid.');
      const visitor = member.status === 'pending_review' && member.requiresReference;
      const sameMartyr = member.status === 'approved' && member.memorialPublicId === unit.memorialPublicId;
      if (!visitor && !sameMartyr) throw new ApiError('CONFLICT', 'This account cannot join this family.');
      const asked = { status: 'pending', role: 'member', relationship: input.data.relationship, requestedAt: new Date(), decidedAt: null };
      await tx.insert(unitMembers).values({ unitId: unit.id, memberId: member.id, ...asked })
        .onConflictDoUpdate({ target: [unitMembers.unitId, unitMembers.memberId], set: asked });
      await audit(tx, member.id, 'family.join_requested');
      return view(tx, member);
    });
    return reply.code(202).send({ data });
  });

  app.post('/family/requests', async request => {
    const input = z.object({ memberId: z.uuid(), accept: z.boolean() }).strict().safeParse(request.body);
    if (!input.success) throw invalid('Invalid decision.');
    const { memberId, accept } = input.data;
    return { data: await db.transaction(async tx => {
      const { member, unit } = await manager(tx, request);
      const [target] = await tx.select({ status: familyMembers.status }).from(familyMembers)
        .where(eq(familyMembers.id, memberId)).for('update');
      const [row] = await tx.update(unitMembers).set({ status: accept ? 'joined' : 'declined', decidedAt: new Date() })
        .where(and(eq(unitMembers.unitId, unit.id), eq(unitMembers.memberId, memberId), eq(unitMembers.status, 'pending')))
        .returning({ relationship: unitMembers.relationship });
      if (!row || !target) throw new ApiError('NOT_FOUND', 'Request not found.');
      if (accept && target.status === 'pending_review') {
        await approveMembership(tx, memberId, { memorialPublicId: unit.memorialPublicId,
          relationship: row.relationship, through: member.id });
      } else if (accept && target.status !== 'approved') {
        throw new ApiError('CONFLICT', 'This account is inactive.');
      }
      await audit(tx, memberId, accept ? 'family.join_accepted' : 'family.join_declined');
      return view(tx, member);
    }) };
  });

  app.post('/family/members', async request => {
    const input = z.object({ memberId: z.uuid(), action: z.enum(['remove', 'make_deputy', 'make_member']) }).strict().safeParse(request.body);
    if (!input.success) throw invalid('Invalid action.');
    const { memberId, action } = input.data;
    return { data: await db.transaction(async tx => {
      const { member, unit, role } = await manager(tx, request);
      const where = and(eq(unitMembers.unitId, unit.id), eq(unitMembers.memberId, memberId), eq(unitMembers.status, 'joined'));
      const [target] = await tx.select({ role: unitMembers.role, through: familyMembers.joinedThroughMemberId }).from(unitMembers)
        .innerJoin(familyMembers, eq(familyMembers.id, unitMembers.memberId)).where(where).for('update');
      if (!target) throw new ApiError('NOT_FOUND', 'Member not found.');
      // Deputies manage relatives only; the creator alone manages deputies.
      if (target.role === 'creator' || (role !== 'creator' && (action !== 'remove' || target.role === 'deputy'))) {
        throw new ApiError('ACCESS_REQUIRED', 'Only the family creator can do this.');
      }
      if (action !== 'remove') {
        await tx.update(unitMembers).set({ role: action === 'make_deputy' ? 'deputy' : 'member' }).where(where);
      } else {
        await tx.update(unitMembers).set({ status: 'removed', role: 'member', decidedAt: new Date() }).where(where);
        // Access that came from this family ends with it. The account becomes a visitor again.
        if (target.through) {
          await tx.update(familyMembers).set({ status: 'pending_review', requiresReference: true, memorialPublicId: null,
            joinedThroughMemberId: null, relationship: '', verifiedAt: null, updatedAt: new Date() }).where(eq(familyMembers.id, memberId));
          await tx.delete(familyAccessRequests).where(and(eq(familyAccessRequests.memberId, memberId), eq(familyAccessRequests.status, 'approved')));
        }
      }
      await audit(tx, memberId, 'family.member_' + action);
      return view(tx, member);
    }) };
  });
}
