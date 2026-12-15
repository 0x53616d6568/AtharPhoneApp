# Plan: family space as a microservice

> **Superseded (2026-12-15):** decision taken — no microservice. The web
> backend (`we-win-those`) will own the family community as a module of
> the same Next.js server and Postgres database, under website identity
> (revised D1). `family-service/` in this repo is retained, frozen, as
> the reference implementation (access logic + tests to port). See
> [`admin-family-centre.md`](admin-family-centre.md) for the current plan.

Goal: deploy the private family community as its own service, while the rest
of the mobile app keeps talking to the same public API as the website
(`/api/v1` on the Next.js server). Nothing public moves; only private family
data gets its own deployment, database and credentials.

This plan builds on the contract in [`api.md`](./api.md),
[`data-model.md`](./data-model.md), [`security.md`](./security.md) and
[`frontend-contract.md`](./frontend-contract.md).

## 1. Target topology

```text
                          ┌────────────────────────────┐
  athar-mobile ──────────►│ Public API (website)       │
  (all public screens)    │ Next.js · /api/v1          │
                          │ martyrs, monuments, events │
                          │ stats, testimony intake    │
                          │ staff auth + admin         │
                          └──────────┬─────────────────┘
                                     │ same Postgres server
                          ┌──────────▼─────────────────┐
                          │ PostgreSQL                  │
                          │  athar        (public data) │
                          │  athar_family (private)     │  ◄── separate DB + role
                          └──────────▲─────────────────┘
                                     │ family DB role only
  athar-mobile ──────────►┌──────────┴─────────────────┐
  (family screens only)   │ Family service              │
                          │ /api/family/v1 · own deploy  │
                          │ access, posts, groups,      │
                          │ requests, messages, reports │
                          └────────────────────────────┘
  website admin ─────────► family service admin API (service token)
```

Rules:

- The public site never reads `athar_family`. The family service never reads
  public tables except the read-only `martyrs` reference (or none at all if
  requests are triaged by reference text).
- Two base URLs in the app: `EXPO_PUBLIC_API_BASE` (website) and
  `EXPO_PUBLIC_FAMILY_API_BASE` (family service). `SITE_BASE` stays the website
  origin for official links.
- Each service owns its schema and migrations. No shared Drizzle schema file
  across services.

## 2. Decisions to make first

| # | Decision | Options | Recommendation |
| --- | --- | --- | --- |
| D1 | Family identity | (a) website becomes identity provider for families, (b) family service owns family login, (c) external IdP | **(b)** for privacy isolation. The gate copy "بجلسة الموقع نفسها" must then change. (a) only if public accounts are planned on the website anyway. |
| D2 | Database isolation | separate database, separate schema, separate cluster | **Same Postgres server, separate database `athar_family` and role.** One backup routine, zero cross-access. |
| D3 | Where staff moderate | website admin only, family service admin only, both | **Website admin UI calls the family admin API** with a service token and the staff identity; family data never leaves the family service unauthenticated. |
| D4 | Token transport | cookie, bearer, both | **Bearer tokens for the app (native + web), opaque and hashed at rest.** No cross-site cookies; simpler CORS. Web stores the token in memory + a refresh cookie on the family domain. |
| D5 | Hosting | Vercel project, Docker + Caddy on a VPS | Whatever already hosts the website; the service is a standalone Node process either way. |
| D6 | Repo layout | same repo, separate repo | **Same repo only if a monorepo tool is adopted; otherwise a sibling repo `athar-family`.** The app already lives elsewhere, so separate repo is the least disruptive. |
| D7 | Martyr linkage | FK into public `martyrs`, plain reference, none | Start with a **plain reference string** reviewed by staff; add a read-only cross-service lookup later. |

## 3. Contracts between services

1. **Public API stays as is.** No family route is added under `/api/v1`.
2. **Family API**: `/api/family/v1/...` per [`api.md`](./api.md), versioned,
   with `{ data }` / `{ error: { code, message } }` envelopes.
3. **Admin API** (family service, staff only):
   `POST /internal/family/admin/...` guarded by
   `Authorization: Service <HMAC token>` plus a signed header carrying
   `staffUserId`, `staffRole`, `requestId`. The family service records the
   action in its own audit table before acting.
4. **Shared TypeScript types**: a tiny package (or duplicated copy) with the
   DTOs from `types.ts` so the app, the family service and the website admin
   cannot drift. Generate the OpenAPI document from zod schemas in the family
   service and check it against the docs in CI.
5. **No shared session table.** If D1 chooses (a), add an introspection
   endpoint on the website (`POST /internal/session/introspect`) instead of
   sharing the database.

## 4. Family service design

- **Runtime**: Node 22+, TypeScript, Fastify or Next.js route handlers only
  (no pages) depending on team preference; Drizzle ORM; Postgres.
