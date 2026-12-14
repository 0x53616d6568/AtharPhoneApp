# Data model

Proposed additions to `src/db/schema.ts` in `D:\athar\athar`, following the
existing conventions: `pgEnum` for closed sets, `serial` ids for staff-facing
records, `timestamptz` for times, `text` with defaults for optional strings,
named indexes `<table>_<columns>_idx`.

Private family objects use `uuid` primary keys (`gen_random_uuid()`) instead of
`serial`: they are exposed to many members, and sequential ids would leak volume
and invite enumeration. This is a deliberate, documented deviation.

Migration workflow (unchanged): edit the schema, run `npm run db:generate`,
review the generated SQL in `drizzle/`, run `npm run db:migrate`
(`scripts/migrate.ts`).

## Enums

```ts
export const familyAccessStatus = pgEnum("family_access_status",
  ["pending_review", "needs_information", "approved", "rejected", "suspended", "revoked"]);
export const familyContentStatus = pgEnum("family_content_status",
  ["published", "pending_review", "removed"]);
export const familyAudience = pgEnum("family_audience",
  ["verified_community", "group"]);
export const familyJoinPolicy = pgEnum("family_join_policy",
  ["approval_required", "open_to_verified"]);
export const familyGroupMemberStatus = pgEnum("family_group_member_status",
  ["pending", "joined", "left"]);
export const familyConversationKind = pgEnum("family_conversation_kind",
  ["direct", "group"]);
export const familyRequestStatus = pgEnum("family_request_status",
  ["pending", "accepted", "declined"]);
export const familyReportTarget = pgEnum("family_report_target",
  ["post", "comment", "message", "member", "group"]);
export const familyReportReason = pgEnum("family_report_reason",
  ["harassment", "privacy", "impersonation", "partisan", "spam", "other"]);
export const familyReportStatus = pgEnum("family_report_status",
  ["open", "reviewing", "resolved", "dismissed"]);
```

The app's `FamilyAccessStatus` adds `not_authenticated` and `not_started`,
which are *derived* states with no row (no session / session but no member and
no request). The `FamilyAccessRequest.status` DTO also carries `suspended` and
`revoked` from the member row; the DTO is composed server-side.

## Tables

