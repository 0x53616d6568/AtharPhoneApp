/** End-to-end tests against an in-process Postgres with the real migrations. */
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import type { Database } from '../src/db/client.js';
import * as schema from '../src/db/schema.js';
import { deliverNext, type Transports } from '../src/lib/delivery.js';
import { DrizzleAccessRepository } from '../src/modules/access/drizzle-repository.js';
import { importPhone } from '../src/modules/founders.js';

const authKey = 'a'.repeat(64);
const staffKey = 'b'.repeat(64);
const password = 'une phrase assez longue';
const client = new PGlite();
const pglite = drizzle(client, { schema });
const db = pglite as unknown as Database;
let app: Awaited<ReturnType<typeof buildApp>>;
/** Set to true to make every rate limit refuse. */
let exhausted = false;

beforeAll(async () => {
  await migrate(pglite, { migrationsFolder: './drizzle' });
  app = await buildApp({ repo: new DrizzleAccessRepository(db), limiter: { consume: async () => !exhausted }, accounts: { db, authKey, ttlHours: 8, staffKey } });
}, 60_000);
afterAll(async () => { await app.close(); await client.close(); });
beforeEach(async () => {
  exhausted = false;
  await client.exec('truncate family_units, family_members, family_import_batches, family_audit_log cascade');
});

async function call(method: 'GET' | 'POST', path: string, token?: string, payload?: object) {
  const res = await app.inject({ method, url: '/api/family/v1' + path,
    ...(token ? { headers: { authorization: 'Bearer ' + token } } : {}), ...(payload ? { payload } : {}) });
  return { status: res.statusCode, data: res.body ? res.json().data : undefined };
}
type Row = { line: number; fullName: string; phone: string; email: string; memorialPublicId: string | null };
const row = (line: number, extra: Partial<Row> = {}): Row =>
  ({ line, fullName: 'سلمى بن عمر', phone: '2012345' + line, email: `p${line}@example.org`, memorialPublicId: 'ATH-' + line, ...extra });
const importRows = (rows: Row[], extra: object = {}) =>
  call('POST', '/internal/founders/import', staffKey, { actor: '1', fileHash: 'c'.repeat(64), dryRun: false, rows, ...extra });

const founders = async () => (await call('GET', '/internal/founders', staffKey)).data;
async function activate(memberId: string) {
  const { data } = await call('POST', '/internal/founders/activation', staffKey, { actor: '1', memberId, mode: 'hand' });
  expect((await call('POST', '/auth/activate', undefined, { code: data.code, password })).status).toBe(204);
}
const login = async (identity: object) => (await call('POST', '/auth/login', undefined, { ...identity, password })).data?.token as string;
async function visitor(phone: string) {
  await call('POST', '/auth/register', undefined, { phone, password, displayName: 'زائر' });
  return login({ phone });
}
async function creator(line = 1) {
  await importRows([row(line)]);
  const account = (await founders()).find((item: { memorialPublicId: string }) => item.memorialPublicId === 'ATH-' + line);
  await activate(account.id);
  const token = await login({ phone: '2012345' + line });
  const { data } = await call('POST', '/family', token, { name: 'عائلة بن عمر', relationship: 'mother' });
  return { token, code: data.code as string, id: account.id as string };
}

