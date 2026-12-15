import type { RequestRecord, SessionMember } from './state.js';

export type RequestInput = {
  relationshipType: string;
  memorialPublicId?: string | undefined;
  note?: string | undefined;
};

/**
 * What the access routes need from storage. Implemented twice: Drizzle for the
 * real service, an in-memory fake for route tests (no database in CI).
 */
export interface AccessRepository {
  /** Resolves a session token digest to its member, ignoring expired sessions. */
  memberForToken(tokenHash: string): Promise<SessionMember | null>;
  /** The member's single open request (pending_review or needs_information). */
  openRequest(memberId: string): Promise<RequestRecord | null>;
  /** The most recent request of any status, for the status screen. */
  latestRequest(memberId: string): Promise<RequestRecord | null>;
  createRequest(memberId: string, input: RequestInput): Promise<RequestRecord>;
  /** Updates relationship/note and returns the request to pending_review. */
  updateRequest(requestId: string, input: RequestInput): Promise<RequestRecord>;
}