```ts
export const familyMembers = pgTable("family_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  martyrId: integer("martyr_id").references(() => martyrs.id, { onDelete: "set null" }),
  displayName: text("display_name").notNull(),
  locale: text("locale").notNull().default("ar"), // ar | fr | en
  status: familyAccessStatus("status").notNull().default("pending_review"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  suspendedReason: text("suspended_reason").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
}, (t) => [
  index("family_members_status_idx").on(t.status),
  index("family_members_martyr_idx").on(t.martyrId),
]);

export const familyAccessRequests = pgTable("family_access_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  memberId: uuid("member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  status: familyAccessStatus("status").notNull().default("pending_review"),
  relationshipType: text("relationship_type").notNull(),
  note: text("note").notNull().default(""),
  reference: text("reference").notNull().unique(), // shown to the family: "ATH-FAM-2026-0001"
  reviewerNote: text("reviewer_note").notNull().default(""),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("family_access_requests_member_idx").on(t.memberId),
  index("family_access_requests_status_idx").on(t.status),
]);
// One open request per member, enforced in SQL:
// CREATE UNIQUE INDEX family_access_requests_open_idx ON family_access_requests (member_id)
//   WHERE status IN ('pending_review', 'needs_information');

export const familyGroups = pgTable("family_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  rules: text("rules").array().notNull().default([]),
  joinPolicy: familyJoinPolicy("join_policy").notNull().default("approval_required"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const familyGroupMembers = pgTable("family_group_members", {
  groupId: uuid("group_id").notNull().references(() => familyGroups.id, { onDelete: "cascade" }),
  memberId: uuid("member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"), // member | moderator
  status: familyGroupMemberStatus("status").notNull().default("joined"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.groupId, t.memberId] }),
  index("family_group_members_member_idx").on(t.memberId),
]);

export const familyPosts = pgTable("family_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorId: uuid("author_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  title: text("title").notNull().default(""),
  body: text("body").notNull(),
  audience: familyAudience("audience").notNull(),
  groupId: uuid("group_id").references(() => familyGroups.id, { onDelete: "cascade" }),
  contentNote: text("content_note").notNull().default(""),
  status: familyContentStatus("status").notNull().default("pending_review"),
  clientRequestId: uuid("client_request_id").notNull(),
  removedBy: integer("removed_by").references(() => users.id),
  removedAt: timestamp("removed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("family_posts_client_idx").on(t.authorId, t.clientRequestId),
  index("family_posts_created_idx").on(t.createdAt),
  index("family_posts_audience_idx").on(t.audience, t.createdAt),
  index("family_posts_group_idx").on(t.groupId, t.createdAt),
  index("family_posts_author_idx").on(t.authorId),
  index("family_posts_status_idx").on(t.status),
]);

export const familyComments = pgTable("family_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").notNull().references(() => familyPosts.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  status: familyContentStatus("status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("family_comments_post_idx").on(t.postId, t.createdAt),
  index("family_comments_author_idx").on(t.authorId),
]);

export const familyConversations = pgTable("family_conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: familyConversationKind("kind").notNull(),
  groupId: uuid("group_id").references(() => familyGroups.id, { onDelete: "set null" }),
  title: text("title").notNull().default(""), // empty = direct, derived from the other member
  lastMessage: text("last_message").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const familyConversationMembers = pgTable("family_conversation_members", {
  conversationId: uuid("conversation_id").notNull().references(() => familyConversations.id, { onDelete: "cascade" }),
  memberId: uuid("member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  muted: boolean("muted").notNull().default(false),
  archived: boolean("archived").notNull().default(false),
  lastReadAt: timestamp("last_read_at", { withTimezone: true }),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  leftAt: timestamp("left_at", { withTimezone: true }),
}, (t) => [
  primaryKey({ columns: [t.conversationId, t.memberId] }),
  index("family_conversation_members_member_idx").on(t.memberId),
]);

export const familyConversationRequests = pgTable("family_conversation_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  fromMemberId: uuid("from_member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  toMemberId: uuid("to_member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  note: text("note").notNull().default(""),
  status: familyRequestStatus("status").notNull().default("pending"),
  conversationId: uuid("conversation_id").references(() => familyConversations.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  respondedAt: timestamp("responded_at", { withTimezone: true }),
}, (t) => [
  index("family_conversation_requests_to_idx").on(t.toMemberId, t.status),
  index("family_conversation_requests_from_idx").on(t.fromMemberId, t.status),
]);
// One pending request per pair, enforced in SQL:
// CREATE UNIQUE INDEX family_conversation_requests_pending_idx
//   ON family_conversation_requests (least(from_member_id, to_member_id), greatest(from_member_id, to_member_id))
//   WHERE status = 'pending';

export const familyMessages = pgTable("family_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").notNull().references(() => familyConversations.id, { onDelete: "cascade" }),
  senderId: uuid("sender_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  clientMessageId: uuid("client_message_id").notNull(),
  removedAt: timestamp("removed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("family_messages_client_idx").on(t.senderId, t.clientMessageId),
  index("family_messages_conversation_idx").on(t.conversationId, t.createdAt),
]);

export const familyReports = pgTable("family_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  targetType: familyReportTarget("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  reasonCode: familyReportReason("reason_code").notNull(),
  details: text("details").notNull().default(""),
  status: familyReportStatus("status").notNull().default("open"),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  resolution: text("resolution").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("family_reports_status_idx").on(t.status, t.createdAt),
  index("family_reports_target_idx").on(t.targetType, t.targetId),
]);

export const familyBlocks = pgTable("family_blocks", {
  blockerId: uuid("blocker_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  blockedId: uuid("blocked_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.blockerId, t.blockedId] }),
  index("family_blocks_blocked_idx").on(t.blockedId),
]);

export const familyPreferences = pgTable("family_preferences", {
  memberId: uuid("member_id").primaryKey().references(() => familyMembers.id, { onDelete: "cascade" }),
  notificationPreview: text("notification_preview").notNull().default("generic"), // generic | full
  discoverable: boolean("discoverable").notNull().default(true),
  push: boolean("push").notNull().default(false),
  groupNotifications: boolean("group_notifications").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
```

## Relations summary

```text
users (staff) ── reviewed_by ── family_access_requests ── member_id ── family_members
martyrs ── martyr_id ── family_members
family_members ── author ── family_posts ── comments ── family_comments
family_groups ── group_members ── family_members
family_conversations ── conversation_members ── family_members
family_conversations ── messages ── family_messages
family_conversation_requests ── accepted ── family_conversations
family_members ── blocks ── family_members
family_members ── preferences
```

Member deletion (`ON DELETE CASCADE` from `family_members`) would silently
delete history for other members. **Do not hard-delete members.** Use the
`revoked` status and anonymize the identity fields after a deletion request
(see retention), so posts/messages remain attributable to "عضو سابق" without
personal data.

## Access-state resolution (server rule)

```
session?            no  → not_authenticated
member row?         no  → request row?  yes → request.status  | no → not_started
member.status = approved → approved
member.status = suspended | revoked → suspended | revoked
otherwise → member.status (pending_review | needs_information | rejected)
```

The API returns this composed state; the client renders it and never derives
it.

## Retention (proposed defaults, to be confirmed by the institution)

| Data | Active | After account deletion request |
| --- | --- | --- |
| Member identity | while active | anonymized within 30 days, except the audit trail |
| Posts/comments | until author or institution removes them | anonymized author, content kept for the group archive |
| Messages | while the conversation exists | anonymized sender, content kept for others |
| Conversation requests | 1 year after resolution | deleted |
| Blocks | until unblocked | deleted with the member |
| Reports | 3 years | kept (legal/moderation interest), reporter anonymized |
| Audit log | hash-chained, permanent | kept (integrity chain) |
| Backups | rolling 30 days | expire with the rolling window |

Exports: a member can request a copy of their data through the institution
(manual process in the MVP, no self-service export in the UI).

## Seed data

Development seeds must be clearly marked as synthetic: use a dedicated
`family_members.display_name` prefix or a `seeded` flag in the seed script, and
never import real family data. The app's demo fixtures live only in
`features/family-community/mock.ts` and AsyncStorage, never in the database.
