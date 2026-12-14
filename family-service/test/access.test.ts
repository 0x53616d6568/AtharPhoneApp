import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { hashToken } from '../src/lib/auth.js';
import type { AccessRepository, RequestInput } from '../src/modules/access/repository.js';
import type {
  RequestRecord,
  RequestStatus,
  SessionMember,
} from '../src/modules/access/state.js';

const TOKEN = 'test-token';
const AUTH = { authorization: `Bearer ${TOKEN}` };

class FakeAccessRepository implements AccessRepository {
  member: SessionMember = {
    id: 'm-1',
    displayName: 'سلمى بن عمر',
    relationship: 'أخت الشهيد',
    status: 'pending_review',
    verifiedAt: null,
  };
  requests: RequestRecord[] = [];
  private seq = 0;

  async memberForToken(tokenHash: string): Promise<SessionMember | null> {
    return tokenHash === hashToken(TOKEN) ? this.member : null;
  }

  async openRequest(memberId: string): Promise<RequestRecord | null> {
    return (
      this.requests.find(
        (r) =>
          r.memberId === memberId &&
          (r.status === 'pending_review' || r.status === 'needs_information'),
      ) ?? null
    );
  }

  async latestRequest(memberId: string): Promise<RequestRecord | null> {
    const all = this.requests.filter((r) => r.memberId === memberId);
    return all[all.length - 1] ?? null;
  }

  async createRequest(memberId: string, input: RequestInput): Promise<RequestRecord> {
    const record: RequestRecord = {
      id: `req-${++this.seq}`,
      memberId,
      status: 'pending_review',
      relationshipType: input.relationshipType,
      note: input.note ?? '',
      reference: `ATH-FAM-2026-TEST${String(this.seq).padStart(4, '0')}`,
      reviewerNote: '',
      submittedAt: new Date('2026-01-01T10:00:00Z'),
    };
    this.requests.push(record);
    return record;
  }

  async updateRequest(requestId: string, input: RequestInput): Promise<RequestRecord> {
    const record = this.requests.find((r) => r.id === requestId);
    if (!record) throw new Error('missing request');
    record.status = 'pending_review';
    record.relationshipType = input.relationshipType;
    record.note = input.note ?? '';
    return record;
  }

  setRequestStatus(status: RequestStatus): void {
    const last = this.requests[this.requests.length - 1];
    if (last) last.status = status;
  }
}

const makeApp = async (overrides: { limiter?: { consume: () => Promise<boolean> } } = {}) => {
  const repo = new FakeAccessRepository();
  const app = await buildApp({
    repo,
    ...(overrides.limiter ? { limiter: overrides.limiter } : {}),
  });
  return { app, repo };
};

describe('family access routes', () => {
  it('returns the anonymous state without a token', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/family/v1/access' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      data: { status: 'not_authenticated', member: null, request: null },
    });
    await app.close();
  });

  it('treats an unknown token like no session', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/family/v1/access',
      headers: { authorization: 'Bearer not-a-real-token' },
    });
    expect(res.json().data.status).toBe('not_authenticated');
    await app.close();
  });

  it('returns the member state for a valid session', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/family/v1/access',
      headers: AUTH,
    });
    const data = res.json().data;
    expect(data.status).toBe('pending_review');
    expect(data.member.displayName).toBe('سلمى بن عمر');
    await app.close();
  });

  it('rejects a join request without a session', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      payload: { relationshipType: 'sibling' },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe('unauthorized');
    await app.close();
  });

  it('creates one open request and refuses a second one', async () => {
    const { app } = await makeApp();
    const first = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling', note: 'أخت الشهيد' },
    });
    expect(first.statusCode).toBe(201);
    expect(first.json().data.request.reference).toMatch(/^ATH-FAM-/);

    const second = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });
    expect(second.statusCode).toBe(409);
    expect(second.json().error.code).toBe('CONFLICT');
    await app.close();
  });

  it('validates the relationship enum', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'cousin-of-friend' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('invalid_parameter');
    await app.close();
  });

  it('answers only a pending clarification', async () => {
    const { app, repo } = await makeApp();
    await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });

    const early = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/information',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });
    expect(early.statusCode).toBe(409);

    repo.setRequestStatus('needs_information');
    repo.member = { ...repo.member, status: 'needs_information' };

    const answer = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/information',
      headers: AUTH,
      payload: { relationshipType: 'sibling', note: 'وضّحت الصلة' },
    });
    expect(answer.statusCode).toBe(200);
    expect(answer.json().data.status).toBe('pending_review');
    await app.close();
  });

  it('refuses a new request for an approved member', async () => {
    const { app, repo } = await makeApp();
    repo.member = { ...repo.member, status: 'approved' };
    const res = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });
    expect(res.statusCode).toBe(409);
    await app.close();
  });

  it('refuses a new request for a suspended member', async () => {
    const { app, repo } = await makeApp();
    repo.member = { ...repo.member, status: 'suspended' };
    const res = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });
    expect(res.statusCode).toBe(403);
    expect(res.json().error.code).toBe('MEMBERSHIP_SUSPENDED');
    await app.close();
  });

  it('returns 429 when the limiter refuses', async () => {
    const { app } = await makeApp({
      limiter: { consume: async () => false },
    });
    const res = await app.inject({
      method: 'POST',
      url: '/api/family/v1/access/request',
      headers: AUTH,
      payload: { relationshipType: 'sibling' },
    });
    expect(res.statusCode).toBe(429);
    expect(res.json().error.code).toBe('rate_limited');
    await app.close();
  });

  it('serves the health check', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/healthz' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    await app.close();
  });
});
