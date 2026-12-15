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

Families use the mobile app only: the website's `/family` page points there.
Administrators and editors import family creators on the website at
`/admin/family/accounts`. Staff review requests at `/admin/family` using the existing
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
the app. Photos and audio can be up to 6 MiB. MP4 or MOV videos can be up
to 18 MB and two minutes. Voice files retain the first two minutes. ClamAV
scans uploads before the service converts them to WebP, MP3 or MP4 and encrypts
them. ClamAV must be reachable for uploads to succeed.

Each family account gets 150 MB of successful file uploads in any rolling
24-hour period. The budget uses the original file sizes.
Deleting a memory does not refund its bytes. Tracking starts with uploads
accepted after the quota migration.

Sharing a memory gives authorized Foundation reviewers access to that specific
entry in the staff inbox. Members can stop sharing at any time. Shared memories
stay outside the public archive.

For assisted recovery, verify the member's identity and issue a code from the
approved review in the staff panel. Give the code only to that member. It
expires after 20 minutes and can be redeemed once from the mobile recovery
screen. Redemption replaces the password and revokes existing sessions and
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

## Family creators, codes and approvals

Only accounts imported by the Foundation can create a family. Each one creates
a single family, and each martyr has a single family. Everyone else registers
as a visitor and asks to join with the family's code. The creator or a deputy
accepts each request. Changing the code stops the old one at once.

### Family chat

Each family has one text chat, for approved members only. A new member sees
messages from the moment they joined, and a removed member loses access at once.
Members delete their own messages; the creator and deputies can delete any.
Messages are encrypted with the server's key and no staff endpoint reads them.
The app checks for new messages every five seconds while the chat is open.
There are no push notifications, photos or voice messages.

### Import the creators' file

Staff normally upload the file on the website, where they can also pick the
right martyr when several share a name. The command below does the same checks
from a terminal. Start from `templates/founders.csv`, or use an `.xlsx` file with the same
columns: `full_name`, `phone`, `email`, `martyr_name`, and optionally
`martyr_id`. French and Arabic column names also work. Limit: 500 rows.

```sh
# FAMILY_STAFF_KEY, FAMILY_API_URL and ATHAR_API_URL must be set.
npm run import:founders -- people.xlsx --actor 1                      # check only
npm run import:founders -- people.xlsx --actor 1 --apply              # refuses if anything is wrong
npm run import:founders -- people.xlsx --actor 1 --apply --continue   # skip unusable rows
```

| Row | Result |
| --- | --- |
| No name, or neither a valid phone nor a valid email | Skipped |
| Phone or email already used in the file or by an account | Skipped |
| Only a phone, or only an email | Created, with a warning |
| Martyr missing, unknown, or several with that name | Created, but no family until `POST /internal/founders/memorial` links the martyr |

Each account receives a 16-character activation code by SMS and email. It works
once and expires after 14 days. The holder enters it in the app and chooses a
password, so no password is ever sent. Staff can send a new code or get one to
hand over with `POST /internal/founders/activation`.

Messages stay queued until their channel is configured (see `.env.example`).
The SMS sender is a generic HTTP call: adapt `src/lib/delivery.ts` to the
provider's format.

### Staff clients

`POST /internal/founders/import` runs the same checks with `dryRun: true`, then
requires `acceptIssues: true` to continue past problems. The service trusts the
staff key, so the calling client must check the person's role (admin or editor).