describe('import', () => {
  it('reads Tunisian numbers the way spreadsheets write them', () => {
    for (const value of ['20123456', '+216 20 123 456', '0021620123456', '21620123456', '٢٠١٢٣٤٥٦']) {
      expect(importPhone(value)).toBe('+21620123456');
    }
    expect(importPhone('1234')).toBeNull();
  });

  it('requires the staff key', async () => {
    expect((await call('POST', '/internal/founders/import', 'nope', {})).status).toBe(401);
  });

  it('reports every problem and writes nothing in the preview', async () => {
    const res = await importRows([
      row(1),
      row(2, { phone: '' }),
      row(3, { phone: '', email: 'not-an-email' }),
      row(4, { fullName: ' ' }),
      row(5, { phone: '20123451' }),
      row(6, { memorialPublicId: null }),
    ], { dryRun: true });
    expect(res.data.rows).toEqual([
      { line: 1, create: true, issues: [] },
      { line: 2, create: true, issues: ['phone_missing'] },
      { line: 3, create: false, issues: ['phone_missing', 'email_invalid', 'contact_missing'] },
      { line: 4, create: false, issues: ['name_missing'] },
      { line: 5, create: false, issues: ['duplicate_in_file'] },
      { line: 6, create: true, issues: ['memorial_missing'] },
    ]);
    expect(await founders()).toHaveLength(0);
  });

  it('does not let a skipped line block or flag a complete one', async () => {
    const res = await importRows([
      row(1, { fullName: '', memorialPublicId: 'ATH-9' }),
      row(2, { phone: '20123451', email: 'p1@example.org', memorialPublicId: 'ATH-9' }),
    ], { dryRun: true });
    expect(res.data.rows).toEqual([
      { line: 1, create: false, issues: ['name_missing'] },
      { line: 2, create: true, issues: [] },
    ]);
  });

  it('continues past problems only when they were acknowledged', async () => {
    const rows = [row(1), row(2, { phone: '', email: '' })];
    expect((await importRows(rows)).status).toBe(409);
    const res = await importRows(rows, { acceptIssues: true });
    expect(res.data).toMatchObject({ applied: true, create: 1, skip: 1 });
    // The same file again cannot create a second account.
    expect((await importRows(rows, { acceptIssues: true })).status).toBe(422);
    expect(await founders()).toHaveLength(1);
  });
});

describe('activation', () => {
  it('sends one working code per channel, then erases it', async () => {
    await importRows([row(1)]);
    const sent: { to: string; text: string }[] = [];
    const capture = async (to: string, text: string) => { sent.push({ to, text }); };
    const transports: Transports = { email: capture, sms: capture };
    while (await deliverNext(db, authKey, transports));
    expect(sent.map(item => item.to).sort()).toEqual(['+21620123451', 'p1@example.org']);
    const code = /\w{4}(-\w{4}){3}/.exec(sent[0]!.text)![0];
    const left = await db.select().from(schema.familyDeliveries);
    expect(left.every(item => item.status === 'sent' && item.payload === '')).toBe(true);

    expect(await login({ phone: '20123451' })).toBeUndefined();
    expect((await call('POST', '/auth/activate', undefined, { code, password: 'short' })).status).toBe(400);
    expect((await call('POST', '/auth/activate', undefined, { code, password })).status).toBe(204);
    expect((await call('POST', '/auth/activate', undefined, { code, password })).status).toBe(401);
    expect(await login({ phone: '20123451' })).toBeTruthy();
    expect(await login({ email: 'P1@example.org' })).toBeTruthy();
  });

  it('keeps unconfigured channels queued and retries failures', async () => {
    await importRows([row(1)]);
    expect(await deliverNext(db, authKey, {})).toBe(false);
    await deliverNext(db, authKey, { email: async () => { throw new Error('down'); } });
    const rows = await db.select().from(schema.familyDeliveries);
    expect(rows.map(item => [item.channel, item.status, item.attempts]).sort()).toEqual([['email', 'queued', 1], ['sms', 'queued', 0]]);
  });

  it('kills the old code when a new one is issued', async () => {
    await importRows([row(1)]);
    const [account] = await founders();
    const hand = { actor: '1', memberId: account.id, mode: 'hand' };
    const first = (await call('POST', '/internal/founders/activation', staffKey, hand)).data.code;
    await call('POST', '/internal/founders/activation', staffKey, hand);
    expect((await call('POST', '/auth/activate', undefined, { code: first, password })).status).toBe(401);
  });

  it('holds back family creation until a martyr is linked', async () => {
    await importRows([row(1, { memorialPublicId: null })], { acceptIssues: true });
    const [account] = await founders();
    await activate(account.id);
    const token = await login({ phone: '20123451' });
    expect((await call('GET', '/family', token)).data).toEqual({ state: 'needs_memorial' });
    expect((await call('POST', '/family', token, { name: 'عائلة', relationship: 'mother' })).status).toBe(403);
    await call('POST', '/internal/founders/memorial', staffKey, { actor: '1', memberId: account.id, memorialPublicId: 'ATH-9' });
    expect((await call('GET', '/family', token)).data).toEqual({ state: 'can_create' });
  });

  it('cancels only accounts that were never activated', async () => {
    await importRows([row(1), row(2)]);
    const [a, b] = await founders();
    await activate(a.id);
    expect((await call('POST', '/internal/founders/cancel', staffKey, { actor: '1', memberId: a.id })).status).toBe(409);
    expect((await call('POST', '/internal/founders/cancel', staffKey, { actor: '1', memberId: b.id })).status).toBe(204);
    expect(await founders()).toHaveLength(1);
  });
});

