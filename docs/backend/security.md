# Security and privacy

This document states the security properties the family space promises in the
UI, and what the backend must do to keep them true. The app copy is the source
of truth for the promises; nothing here may weaken them.

## Identity

**Open decision.** The website's auth is staff-only today: `users` with
`admin | editor | reviewer` roles, password login, TOTP for admins, 8-hour
sessions in the `sessions` table. The app's gate says families use "the same
website session, no second account, no new password" — that must become true
before the family API ships, or the copy must change.

Recommended shape:

- A family identity is a `family_members` row with its own login (email +
  password managed by the institution, or an external identity provider).
- A `sessions` row (reused table) can belong either to a staff user or to a
  family member. Add a discriminator: `sessions.family_member_id` nullable, and
  make `user_id` nullable; a check constraint requires exactly one.
- Never give family accounts a staff `users.role`. Staff roles are the only
  path to the admin surface; family membership must never map to `admin`,
  `editor` or `reviewer`.
- Staff can be family members too (a Foundation employee related to a martyr),
  but then they hold two separate identities with separate sessions, and the
  family data is only reachable through the family identity. `family_members.user_id`
  exists only to record the link for review, never for authorization.

Passwords: the same crypto as staff auth (`hashPassword`/`verifyPassword` in
`src/lib/crypto.ts`), rate-limited through `login_attempts` with hashed IPs.
No password in logs, never echoed back.

## Sessions and tokens

- Web: `athar_session` cookie, `httpOnly`, `SameSite=Lax`, `Secure` in
  production, 8 hours, server-side revocation (`DELETE /session`).
- Native app: opaque bearer token stored on the device in `expo-secure-store`
  (Keychain/Keystore), never in AsyncStorage or logs. Same `sessions` row,
  same expiry and revocation.
- Rotate tokens on sign-in; invalidate all sessions of a member when an
  access status moves to `suspended`/`revoked`.
- CSRF: bearer tokens are not attached automatically. Cookie mode must verify
  the `Origin` header on every mutation (same-origin site only).
- CORS: the family API allows exactly the app origin(s), never `*`, and only
  with `Authorization`, no cookies wildcard.

## Authorization

Every request is checked in this order, server-side:

1. Valid session (else `401`).
2. Member row exists and `status = approved` (else `403 ACCESS_REQUIRED`
   with the composed state available on `GET /access`).
3. Object-level permission: the member is the author, a participant, a group
   member, the request recipient, etc. Objects the member cannot see return
   `404`, not `403`, so ids cannot be probed.

Rules:

- **The gate leaks nothing.** `GET /access` returns only the caller's own
  state. No global counts, no member list, no group or post previews in any
  state, including `approved` (the snapshot is the approved surface).
- **No client-side authority.** The app never sends its assumed status; the
  server derives it from rows. The demo's `setDemoAccess` has no counterpart.
- **Audience filtering is server-side.** A post with `audience = group` is
  only returned to current members of that group.
- **Blocks are symmetric filters** applied by the server on posts, directory,
  requests and messages.
- **Suspended/revoked members** cannot read or write family content; their
  sessions are invalidated.

## Moderation access

The app says, and the backend must honour:

> "قد يطّلع المشرفون المخوّلون على المحادثات عند الضرورة ووفق سياسة الإشراف.
> لا ندّعي تشفيراً طرفاً لطرف."

Policy:

- Access is limited to staff with the `family.moderate` permission
  (recommended: granted to `reviewer` and `admin`, never to `editor` by default).
- Moderators can read a conversation only when (a) there is a report
  referencing it or a participant, or (b) there is a safety or legal
  necessity recorded in writing, or (c) the institution is fulfilling a
  legal obligation. Curiosity is not a reason.
- Every read of family content by staff is logged in `audit_log`: actor, action
  `family.conversation.read`, entity `family_conversation`, entity id, and a
  `details.reason` plus the report id when applicable. The hash chain of the
  existing audit log must stay intact.
- Moderation actions (approve/reject/suspend, publish/remove, report outcome)
  are logged with the same discipline and are visible to admins.
- There is **no end-to-end encryption** and none may be claimed. Messages are
  encrypted in transit (TLS) and at rest (database and backups encrypted by the
  hosting provider). If E2EE is ever built and independently reviewed, the copy
  changes first, not after.

