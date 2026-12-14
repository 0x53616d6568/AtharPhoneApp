# API contract

Base path: `/api/family/v1`. Same server as the public site
(`SITE_BASE + '/api/family/v1'` in the mobile app, where `SITE_BASE` is
`EXPO_PUBLIC_API_BASE` without the `/api/v1` suffix).

This contract mirrors `FamilyCommunityClient`
(`features/family-community/types.ts`). The mobile adapter implements these in
`features/family-community/client.ts`.

## Conventions

- **JSON only.** Requests and responses are `application/json; charset=utf-8`.
- **Success envelope.** Collections: `{ "data": [...], "meta": { ... } }`.
  Single objects and command results: `{ "data": { ... } }`. Commands with no
  payload return `204 No Content`.
- **Error envelope.** `{ "error": { "code": "...", "message": "..." } }` with an
  HTTP status, matching the public API (`src/lib/api.ts` → `apiError`).
  `message` is a developer message in English; the app never displays it, it
  maps `code` to a translated string.
- **IDs** are server-generated UUIDs (non-enumerable), except where a public
  reference is explicitly returned (`request.reference`).
- **Timestamps** are ISO 8601 UTC strings (`createdAt`, `updatedAt`, ...). The
  server is the only clock; clients never submit timestamps.
- **Localization.** User content is returned exactly as written and rendered
  raw. System labels (relationship labels, access reasons, reviewer notes) are
  returned in the member's saved locale when the record has one, otherwise
  Arabic; the app never machine-translates user text.
- **Pagination** is cursor based for posts and messages:
  `?limit=20&cursor=<opaque>` → `meta.next_cursor` (null on the last page).
  The MVP UI uses a simple "load more", not infinite scroll.
- **Idempotency.** Post creation carries `clientRequestId`, message sending
  carries `clientMessageId`; the server stores them with a unique index and
  returns the original object on retry instead of duplicating.
- **Optimistic concurrency** is not needed for the MVP; last-write-wins on
  conversation flags and preferences is acceptable.

## Authentication

The family API reuses the website's `sessions` mechanism but not its staff
cookie: `Authorization: Bearer <token>` for native app requests, and the
`athar_session` cookie for web requests. Bearer tokens are not sent
automatically by browsers, so mutation endpoints are CSRF-safe in native mode;
cookie mode relies on `SameSite=Lax` plus an `Origin` check on mutations.

All endpoints except `GET /access` and `POST /session` require a valid session.
A valid session without approved membership receives `403` with code
`ACCESS_REQUIRED` (except the access endpoints, which describe the state).

## Error codes

| HTTP | `code` | Meaning |
| --- | --- | --- |
| 400 | `invalid_parameter` | Malformed body/query |
| 401 | `unauthorized` | No or expired session |
| 403 | `ACCESS_REQUIRED` | Session valid, membership not approved |
| 403 | `MEMBERSHIP_SUSPENDED` | Membership suspended or revoked |
| 404 | `NOT_FOUND` | Object missing or not visible to this member |
| 405 | `method_not_allowed` | Wrong verb |
| 409 | `CONFLICT` | Duplicate request, archived conversation, blocked member, ... |
| 422 | `VALIDATION` | Semantic validation failed (empty body, bad relation, ...) |
| 429 | `rate_limited` | See `Retry-After` header |
| 500 | `server_error` | Unexpected failure |
| 503 | `maintenance` | Planned maintenance |

The mobile client maps `401/403` to its `ACCESS_REQUIRED` kind, `404` to
`NOT_FOUND`, `409` to `CONFLICT`, `400/422` to `VALIDATION`, and network
failures timeouts to `OFFLINE`.

---

## 1. Session

### `POST /session`