describe('families', () => {
  it('lets only imported accounts create one family', async () => {
    const normal = await visitor('50111222');
    expect((await call('POST', '/family', normal, { name: 'عائلة', relationship: 'mother' })).status).toBe(403);
    const { token, code } = await creator();
    expect(code).toMatch(/^[2-9A-Z]{4}-[2-9A-Z]{4}$/);
    expect((await call('POST', '/family', token, { name: 'ثانية', relationship: 'mother' })).status).toBe(409);
  });

  it('opens the family only after the creator accepts', async () => {
    const { token, code } = await creator();
    const relative = await visitor('50111222');
    expect((await call('POST', '/family/join', relative, { code: 'ZZZZ-ZZZZ', relationship: 'child' })).status).toBe(404);
    const asked = await call('POST', '/family/join', relative, { code: code.toLowerCase(), relationship: 'child' });
    expect(asked).toEqual({ status: 202, data: { state: 'waiting' } });
    expect((await call('GET', '/access', relative)).data.status).toBe('pending_review');

    const { requests } = (await call('GET', '/family', token)).data;
    expect(requests).toHaveLength(1);
    expect((await call('POST', '/family/requests', relative, { memberId: requests[0].id, accept: true })).status).toBe(403);
    await call('POST', '/family/requests', token, { memberId: requests[0].id, accept: true });

    expect((await call('GET', '/access', relative)).data.status).toBe('approved');
    const joined = (await call('GET', '/family', relative)).data;
    expect(joined.members).toHaveLength(2);
    expect(joined.code).toBeUndefined();
    // A relative cannot bypass the creator with an older direct code.
    expect((await call('POST', '/reference/issue', relative, {})).status).toBe(409);
  });

  it('declines, and a replaced code stops working', async () => {
    const { token, code } = await creator();
    const relative = await visitor('50111222');
    await call('POST', '/family/join', relative, { code, relationship: 'child' });
    const { requests } = (await call('GET', '/family', token)).data;
    await call('POST', '/family/requests', token, { memberId: requests[0].id, accept: false });
    expect((await call('GET', '/family', relative)).data).toEqual({ state: 'none' });
    const fresh = (await call('POST', '/family/code', token, {})).data.code;
    expect((await call('POST', '/family/join', relative, { code, relationship: 'child' })).status).toBe(404);
    expect((await call('POST', '/family/join', relative, { code: fresh, relationship: 'child' })).status).toBe(202);
  });

  it('lets a deputy take over daily work, and removal ends access', async () => {
    const { token, code, id } = await creator();
    const people: { token: string; id: string }[] = [];
    for (const phone of ['50111222', '50111333']) {
      const relative = await visitor(phone);
      await call('POST', '/family/join', relative, { code, relationship: 'sibling' });
      const memberId = (await call('GET', '/family', token)).data.requests[0].id;
      await call('POST', '/family/requests', token, { memberId, accept: true });
      people.push({ token: relative, id: memberId });
    }
    const [deputy, other] = people as [typeof people[0], typeof people[0]];
    await call('POST', '/family/members', token, { memberId: deputy.id, action: 'make_deputy' });
    expect((await call('POST', '/family/members', deputy.token, { memberId: id, action: 'remove' })).status).toBe(403);
    expect((await call('POST', '/family/members', deputy.token, { memberId: other.id, action: 'remove' })).status).toBe(200);
    expect((await call('GET', '/access', other.token)).data.status).toBe('pending_review');
    expect((await call('GET', '/family', other.token)).data).toEqual({ state: 'none' });
  });

  it('keeps one family per martyr: a second imported relative joins it', async () => {
    const { token, code } = await creator();
    await importRows([row(2, { memorialPublicId: 'ATH-1' })], { acceptIssues: true });
    const second = (await founders()).find((item: { activated: boolean }) => !item.activated);
    await activate(second.id);
    const other = await login({ phone: '20123452' });
    expect((await call('POST', '/family', other, { name: 'أخرى', relationship: 'father' })).status).toBe(409);
    expect((await call('POST', '/family/join', other, { code, relationship: 'father' })).status).toBe(202);
    await call('POST', '/family/requests', token, { memberId: second.id, accept: true });
    expect((await call('GET', '/family', other)).data.state).toBe('joined');
  });

  it('removes a revoked account from its family', async () => {
    const { token } = await creator();
    const [review] = (await call('GET', '/internal/reviews', staffKey)).data;
    const res = await call('POST', '/internal/reviews', staffKey, { requestId: review.id, status: 'revoked', actor: '1' });
    expect(res.status).toBe(204);
    expect((await call('GET', '/family', token)).status).toBe(401);
    const [membership] = await db.select().from(schema.familyUnitMembers);
    expect(membership?.status).toBe('removed');
  });
});

