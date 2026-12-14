# Frontend contract

What the mobile UI (`D:\athar phone app\athar-mobile`) expects from whatever
implements `FamilyCommunityClient`. The screens are already written against
this contract; a real adapter must satisfy it without UI changes.

## Plugging in a real client

`features/family-community/client.ts` is the single factory:

```ts
export function createFamilyClient(): FamilyCommunityClient {
  if (!shared) shared = new DemoFamilyCommunityClient();
  return shared;
}
```

Replace the demo instance with an HTTP implementation (e.g.
`HttpFamilyCommunityClient`) that talks to `/api/family/v1`
([`api.md`](./api.md)). Keep:

- `subscribe`/`getSnapshot`: the provider (`FamilyProvider.tsx`) uses them as
  an external store. After every mutation, notify subscribers with the new
  snapshot.
- `API_BASE` from `lib/api.ts`: the family base is
  `SITE_BASE + '/api/family/v1'` so the app follows `EXPO_PUBLIC_API_BASE`.
- Token storage: `expo-secure-store` on native, the site cookie on web. Never
  AsyncStorage for tokens (AsyncStorage caches the demo snapshot only).
- `DEMO_MODE` in `mock.ts` must be `false` in the real build. The demo panel
  (`DemoPanel`, "عرض تجريبي فقط — بيانات وهمية") and the `setDemoAccess`,
  `setNetwork`, `resetDemo` methods are dev-only and must not be reachable.

## Access states

`FamilyAccessStatus` is rendered by `FamilyGateScreen` / `FamilyAccessScreen`
and guarded by `PrivateGuard`:

| Status | UI |
| --- | --- |
| `not_authenticated` | Gate: explains the space, "تسجيل الدخول" |
| `not_started` | Access: join request form (relationship + optional note + consent) |
| `pending_review` | Access: status card, reference, "متابعة حالة الطلب" |
| `needs_information` | Access: editable form with the reviewer note |
| `approved` | Space: four tabs (Community, Groups, Messages, My Space) |
| `rejected` | Access: decision card with the reason, read-only |
| `suspended` | Access: suspension card ("العضوية موقوفة مؤقتاً") |
| `revoked` | Access: ended card ("انتهت العضوية بناءً على طلب العائلة") |

`PrivateGuard` redirects to `FamilyAccess`/`FamilyGate` whenever the state is
not `approved`. Never render the space on an optimistic state.

Server obligations:

- Return the exact strings above for `status`.
- `request.status` may be `pending_review | needs_information | rejected |
  suspended | revoked`; the UI shows `reviewerNote` only for
  `needs_information` and `rejected`.
- `request.reference` is displayed verbatim ("مرجع داخلي: {id}"); keep it short.
- `member` appears only when known; `relationship` is free text.

## Errors

The adapter throws `FamilyApiError` with one of
`ACCESS_REQUIRED | OFFLINE | NOT_FOUND | VALIDATION | CONFLICT`
(`mock.ts`), and screens switch on it with `isFamilyApiError`. Map HTTP errors
as described in [`api.md`](./api.md#error-codes):

- `401/403` → `ACCESS_REQUIRED` (the screen shows the gate/access redirect or
  an inline "ليست لديك صلاحية" message),
- no network / timeout → `OFFLINE` (banner + retry, no optimistic success),
- `404` → `NOT_FOUND`,
- `400/422` → `VALIDATION` (the message key of the field),
- `409` → `CONFLICT` (duplicate request, archived conversation, blocked...),
- `429` → `OFFLINE` is wrong; add a `RATE_LIMITED` kind in the adapter and show
  the generic retry message with `Retry-After`.

Error `message` values from the server are developer-facing English. The app
never displays them; it displays its own catalog strings. Do not put final
user-facing copy in the API.

## Offline behavior

- `snapshot.network` is client state (connectivity), never from the server.
- Messages carry `status: 'sending' | 'sent' | 'failed'`. The UI only marks a
  message `sent` after the server confirms, and shows "لم تُرسل" with retry on
  failure. Never fake a sent message while offline.
- No local cache of private content beyond the in-memory snapshot; do not write
  the real snapshot to AsyncStorage (the demo does: key
  `family-community-demo-v2`; remove that in the real client).
- The offline banner text promises: no shared cache, no send while offline.

## Localization

- Three locales: `ar` (default, RTL), `fr`, `en` (LTR). Direction is applied by
  the layout system (`Field`, logical properties); the API only returns data.
- All UI strings live in `lib/catalog.ts` keyed by Arabic source text;
  `translate()` falls back to Arabic for unknown keys.
- **User content is never translated**: member names, post bodies, messages,
  group names and rules are rendered raw through `UserText`.
- System labels sent by the server (relationship labels, reviewer notes,
  suspension reasons) may arrive as plain strings in the member's locale. The
  app passes them through `translate()`, which returns them unchanged if they
  are not keys. Prefer sending already-localized human copy for reviewer notes;
  relationship types are enum keys (`mother`, `father`, `sibling`, `spouse`,
  `child`, `relative`, `friend`, `other`) that the app localizes itself
  (`lib/strings.ts` → `relationCopy`).
- Darija is not available (pending human review); never send it.

## Data shape rules the UI relies on

- `FamilyMember` inside posts/messages includes the author's `displayName`;
  the UI never joins client-side.
- `mine` on posts decides whether delete controls appear; the server computes
  it from the session, the app never guesses.
- `commentsCount` is the number of *visible* comments.
- `audience.groupName` is shown in the post header; the server resolves it.
- `FamilyConversation.participants` includes the signed-in member.
- `FamilyConversation.unread` counts messages after `lastReadAt`.
- Requests expose `direction`; only `incoming` can be accepted/declined.
- Blocked list returns `displayName` and `blockedAt`.
- Empty collections are `[]` or `{}`, never `null` (the UI maps arrays
  directly).

## Feature flags (MVP)

Off by default, shown as disabled in the UI:

- Attachments in posts and messages ("غير مفعّلة بعد"). The composer shows no
  attachment button; the chat shows attachments as not enabled.
- Group chat creation from the app (groups are seeded by the institution;
  members join/leave only).
- Push notifications (`push`, `groupNotifications` preferences are stored but
  delivery is out of scope).
- Self-service account deletion/export (handled by the institution).

## Platforms

- **Web** (PWA-capable export): cookie session, same origin.
- **Native** (Expo Go / dev build): bearer token in secure storage; CORS must
  allow the app origin; no cookie reliance.
- Push, deep links and offline packaging are not part of this MVP.

## Accessibility

The UI targets WCAG 2.2 AA. Server-side implications:

- Keep `reviewerNote` and reason strings short enough to wrap gracefully at
  200% text size (no long unbroken tokens).
- `reference` ids are displayed with `user-select`/copy support in mind; avoid
  ambiguous characters (the `ATH-FAM-YYYY-NNNN` format is safe).
- Return stable ids for list virtualisation keys; nothing else is required.
