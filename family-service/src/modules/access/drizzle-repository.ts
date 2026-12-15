import { and, desc, eq, gt, inArray } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import type { Database } from '../../db/client.js';
import { familyAccessRequests, familyMembers, familySessions } from '../../db/schema.js';
import type { AccessRepository, RequestInput } from './repository.js';
import { ApiError } from '../../lib/errors.js';
import type { RequestRecord, RequestStatus, SessionMember } from './state.js';

const OPEN_STATUSES: RequestStatus[] = ['pending_review', 'needs_information'];

export class DrizzleAccessRepository implements AccessRepository {
  constructor(private readonly db: Database) {}

  async memberForToken(tokenHash: string): Promise<SessionMember | null> {
    const rows = await this.db
      .select({
        id: familyMembers.id,
        displayName: familyMembers.displayName,
        relationship: familyMembers.relationship,
        status: familyMembers.status,
        verifiedAt: familyMembers.verifiedAt,
        memorialPublicId: familyMembers.memorialPublicId,
        requiresReference: familyMembers.requiresReference,
      })
      .from(familySessions)
      .innerJoin(familyMembers, eq(familyMembers.id, familySessions.memberId))
      .where(and(eq(familySessions.id, tokenHash), gt(familySessions.expiresAt, new Date())))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      displayName: row.displayName,
      relationship: row.relationship,
      status: row.status,
      verifiedAt: row.verifiedAt,
      memorialPublicId: row.memorialPublicId,
      requiresReference: row.requiresReference,
    };
  }

  async openRequest(memberId: string): Promise<RequestRecord | null> {
    const rows = await this.db
      .select()
      .from(familyAccessRequests)
      .where(
        and(
          eq(familyAccessRequests.memberId, memberId),
          inArray(familyAccessRequests.status, OPEN_STATUSES),
        ),
      )
      .orderBy(desc(familyAccessRequests.submittedAt))
      .limit(1);
    return rows[0] ? toRecord(rows[0]) : null;
  }

  async latestRequest(memberId: string): Promise<RequestRecord | null> {
    const rows = await this.db
      .select()
      .from(familyAccessRequests)
      .where(eq(familyAccessRequests.memberId, memberId))
      .orderBy(desc(familyAccessRequests.submittedAt))
      .limit(1);
    return rows[0] ? toRecord(rows[0]) : null;
  }

  async createRequest(memberId: string, input: RequestInput): Promise<RequestRecord> {
    return this.db.transaction(async tx => {
      const [member] = await tx.select({ status: familyMembers.status }).from(familyMembers)
        .where(eq(familyMembers.id, memberId)).for('update');
      if (!member || member.status === 'suspended' || member.status === 'revoked') {
        throw new ApiError('MEMBERSHIP_SUSPENDED', 'Membership is not active.');
      }
      const [open] = await tx.select({ id: familyAccessRequests.id }).from(familyAccessRequests)
        .where(and(eq(familyAccessRequests.memberId, memberId), inArray(familyAccessRequests.status, OPEN_STATUSES))).limit(1);
      if (open || member.status === 'approved') throw new ApiError('CONFLICT', 'An access request is not available.');
      const [row] = await tx.insert(familyAccessRequests).values({
        memberId,
        relationshipType: input.relationshipType,
        memorialPublicId: input.memorialPublicId,
        note: input.note ?? '',
        reference: newReference(),
      }).returning();
      if (!row) throw new Error('insert returned no row');
      return toRecord(row);
    });
  }

  async updateRequest(requestId: string, input: RequestInput): Promise<RequestRecord> {
    return this.db.transaction(async tx => {
      const [request] = await tx.select({ memberId: familyAccessRequests.memberId }).from(familyAccessRequests)
        .where(eq(familyAccessRequests.id, requestId));
      if (!request) throw new ApiError('CONFLICT', 'No clarification was requested.');
      const [member] = await tx.select({ status: familyMembers.status }).from(familyMembers)
        .where(eq(familyMembers.id, request.memberId)).for('update');
      if (!member || member.status === 'suspended' || member.status === 'revoked') {
        throw new ApiError('MEMBERSHIP_SUSPENDED', 'Membership is not active.');
      }
      if (member.status === 'approved') throw new ApiError('CONFLICT', 'Membership is already approved.');
      const rows = await tx
        .update(familyAccessRequests)
        .set({
          relationshipType: input.relationshipType,
          memorialPublicId: input.memorialPublicId,
          note: input.note ?? '',
          status: 'pending_review',
          updatedAt: new Date(),
        })
        .where(and(eq(familyAccessRequests.id, requestId), eq(familyAccessRequests.status, 'needs_information')))
        .returning();
      const row = rows[0];
      if (!row) throw new ApiError('CONFLICT', 'No clarification was requested.');
      await tx
        .update(familyMembers)
        .set({ status: 'pending_review', updatedAt: new Date() })
        .where(eq(familyMembers.id, row.memberId));
      return toRecord(row);
    });
  }
}

/** Non-guessable, human-readable reference shown to the family. */
function newReference(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += alphabet[randomInt(alphabet.length)];
  return `ATH-FAM-${new Date().getFullYear()}-${code}`;
}

function toRecord(row: typeof familyAccessRequests.$inferSelect): RequestRecord {
  return {
    id: row.id,
    memberId: row.memberId,
    status: asRequestStatus(row.status),
    relationshipType: row.relationshipType,
    memorialPublicId: row.memorialPublicId,
    note: row.note,
    reference: row.reference,
    reviewerNote: row.reviewerNote,
    submittedAt: row.submittedAt,
  };
}

function asRequestStatus(status: typeof familyAccessRequests.$inferSelect.status): RequestStatus {
  // A request row is never the source of `approved`: the member row is.
  return status === 'approved' ? 'pending_review' : status;
}