describe('chat', () => {
  const say = (token: string, body: string, clientMessageId: string = randomUUID()) =>
    call('POST', '/family/messages', token, { body, clientMessageId });
  const read = async (token: string, query = '') => call('GET', '/family/messages' + query, token);
  const bodies = async (token: string) => (await read(token)).data.messages.map((item: { body: string }) => item.body);
  async function relative(owner: { token: string; code: string }, phone: string) {
    const token = await visitor(phone);
    await call('POST', '/family/join', token, { code: owner.code, relationship: 'child' });
    const id = (await call('GET', '/family', owner.token)).data.requests[0].id as string;
    return { token, id, accept: () => call('POST', '/family/requests', owner.token, { memberId: id, accept: true }) };
  }

  it('opens on approval, starts at the join date and closes on removal', async () => {
    const owner = await creator();
    await say(owner.token, 'قبل الانضمام');
    const person = await relative(owner, '50111222');
    expect((await read(person.token)).status).toBe(403);
    expect((await say(person.token, 'x')).status).toBe(403);
    await person.accept();
    expect(await bodies(person.token)).toEqual([]);
    await say(owner.token, 'مرحباً');
    await say(person.token, 'أهلاً');
    expect(await bodies(person.token)).toEqual(['أهلاً', 'مرحباً']);
    expect(await bodies(owner.token)).toEqual(['أهلاً', 'مرحباً', 'قبل الانضمام']);
    await call('POST', '/family/members', owner.token, { memberId: person.id, action: 'remove' });
    expect((await read(person.token)).status).toBe(403);
  });

  it('never crosses into another family', async () => {
    const one = await creator(1);
    const two = await creator(2);
    await say(one.token, 'سرّ');
    const { id } = (await read(one.token)).data.messages[0];
    expect(await bodies(two.token)).toEqual([]);
    expect((await read(two.token, '?before=' + id)).status).toBe(404);
    expect((await call('POST', '/family/messages/delete', two.token, { id })).status).toBe(404);
  });

  it('stores ciphertext, ignores retries and pages backwards', async () => {
    const owner = await creator();
    const retry = randomUUID();
    await say(owner.token, 'm0', retry);
    await say(owner.token, 'm0', retry);
    for (let i = 1; i <= 54; i++) await say(owner.token, 'm' + i);
    const stored = await db.select().from(schema.familyUnitMessages);
    expect(stored).toHaveLength(55);
    expect(stored.some(item => /^m\d+$/.test(item.body))).toBe(false);
    const first = (await read(owner.token)).data;
    expect([first.messages.length, first.more]).toEqual([50, true]);
    const second = (await read(owner.token, '?before=' + first.messages[49].id)).data;
    expect([second.messages.length, second.more]).toEqual([5, false]);
    const ids = [...first.messages, ...second.messages].map((item: { id: string }) => item.id);
    expect(new Set(ids).size).toBe(55);
  });

  it('lets members delete their own messages and the creator delete any', async () => {
    const owner = await creator();
    const person = await relative(owner, '50111222');
    await person.accept();
    await say(owner.token, 'من المنشئ');
    await say(person.token, 'من القريب');
    const [theirs, owners] = (await read(person.token)).data.messages;
    expect([theirs.canDelete, owners.canDelete]).toEqual([true, false]);
    expect((await call('POST', '/family/messages/delete', person.token, { id: owners.id })).status).toBe(404);
    expect((await call('POST', '/family/messages/delete', owner.token, { id: theirs.id })).status).toBe(204);
    expect(await bodies(person.token)).toEqual(['من المنشئ']);
  });
});

