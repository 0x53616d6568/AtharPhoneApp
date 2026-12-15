# مساحة العائلات — Backend Handoff

This folder specifies the server side of the private family community
("مساحة العائلات") that the mobile app already implements as UI only.

The mobile app in this repository renders every screen against a typed adapter
(`features/family-community/types.ts` → `FamilyCommunityClient`) and ships a
synthetic demo implementation (`features/family-community/mock.ts`). Nothing in
the app is real: no membership is verified, no message is sent, no post is
moderated. This handoff defines what a real backend must provide so the demo
adapter can be replaced without touching the screens.

## Documents

| File | Contents |
| --- | --- |
| [`api.md`](./api.md) | HTTP contract, endpoint by endpoint, mapped to the client interface |
| [`data-model.md`](./data-model.md) | Drizzle/Postgres tables, enums, indexes, relations, retention |
| [`security.md`](./security.md) | Identity, authorization, moderation access, privacy, audit, threats |
| [`frontend-contract.md`](./frontend-contract.md) | What the mobile UI expects: states, errors, offline, i18n, feature flags |

## Target stack

- Next.js (App Router) + Drizzle ORM + PostgreSQL, the same codebase as the
  public site (`D:\athar\athar`).
- The public API convention already in use is `GET /api/v1/...` with
  `{ data, meta, links }` envelopes and `{ error: { code, message } }` errors
  (`src/lib/api.ts`). The family API follows the same envelope style under a
  separate, authenticated namespace: `/api/family/v1/...`.
- Existing infrastructure to reuse: `sessions`/`users` (staff auth), `audit_log`
  (hash-chained), `rate_hits`, `notifications` (outbox), file storage for public
  records.

## Hard requirements (product, not implementation detail)

1. **The public gate leaks nothing.** Before approval, the API may return the
   access state and general explanations only. No member names, group names,
   post previews, counts, or metadata about the private area.
2. **Server decides access.** The client never derives or caches an "approved"
   state. Every response is filtered by the server-side membership check.
3. **Manual review.** Membership is granted by the institution after a manual
   relationship check. It is never automatic, and the API can always say
   `needs_information`.
4. **First contact is a request.** A member can only message another member
   after the recipient accepts a conversation request. No unsolicited threads.
5. **No public audience in the private composer.** Public archive submission is
   the existing separate testimony journey on the website, with explicit
   consent and editorial review.
6. **No end-to-end encryption claim.** Messages are protected in transit and at
   rest, but authorised moderators may access them when policy requires. The
   app copy says exactly this; the backend must not contradict it.
   The family chat (one per family) is encrypted at rest with the server's key,
   and no staff page or endpoint reads it.
7. **Minimum data.** No ID documents, addresses or phone numbers are collected
   in the app flow. Relationship type plus an optional note is the request.
8. **No AI training, no marketing.** Family content must never feed model
   training or marketing, and retention periods are published.

## Open product decisions (need an owner before implementation)

These cannot be answered by the mobile app alone:

- **Who is a family member?** The current `users` table is staff-only
  (`admin | editor | reviewer`, password + TOTP for admins). The gate copy
  promises "same session as the website, no second account and no new
  password", but the website has no family-facing accounts yet. Options:
  (a) add a `family` identity table linked to an existing public auth provider,
  (b) extend `users` with a `family` role (couples staff auth and family auth in
  one table), or (c) integrate an external identity provider. Recommendation:
  a separate `family_members` table with its own session/token, sharing only
  the `sessions` mechanism, so staff roles never become a path into family
  data. See [`security.md`](./security.md#identity).
- **Who moderates?** Reuse the `reviewer` role with a new
  `family.moderate` permission, or a dedicated role. Recommendation: new
  permission on existing roles, not a new role enum value, to keep the staff
  surface small.
- **Which martyr(s) does a family link to?** Requests must reference a
  `martyrs.id` (the institution's records), or be triaged without one.
  Recommendation: optional reference at request time, required before approval.

## What is intentionally NOT specified here

- Native app shell, PWA manifest and push delivery infrastructure.
- Attachment storage for the private space (feature-flagged off in the MVP; the
  UI shows attachments as not enabled).
- Darja localization (pending human review).
- Legal consent text versions (the UI says texts are drafts pending the
  Foundation's legal review).