Signs a family member in (exact mechanism depends on the identity decision,
see [`security.md`](./security.md#identity)). For an MVP with email + password
managed by the institution:

```json
{ "email": "…", "password": "…" }
```

`200` → `{ "data": { "token": "…", "member": FamilyMember, "access": FamilyAccessState } }`

Rate limited like staff login (`login_attempts`, hashed IP). Never reveals
whether an email exists (`invalid credentials` for both cases).

### `GET /session`

`200` → `{ "data": { "member": FamilyMember, "access": FamilyAccessState } }`
or `401`.

### `DELETE /session`

Invalidates the bearer token / session row. `204`.

The app's `signIn()`/`signOut()` call these and then re-read the access state.

---

## 2. Access

### `GET /access`

Public. This is the only endpoint the gate uses.

- No session: `200` → `{ "data": { "status": "not_authenticated", "member": null, "request": null } }`
- Session, never applied:
  `{ "status": "not_started", "member": null, "request": null }`
- Session, request exists: `{ "status": "pending_review" | "needs_information" | "rejected", "member": null, "request": FamilyAccessRequest }`
- Approved: `{ "status": "approved", "member": FamilyMember, "request": null }`
- Suspended/revoked: `{ "status": "suspended" | "revoked", "member": FamilyMember | null, "request": null }`

**Secrecy rule:** the payload never contains other members, counts, group
names, posts or previews, whatever the state. Only the signed-in member's own
identity and request may appear.

### `POST /access/request`

`{ "relationshipType": "mother" | "father" | "sibling" | "spouse" | "child" | "relative" | "friend" | "other", "note"?: string }`

Creates (or re-opens) the member's single request. One open request per member:
a second call returns `409 CONFLICT`. `201` → `{ "data": FamilyAccessState }`
with `status: "pending_review"`. Requires a session (`401` otherwise).
Rate limit: 3 requests/day/account, 10/day/IP.

### `POST /access/information`

Same body. Only valid when `status = "needs_information"`; updates the request
(relationship, note) and returns it to `pending_review`.
`200` → `{ "data": FamilyAccessState }`. Otherwise `409`.

Validation: `relationshipType` must be one of the eight keys, `note` ≤ 1000
chars, no URL/phone/email patterns enforced as a soft warning in review (the
UI promises the minimum of data).

### `POST /access/withdraw` (recommended addition)

Withdraws a pending request. The UI does not expose it yet; add it only with a
UI change.

---

## 3. Snapshot (what `init()` loads)

### `GET /snapshot`

Returns everything the current member may see, so the app can render in one
round trip. Requires approved membership.

```json
{ "data": {
  "access": FamilyAccessState,
  "me": FamilyMember,
  "posts": FamilyPost[],
  "comments": { "<postId>": FamilyComment[] },
  "groups": FamilyGroup[],
  "conversations": FamilyConversation[],
  "conversationRequests": FamilyConversationRequest[],
  "messages": { "<conversationId>": FamilyMessage[] },
  "blocked": FamilyBlockedMember[],
  "preferences": FamilyPreferences,
  "directory": FamilyMember[]
} }
```

`network` is client-side only (the app sets it from connectivity); the server
never returns it. The demo's persisted snapshot has no counterpart here.
If the payload grows, split it: `GET /posts`, `GET /groups`, `GET /conversations`,
`GET /conversation-requests`, `GET /conversations/{id}/messages`,
`GET /blocked`, `GET /preferences`, `GET /directory` with the same shapes.

`comments` and `messages` are capped per conversation/post in the snapshot
(e.g. the latest 50); older pages load through the cursor endpoints.

---

## 4. Posts and comments

### `GET /posts?cursor=&limit=`

Visible posts only: `status = published`, audience `verified_community`, or a
group the member currently belongs to. The author always sees their own
`pending_review` posts (marked `status: "pending_review"`). Removed posts are
never returned. Order: `createdAt DESC, id DESC`.

`FamilyPost`:
```json
{ "id": "…", "author": FamilyMember, "title": "…", "body": "…",
  "audience": { "type": "verified_community" | "group", "groupId": "…", "groupName": "…" },
  "contentNote": "…", "createdAt": "…", "status": "published | pending_review | removed",
  "commentsCount": 3, "mine": true }
```

### `POST /posts`

```json
{ "body": "…", "title"?: "…", "audienceType": "verified_community" | "group",
  "groupId"?: "…", "contentNote"?: "…", "clientRequestId": "uuid" }
```

`201` → `{ "data": FamilyPost }` with `status: "pending_review"` (every post is
moderated before it appears to others; the UI already shows this state).
Validation: `body` 10–4000 chars after trim, `title` ≤ 120, `contentNote` ≤ 200,
`audienceType` required, `groupId` required and joined when `audienceType = group`,
no public option. Rate limit: 5 posts/day.

### `DELETE /posts/{postId}`

Author only (or moderator through the moderation endpoints). `204`. Soft
delete (`status: removed`, `removedAt`, `removedBy`). The UI warns that the
post and all its comments disappear for the member.

### `POST /posts/{postId}/comments`

`{ "body": "…" }` → `201` `{ "data": FamilyComment }`. Only on published posts
visible to the member; `body` 1–1000 chars. Rate limit: 20/day.

### `DELETE /posts/{postId}/comments/{commentId}`

Author of the comment only. `204`, soft delete.

---

## 5. Groups

### `GET /groups`

`FamilyGroup[]` for groups the member may see:
```json
{ "id": "…", "name": "…", "description": "…", "rules": ["…"],
  "joinPolicy": "approval_required" | "open_to_verified",
  "memberCount": 6, "members": FamilyMember[], "joinStatus": "none | pending | joined",
  "postCount": 12 }
```
Only groups the member belongs to return `members` and posts; a group the
member has not joined returns the description and rules only (the UI shows
"تظهر الوصية والقواعد فقط قبل الانضمام").

### `POST /groups/{groupId}/join`

`202` → `{ "data": { "joinStatus": "pending" } }` for `approval_required`, or
`{ "data": { "joinStatus": "joined" } }` for `open_to_verified`. `409` if already
joined or pending. Group moderators approve (staff moderation endpoints).

### `POST /groups/{groupId}/leave`

`204`. Sets the membership row to `left`. Content the member shared stays in
the group archive (the UI states this explicitly); the member loses access to
new group content. `409` if not a member.

### `GET /groups/{groupId}`

Detail used by the group screen, same shape as one item of `GET /groups`.

---

## 6. Directory and conversation requests

### `GET /directory`

Members the signed-in member may start a conversation with: approved,
not blocked in either direction, not already in a direct conversation, and
`discoverable = true` (the preference controls this). Returns
`FamilyMember[]` with display name and relationship only. No email, no phone.

### `POST /conversation-requests`

`{ "memberId": "…", "note"?: "…" }` → `201`
`{ "data": FamilyConversationRequest }` with `direction: "outgoing"`.
Rules: one pending request per pair, `409` if one exists or a conversation
already exists, `409` if blocked, `404` if the member is not in the directory,
note ≤ 500 chars. Rate limit: 10/day.

### `POST /conversation-requests/{requestId}/accept`

Recipient only (`404` for anyone else, to avoid leaking the request).
`200` → `{ "data": FamilyConversation }`; creates the conversation, marks the
request `accepted`.

### `POST /conversation-requests/{requestId}/decline`

Recipient only. `204`. The sender is never notified (the UI says a decline is
not announced).

### `POST /conversation-requests/{requestId}/block`

Convenience for the UI's "block instead of replying". Same as `/blocks`.

### `GET /conversation-requests`

Incoming and outgoing requests for the member, `FamilyConversationRequest[]`:
```json
{ "id": "…", "direction": "incoming | outgoing", "from": FamilyMember,
  "to"?: FamilyMember, "note"?: "…", "createdAt": "…" }
```

`from`/`to` expose only `displayName` and `relationship`, never contact data.

---

## 7. Conversations and messages

### `GET /conversations`

`FamilyConversation[]` where the member is a participant:
```json
{ "id": "…", "kind": "direct | group", "title": "…", "participants": FamilyMember[],
  "lastMessage": "…", "updatedAt": "…", "unread": 1, "muted": false,
  "archived": false, "groupId"?: "…" }
```
`participants` includes the member (the demo does). `title` is the other
member's display name for direct conversations, the group name for group ones.

### `GET /conversations/{conversationId}/messages?cursor=&limit=`

Paginated, oldest→newest within a page, ordered `createdAt DESC` overall
(reverse for display). `404` if not a participant.

`FamilyMessage`:
```json
{ "id": "…", "clientMessageId": "…", "conversationId": "…",
  "senderId": "…", "senderName": "…", "body": "…", "createdAt": "…",
  "status": "sent" }
```
`status` is `sent` from the server; `sending`/`failed` are client-only states.

### `POST /conversations/{conversationId}/messages`

`{ "body": "…", "clientMessageId": "uuid" }` → `201` `{ "data": FamilyMessage }`.
Rules: participant only, not archived (the UI refuses to write in an archived
conversation), not blocked, body 1–2000 chars. Idempotent on
`(senderId, clientMessageId)`: a retry returns the stored message with `200`.
Rate limit: 30/min, 300/day.

### `PATCH /conversations/{conversationId}`

`{ "muted"?: boolean, "archived"?: boolean }` → `200`
`{ "data": FamilyConversation }`. Per-member flags (`family_conversation_members`),
not global.

### `POST /conversations/{conversationId}/leave`

`204`. Marks the member as left; the conversation stays for the others. A
direct conversation with one remaining participant becomes read-only.
`409` for group conversations where leaving the group is the correct action.

### `POST /conversations/{conversationId}/read`

`{ "lastMessageId": "…" }` → `204`. Clears `unread`. (Needed for the unread
badge; the demo derives unread from seeded data.)

---

## 8. Reports, blocks, preferences

### `POST /reports`

```json
{ "targetType": "post | comment | message | member | group", "targetId": "…",
  "reasonCode": "harassment | privacy | impersonation | partisan | spam | other",
  "details"?: "…" }
```
`201` → `{ "data": { "id": "…", "receivedAt": "…" } }` (the receipt the UI shows).
The target must be visible to the reporter (`404` otherwise). `details` ≤ 2000.
The report is confidential: the reported member is never told. Rate limit:
10/day. Duplicate open reports on the same target return the existing receipt.

### `GET /blocks` / `POST /blocks` / `DELETE /blocks/{memberId}`

- `GET` → `FamilyBlockedMember[]` (`id`, `displayName`, `blockedAt`).
- `POST { "memberId": "…" }` → `201`; blocking hides the member's posts and
  prevents requests/messages in both directions; existing conversations become
  read-only for the blocker. `422` for self, `404` for unknown member.
- `DELETE` → `204` (unblock).

### `GET /preferences` / `PATCH /preferences`

```json
{ "notificationPreview": "generic | full", "discoverable": true,
  "push": true, "groupNotifications": true }
```
`PATCH` accepts a partial object and returns the full preferences. `push` and
`groupNotifications` are stored even if push delivery is not implemented yet;
the server must not lie to the client about delivery (the UI only shows toggles).

### `GET /guidelines`

Optional. The guidelines are static UI text today; if the institution wants to
edit them without an app release, serve them here as localized sections and
let the app fall back to the bundled text. Public (the gate links to them).

---

## 9. Never expose these to the real API

Demo-only methods of the adapter must not exist server-side:
`setDemoAccess`, `setNetwork`, `resetDemo`. `setNetwork` is device state, and
`setDemoAccess`/`resetDemo` manipulate the synthetic snapshot in AsyncStorage
(`family-community-demo-v2`). The real client must implement access changes
through `requestAccess`/`respondToInformation` only, and the UI never calls the
demo methods when `DEMO_MODE` is false.

## 10. Client method → endpoint map

| `FamilyCommunityClient` | Endpoint(s) |
| --- | --- |
| `init` | `GET /snapshot` (or the split GETs) |
| `signIn` | `POST /session` then `GET /access` |
| `signOut` | `DELETE /session` then `GET /access` |
| `requestAccess` | `POST /access/request` |
| `respondToInformation` | `POST /access/information` |
| `setDemoAccess` | **demo only** |
| `createPost` | `POST /posts` |
| `deletePost` | `DELETE /posts/{id}` |
| `addComment` | `POST /posts/{id}/comments` |
| `deleteComment` | `DELETE /posts/{id}/comments/{commentId}` |
| `requestToJoinGroup` | `POST /groups/{id}/join` |
| `leaveGroup` | `POST /groups/{id}/leave` |
| `acceptConversationRequest` | `POST /conversation-requests/{id}/accept` |
| `declineConversationRequest` | `POST /conversation-requests/{id}/decline` |
| `createConversationRequest` | `POST /conversation-requests` |
| `sendMessage` | `POST /conversations/{id}/messages` |
| `setConversationFlags` | `PATCH /conversations/{id}` |
| `leaveConversation` | `POST /conversations/{id}/leave` |
| `report` | `POST /reports` |
| `blockMember` | `POST /blocks` |
| `unblockMember` | `DELETE /blocks/{memberId}` |
| `setPreferences` | `PATCH /preferences` |
| `setNetwork` | **client only** |
| `resetDemo` | **demo only** |

## 11. Moderation (staff-side, separate from the app)

Moderators work through the website admin (staff session), not through the family API:

- review access requests (`approve`, `reject`, `needs_information`, `suspend`, `revoke`),
- review posts/comments (`publish`, `remove`),
- review group join requests,
- review reports (`open → reviewing → resolved | dismissed`) with a written outcome,
- read a reported conversation only under the access policy of
  [`security.md`](./security.md#moderation-access), every read logged.

These endpoints live under the staff-only admin surface (e.g.
`/api/admin/family/...` guarded by `requireUser` + a `family.moderate`
permission) and are out of scope for the mobile app, which only ever shows the
resulting state.