## Data minimization

What the family flow collects: display name, relationship type, optional note,
the posts/comments/messages they write, preferences, report texts. That's it.

- No ID documents, no address, no phone number, no email in the family UI
  (the UI says "لا نطلب صور بطاقة هوية في الواجهة" and "لا نطلبه هنا").
  Verification happens through the institution, off-app, if needed at all.
- IP addresses are stored hashed (`hashIp`), as the public site already does.
- No third-party analytics, no advertising identifiers, no trackers.
- Content is never used for model training or marketing (the app states it;
  treat it as a contractual constraint, not a preference).
- Logs must never contain message bodies, post bodies, notes or tokens.
  Log ids, statuses and timings only.

## Consent

- The request form states that membership is manual and can require
  clarification; the consent checkbox is recorded (`consentAt`,
  `consentVersion` on the access request, same pattern as `testimonies`).
- Consent for privacy preferences is revocable at any time through
  `PATCH /preferences`.
- Public archive submission is a **separate** consent on the website
  (`testimonies.consentScope`); the family API must never create a public
  testimony or copy family content into the public record.
- Withdrawal: leaving groups/conversations, unblocking, changing
  discoverability, and requesting account deletion through the institution.
  The UI text already explains that leaving does not delete what was shared
  in a group archive.

## Rate limits and abuse

Use the existing `rate_hits`/`login_attempts` patterns; return `429` with
`Retry-After`.

| Action | Limit |
| --- | --- |
| Sign-in attempts | existing staff limits (per email + hashed IP) |
| Access request / information | 3/day/account, 10/day/IP |
| Post creation | 5/day |
| Comments | 20/day |
| Conversation requests | 10/day |
| Messages | 30/minute, 300/day |
| Reports | 10/day |

Additional measures:

- Blocks and reports are always available, even against a member with a
  different access status (`family_report_target` covers member and group).
- The recipient of a conversation request can accept, decline or block. A
  decline is never announced to the sender (the UI promises this); the API
  returns `204` without notifying.
- Report text is confidential and never shown to the reported member. The
  report does not auto-delete content; moderators decide (the UI states it).
- No public counters, no ranking, no likes: there is nothing to game.

## Threat notes

| Threat | Mitigation |
| --- | --- |
| Stranger enumerates members or posts through the gate | Gate returns only the caller's own state; 404 for invisible objects; no counts anywhere |
| Forged client access state | Server derives state per request; client has no authority field |
| IDOR on posts/messages | Object-level checks in one helper; uuid ids; 404 masking |
| Harassment through unsolicited messaging | Conversation requests required; accept/decline/block; block filters both directions |
| Re-sharing private content outside | No bulk export in the app; copy warnings in guidelines; screenshots cannot be prevented (do not claim they can) |
| Malicious uploads | Attachments feature-flagged off in MVP; when enabled: allow-list MIME, size caps, re-encode images, strip EXIF, malware scan, private bucket with signed short-lived URLs |
| Staff snooping | Permission-gated, reason-required, audited reads; hash-chained audit log |
| Token theft on device | Bearer tokens only in secure storage, short expiry, revocation on status change |
| Redis-style cache leakage | Do not cache private payloads in shared caches; `Cache-Control: private, no-store` on family responses |
| SQL injection | Drizzle parameterized queries only |
| CSRF | Bearer mode immune; cookie mode Origin check + SameSite |

## Response headers

`Cache-Control: private, no-store` and `Vary: Authorization, Cookie` on every
family response. No `Access-Control-Allow-Origin: *`. No content in error
messages that reveals whether a member or object exists.

## Audit log actions (naming)

Reuse `audit_log` with a `family.` prefix rather than a second table:

```
family.member.approve | family.member.reject | family.member.needs_information
family.member.suspend | family.member.revoke
family.post.publish | family.post.remove | family.comment.remove
family.group.join.approve | family.group.join.reject
family.report.resolve | family.report.dismiss
family.conversation.read   (moderator access, details.reason required)
```

`actorId`/`actorEmail` are the staff actor. The affected family member id goes
in `entity_id` or `details.memberId`; never store display names or content in
the audit summary.