- **Structure**
  ```text
  src/
    app.ts              route registration, cors, security headers
    env.ts              zod-validated environment
    db/                 drizzle schema, migrations, client
    modules/
      access/           request lifecycle, state resolution
      members/          directory, blocks, preferences
      content/          posts, comments, moderation
      groups/           groups, memberships
      conversations/    requests, conversations, messages
      reports/          report intake + admin review
      admin/            staff-facing moderation API
      audit/            hash-chained family audit log
    lib/                crypto, rate limits, errors, pagination
  ```
- **Storage**: private object storage for future attachments (feature-flagged
  off; see security.md). No public bucket.
- **Workers**: notifications outbox (email to the institution), report
  alerts. Reuse the pattern of the website's mail worker if the same owner
  operates both.
- **Observability**: structured logs with ids and statuses only (never
  content), request ids, health endpoint `GET /healthz`, metrics for latency
  and 4xx/5xx.

## 5. App-side changes

1. `lib/api.ts`: add
   ```ts
   export const FAMILY_API_BASE =
     process.env.EXPO_PUBLIC_FAMILY_API_BASE ?? `${SITE_BASE}/api/family/v1`;
   ```
   The fallback keeps local development working while the service is not yet
   deployed.
2. `features/family-community/client.ts`: choose the adapter
   ```ts
   const useHttp = !!process.env.EXPO_PUBLIC_FAMILY_API_BASE && !DEMO_MODE;
   ```
   Keep `DemoFamilyCommunityClient` for design review only.
3. New `HttpFamilyCommunityClient` implementing the same interface, with
   bearer token storage in `expo-secure-store` (native) and in-memory +
   refresh cookie (web). It must not persist the snapshot in AsyncStorage.
4. `FamilyGateScreen` copy update if D1 = (b): replace "بجلسة الموقع نفسها"
   with an honest sentence about the family sign-in.
5. Feature flag so public screens never import the family service client
   eagerly.

## 6. Phases and acceptance criteria

### Phase 0 — decisions and scaffolding (2–4 days)
- D1–D7 decided and recorded in this file.
- Repo created, CI (lint, typecheck, tests, migration check), Docker image or
  hosting project, dev database.
- Acceptance: `GET /healthz` deployed to a staging URL; app can point at it.

### Phase 1 — access and identity (1–2 weeks)
- `family_members`, `family_access_requests`, `sessions`, sign-in/out,
  `GET /access`, `POST /access/request|information`, rate limits, audit.
- Acceptance: the app's gate and access screens work end-to-end against the
  real service with a real approved member; `GET /access` leaks nothing;
  contract tests pass for every error code.

### Phase 2 — snapshot and content (1–2 weeks)
- `GET /snapshot`, posts, comments, groups, directory, blocks, preferences.
- Acceptance: replace the demo adapter on the app; all family screens render
  real data; a second test member cannot see group-only posts; post creation
  is idempotent on `clientRequestId`.

### Phase 3 — conversations (1–2 weeks)
- Requests, accept/decline, conversations, messages, flags, leave, read.
- Acceptance: no message can be sent before acceptance; retry with the same
  `clientMessageId` creates one row; offline send never shows as sent.

### Phase 4 — moderation and reports (1 week)
- Report intake, admin API, review outcomes, suspension/revocation,
  conversation access logging.
- Acceptance: every moderator read of family content produces an audit row
  with a reason; the website admin can review a report end-to-end.

### Phase 5 — hardening and launch (1 week)
- Security review against [`security.md`](./security.md): IDOR tests, rate
  limits, CORS, token revocation, no-store headers, log inspection.
- Backup/restore drill; retention job; data export/deletion runbook.
- Load smoke test (e.g. 100 concurrent snapshots).
- Acceptance: checklist signed off, the demo adapter removed from the
  production build, the release notes list what is real and what is still
  flagged off (attachments, push, group creation).

Total: roughly 6–8 weeks for one developer, less for a small team.

## 7. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Two identities confuse members | One family sign-in only; public browsing needs no account; never show staff accounts in the family area |
| Family data leaks through the public service | Separate DB role and database; the public service has no credentials for `athar_family` |
| Staff moderation bypasses the audit | Admin API requires a signed staff identity; the family service writes the audit row first |
| The app talks to the wrong base URL | Two explicit env variables; a startup check that logs the hosts; tests pin both |
| Contract drift between app and service | Shared DTO types + OpenAPI check in CI |
| Cross-site cookie issues on native | Bearer tokens, no cookie reliance |
| Cost/complexity of a second deployment | Same Postgres server, same hosting provider, small footprint; the service only handles private traffic |
| Copy promises what the backend cannot do | Update the gate copy when D1 is decided; no end-to-end encryption claims |

## 8. Open questions for the owner

1. Is "same sign-in as the website" a product requirement, or can the family
   space have its own sign-in? (D1)
2. Who operates the family service: the same team, same domain, same hosting?
3. Should staff moderation live in the existing website admin, or in a small
   dedicated console?
4. What is the launch domain (`family.…` / `family-api.…`)?
5. Is there a legal retention requirement from the Foundation beyond the
   proposed defaults in [`data-model.md`](./data-model.md#retention)?
