import { and, desc, eq, gt, inArray } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import type { Database } from '../../db/client.js';
import { familyAccessRequests, familyMembers, familySessions } from '../../db/schema.js';
import type { AccessRepository, RequestInput } from './repository.js';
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
    const rows = await this.db
      .insert(familyAccessRequests)
      .values({
        memberId,
        relationshipType: input.relationshipType,
        note: input.note ?? '',
        reference: newReference(),
      })
      .returning();
    const row = rows[0];
    if (!row) throw new Error('insert returned no row');
    return toRecord(row);
  }

  async updateRequest(requestId: string, input: RequestInput): Promise<RequestRecord> {
    const rows = await this.db
      .update(familyAccessRequests)
      .set({
        relationshipType: input.relationshipType,
        note: input.note ?? '',
        status: 'pending_review',
        updatedAt: new Date(),
      })
      .where(eq(familyAccessRequests.id, requestId))
      .returning();
    const row = rows[0];
    if (!row) throw new Error('request not found');
    await this.db
      .update(familyMembers)
      .set({ status: 'pending_review', updatedAt: new Date() })
      .where(eq(familyMembers.id, row.memberId));
    return toRecord(row);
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
