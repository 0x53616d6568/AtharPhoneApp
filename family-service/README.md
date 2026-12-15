# Athar Family Service

## Shared web server

Use the web repository's optional `docker-compose.family.yml` alongside
`docker-compose.yml`. Set `FAMILY_DB_PASSWORD`, `FAMILY_AUTH_KEY`, and `FAMILY_STAFF_KEY` to
independent random 32-byte hex values in the web server's environment. Set
`ATHAR_FAMILY_DIR` if the family-service folder is outside the default sibling
checkout. The Compose migration service applies the family migrations before
the API starts.

```sh
docker compose -f docker-compose.yml -f docker-compose.family.yml up -d --build
```

Use the web server's trusted HTTPS origin for the Expo variables below.

```dotenv
EXPO_PUBLIC_API_BASE=https://your-web-host.example/api/v1
EXPO_PUBLIC_FAMILY_LIVE=true
```

The web family space is available at `/ar/family`, `/fr/family`, and
`/en/family`. Staff review requests at `/admin/family` using the existing
administrator permission and session. Confirm the relationship through the
Foundation's existing records or in person before approving it. Link a
published archive record by its public identifier. Treat the submitted phone
number as contact information. A successful callback alone does not establish
kinship.

New family accounts use a phone number and password. The phone is encrypted
for authorized staff contact. Registration requires no email or national ID
number. Family registration and sign-in are available in the mobile app.
Previously registered email credentials still work there.

A new member signs in, then enters a reference code shared privately by an
approved family member. The code links the new account to the same martyr.
The issuer must still be approved and linked to that memorial at redemption.
Each code works once, expires after 24 hours, and is replaced when the
issuer creates a new one. Existing staff review and recovery remain
available for previously registered members.
Optional authenticator setup issues one-time recovery codes, and users can
revoke their other sessions.

Approved members can save private text, photos, voice recordings and videos from
either client. Photos and audio can be up to 6 MiB. MP4 or MOV videos can be up
to 18 MB and two minutes. Voice files retain the first two minutes. ClamAV
scans uploads before the service converts them to WebP, MP3 or MP4 and encrypts
them. ClamAV must be reachable for uploads to succeed.

Each family account gets 150 MB of successful file uploads in any rolling
24-hour period. The budget uses the original file sizes from both clients.
Deleting a memory does not refund its bytes. Tracking starts with uploads
accepted after the quota migration.

Sharing a memory gives authorized Foundation reviewers access to that specific
entry in the staff inbox. Members can stop sharing at any time. Shared memories
stay outside the public archive.

For assisted recovery, verify the member's identity and issue a code from the
approved review in the staff panel. Give the code only to that member. It
expires after 20 minutes and can be redeemed once from the mobile recovery
screen or the website’s family recovery form. Redemption replaces the password and revokes existing sessions and
authenticator enrollment. The member can enroll a new authenticator afterward.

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
