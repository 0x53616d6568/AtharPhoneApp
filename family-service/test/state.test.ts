import { describe, expect, it } from 'vitest';
import {
  resolveAccessState,
  type RequestRecord,
  type SessionMember,
} from '../src/modules/access/state.js';

const member = (overrides: Partial<SessionMember> = {}): SessionMember => ({
  id: 'm-1',
  displayName: 'سلمى بن عمر',
  relationship: 'أخت الشهيد',
  status: 'pending_review',
  verifiedAt: null,
  ...overrides,
});

const request = (overrides: Partial<RequestRecord> = {}): RequestRecord => ({
  id: 'req-1',
  memberId: 'm-1',
  status: 'pending_review',
  relationshipType: 'sibling',
  note: '',
  reference: 'ATH-FAM-2026-TEST0001',
  reviewerNote: '',
  submittedAt: new Date('2026-01-01T10:00:00Z'),
  ...overrides,
});

describe('resolveAccessState', () => {
  it('is not_authenticated without a session, even if rows exist', () => {
    const state = resolveAccessState({
      authenticated: false,
      member: member(),
      request: request(),
    });
    expect(state).toEqual({ status: 'not_authenticated', member: null, request: null });
  });

  it('is not_started for a signed-in person without member or request', () => {
    const state = resolveAccessState({ authenticated: true, member: null, request: null });
    expect(state.status).toBe('not_started');
  });

  it('exposes the request while it is under review', () => {
    const state = resolveAccessState({
      authenticated: true,
      member: member(),
      request: request({ status: 'needs_information', reviewerNote: 'وضّح الصلة' }),
    });
    expect(state.status).toBe('needs_information');
    expect(state.request?.reviewerNote).toBe('وضّح الصلة');
  });

  it('wins needs_information over a stale pending member status', () => {
    const state = resolveAccessState({
      authenticated: true,
      member: member({ status: 'pending_review' }),
      request: request({ status: 'needs_information' }),
    });
    expect(state.status).toBe('needs_information');
  });

  it('hides the request once approved', () => {
    const state = resolveAccessState({
      authenticated: true,
      member: member({ status: 'approved', verifiedAt: new Date('2026-02-01T00:00:00Z') }),
      request: request(),
    });
    expect(state.status).toBe('approved');
    expect(state.request).toBeNull();
    expect(state.member?.verifiedAt).toBe('2026-02-01T00:00:00.000Z');
  });

  it('reports suspension and revocation with the member', () => {
    for (const status of ['suspended', 'revoked'] as const) {
      const state = resolveAccessState({
        authenticated: true,
        member: member({ status }),
        request: request(),
      });
      expect(state.status).toBe(status);
      expect(state.member?.id).toBe('m-1');
    }
  });

  it('omits empty optional fields instead of sending undefined', () => {
    const state = resolveAccessState({
      authenticated: true,
      member: member({ relationship: '' }),
      request: request(),
    });
    expect(state.member && 'relationship' in state.member).toBe(false);
    expect(state.request && 'note' in state.request).toBe(false);
  });
});
