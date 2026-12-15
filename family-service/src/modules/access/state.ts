/**
 * Access-state resolution.
 *
 * The single server-side rule that turns rows into the state the app renders.
 * The client never derives or overrides it: `not_authenticated` and
 * `not_started` are derived states with no row of their own.
 */

export type AccessStatus =
  | 'not_authenticated'
  | 'not_started'
  | 'pending_review'
  | 'needs_information'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'revoked';

/** The request DTO never carries these: they describe the member, not the request. */
export type RequestStatus = Exclude<AccessStatus, 'not_authenticated' | 'approved' | 'not_started'>;

export type MemberDto = {
  id: string;
  displayName: string;
  relationship?: string;
  verifiedAt?: string | null;
  memorialPublicId?: string | null;
  requiresReference?: boolean;
};

export type AccessRequestDto = {
  id: string;
  status: RequestStatus;
  relationshipType: string;
  memorialPublicId?: string | null;
  submittedAt: string;
  reference: string;
  note?: string;
  reviewerNote?: string;
};

export type AccessState = {
  status: AccessStatus;
  member: MemberDto | null;
  request: AccessRequestDto | null;
};

/** A member as resolved from a session token. */
export type SessionMember = {
  id: string;
  displayName: string;
  relationship: string;
  status: AccessStatus;
  verifiedAt: Date | null;
  memorialPublicId?: string | null;
  requiresReference?: boolean;
};

export type RequestRecord = {
  id: string;
  memberId: string;
  status: RequestStatus;
  relationshipType: string;
  memorialPublicId?: string | null;
  note: string;
  reference: string;
  reviewerNote: string;
  submittedAt: Date;
};

export function serializeMember(member: SessionMember): MemberDto {
  const dto: MemberDto = {
    id: member.id,
    displayName: member.displayName,
    verifiedAt: member.verifiedAt ? member.verifiedAt.toISOString() : null,
  };
  if (member.relationship) dto.relationship = member.relationship;
  if (member.status === 'approved' && member.memorialPublicId) dto.memorialPublicId = member.memorialPublicId;
  if (member.requiresReference) dto.requiresReference = true;
  return dto;
}

export function serializeRequest(request: RequestRecord): AccessRequestDto {
  const dto: AccessRequestDto = {
    id: request.id,
    status: request.status,
    relationshipType: request.relationshipType,
    submittedAt: request.submittedAt.toISOString(),
    reference: request.reference,
  };
  if (request.note) dto.note = request.note;
  if (request.memorialPublicId) dto.memorialPublicId = request.memorialPublicId;
  if (request.reviewerNote) dto.reviewerNote = request.reviewerNote;
  return dto;
}

export function resolveAccessState(input: {
  authenticated: boolean;
  member: SessionMember | null;
  request: RequestRecord | null;
}): AccessState {
  const { authenticated, member, request } = input;
  if (!authenticated) return { status: 'not_authenticated', member: null, request: null };

  if (!member) {
    if (request) {
      return { status: request.status, member: null, request: serializeRequest(request) };
    }
    return { status: 'not_started', member: null, request: null };
  }

  const memberDto = serializeMember(member);
  const requestDto = request ? serializeRequest(request) : null;

  if (member.status === 'approved') {
    return { status: 'approved', member: memberDto, request: null };
  }
  if (member.status === 'suspended' || member.status === 'revoked') {
    return { status: member.status, member: memberDto, request: requestDto };
  }
  // The institution asked for a clarification: it wins over pending_review.
  const status: AccessStatus =
    request && request.status === 'needs_information' ? 'needs_information' : member.status;
  return { status, member: memberDto, request: requestDto };
}