describe('access rules shared by every route', () => {
  const id = randomUUID();
  it('keeps staff routes closed to visitors, members and wrong keys', async () => {
    const { token } = await creator();
    const routes = [['GET', '/internal/founders'], ['POST', '/internal/founders/import'], ['POST', '/internal/founders/activation'],
      ['POST', '/internal/founders/memorial'], ['POST', '/internal/founders/cancel'], ['GET', '/internal/memories'],
      ['GET', `/internal/memories/${id}/media`], ['POST', '/internal/recovery'], ['GET', '/internal/reviews'], ['POST', '/internal/reviews']] as const;
    for (const [method, path] of routes) {
      for (const key of [undefined, token, 'c'.repeat(64), authKey]) {
        expect([path, (await call(method, path, key, method === 'POST' ? {} : undefined)).status]).toEqual([path, 401]);
      }
    }
  });

  it('refuses a suspended member everywhere, even with a live session', async () => {
    const { token, id: memberId } = await creator();
    await client.query("update family_members set status = 'suspended' where id = $1", [memberId]);
    const routes = [['GET', '/family'], ['POST', '/family/code'], ['GET', '/family/messages'], ['GET', '/memories'],
      ['POST', '/reference/issue'], ['POST', '/auth/sessions/revoke-others']] as const;
    for (const [method, path] of routes) {
      expect([path, [401, 403].includes((await call(method, path, token, method === 'POST' ? {} : undefined)).status)]).toEqual([path, true]);
    }
    expect(await login({ phone: '20123451' })).toBeUndefined();
  });

  it('applies the rate limit to every guarded action', async () => {
    const { token } = await creator();
    const relative = await visitor('50111222');
    await client.query("update family_members set status = 'approved', memorial_public_id = 'ATH-7', requires_reference = false where display_name = 'زائر'");
    const newcomer = await visitor('50111223');
    exhausted = true;
    const attempts: [string, string | undefined, object][] = [
      ['/auth/login', undefined, { phone: '20123451', password }], ['/auth/activate', undefined, { code: 'ABCD', password }],
      ['/auth/register', undefined, {}], ['/auth/recover', undefined, {}], ['/auth/mfa/setup', token, { password }],
      ['/family/code', token, {}], ['/family/messages', token, { body: 'x', clientMessageId: id }], ['/memories', token, { body: 'x' }],
      ['/family/join', newcomer, { code: 'ABCD-EFGH', relationship: 'child' }],
      ['/reference/issue', relative, {}], ['/reference/redeem', newcomer, { code: 'A'.repeat(20), relationship: 'child' }],
    ];
    for (const [path, session, body] of attempts) {
      expect([path, (await call('POST', path, session, body)).status]).toEqual([path, 429]);
    }
  });

  it('still honours single-use codes issued before families existed', async () => {
    const issuer = await visitor('50111222');
    await client.query("update family_members set status = 'approved', memorial_public_id = 'ATH-7', requires_reference = false");
    const { data, status } = await call('POST', '/reference/issue', issuer, {});
    expect(status).toBe(201);
    expect(data.code).toMatch(/^([0-9A-F]{4}-){4}[0-9A-F]{4}$/);
    const relative = await visitor('50111223');
    expect((await call('POST', '/reference/redeem', issuer, { code: data.code, relationship: 'child' })).status).toBe(409);
    expect((await call('POST', '/reference/redeem', relative, { code: data.code.toLowerCase(), relationship: 'child' })).status).toBe(204);
    const access = (await call('GET', '/access', relative)).data;
    expect(access).toMatchObject({ status: 'approved', member: { memorialPublicId: 'ATH-7' } });
    const { rows } = await client.query(`select m.relationship, m.requires_reference, m.verified_at is not null as verified,
      r.status, r.memorial_public_id, r.relationship_type from family_members m join family_access_requests r on r.member_id = m.id
      where m.joined_through_member_id is not null`);
    expect(rows).toEqual([{ relationship: 'child', requires_reference: false, verified: true,
      status: 'approved', memorial_public_id: 'ATH-7', relationship_type: 'child' }]);
    const another = await visitor('50111224');
    expect((await call('POST', '/reference/redeem', another, { code: data.code, relationship: 'child' })).status).toBe(404);
  });
});
