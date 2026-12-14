# Athar Family Service

Private family community API for the Athar mobile app ("مساحة العائلات").
It is a separate service from the public register: its own deployment, its own
database and credentials, and no access to the public archive's tables.

The contract lives in [`../docs/backend/api.md`](../docs/backend/api.md); the
data model and security requirements are in
[`../docs/backend/data-model.md`](../docs/backend/data-model.md) and
[`../docs/backend/security.md`](../docs/backend/security.md).

## Status

Early scaffold. Implemented:

- environment validation, error envelope, bearer-token helpers, DB rate limiter
- the complete family database schema (Drizzle)
- access endpoints: `GET /access`, `POST /access/request`,
  `POST /access/information`
- unit and route tests that run without a database

Next: snapshot/content, conversations, reports and the staff admin API
(see the phases in `../docs/backend/microservice-plan.md`).

## Requirements

- Node.js >= 22.20
- PostgreSQL 15+ (Neon in production)

## Setup

```bash
cd family-service
npm install
cp .env.example .env      # fill DATABASE_URL
npm run db:generate      # after changing src/db/schema.ts
node --env-file=.env --import tsx scripts/migrate.ts
npm run dev
```

The API listens on `http://localhost:4310/api/family/v1` by default; the health
check is `GET /healthz`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | watch mode |
| `npm run build` / `npm start` | compile and run |
| `npm run typecheck` | strict TypeScript check |
| `npm test` | Vitest (no database needed) |
| `npm run db:generate` | generate SQL migrations from the schema |
| `npm run db:migrate` | apply migrations (needs `DATABASE_URL`) |

## Layout

```
src/
  app.ts, server.ts        Fastify app factory and entry point
  env.ts                   validated environment
  db/                      Drizzle schema and client
  lib/                     errors, auth helpers, rate limiter
  modules/access/          state resolution, repository, routes
scripts/migrate.ts         migration runner
test/                      Vitest suites (state + routes)
```

## Security notes

- Access state is always resolved server-side; the client never grants itself
  a role.
- Tokens are opaque and stored only as SHA-256 digests.
- `GET /access` never leaks other members, counts, groups or post previews.
- Messages are not end-to-end encrypted; the product copy says so, and
  authorised moderation access is a documented policy, never silent.
- No content is written to logs: ids, codes and timings only.
