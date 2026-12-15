/**
 * Family community schema.
 *
 * This database is separate from the public archive: it never stores martyrs,
 * monuments, testimonies or staff accounts. Private objects use UUIDs (not
 * serial ids) because they are shared with many members and must not leak
 * volume or invite enumeration.
 */

import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/* ------------------------------------------------------------------ enums */

export const familyAccessStatus = pgEnum('family_access_status', [
  'pending_review',
  'needs_information',
  'approved',
  'rejected',
  'suspended',
  'revoked',
]);

export const familyContentStatus = pgEnum('family_content_status', [
  'published',
  'pending_review',
  'removed',
]);

export const familyAudience = pgEnum('family_audience', ['verified_community', 'group']);

export const familyJoinPolicy = pgEnum('family_join_policy', [
  'approval_required',
  'open_to_verified',
]);

export const familyGroupMemberStatus = pgEnum('family_group_member_status', [
  'pending',
  'joined',
  'left',
]);

export const familyConversationKind = pgEnum('family_conversation_kind', ['direct', 'group']);

export const familyRequestStatus = pgEnum('family_request_status', [
  'pending',
  'accepted',
  'declined',
]);

export const familyReportTarget = pgEnum('family_report_target', [
  'post',
  'comment',
  'message',
  'member',
  'group',
]);

export const familyReportReason = pgEnum('family_report_reason', [
  'harassment',
  'privacy',
  'impersonation',
  'partisan',
  'spam',
  'other',
]);

export const familyReportStatus = pgEnum('family_report_status', [
  'open',
  'reviewing',
  'resolved',
  'dismissed',
]);

/* ---------------------------------------------------------------- members */

export const familyMembers = pgTable(
  'family_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    displayName: text('display_name').notNull(),
    requiresReference: boolean('requires_reference').notNull().default(false),
    joinedThroughMemberId: uuid('joined_through_member_id').references((): AnyPgColumn => familyMembers.id, { onDelete: 'set null' }),
    loginKey: text('login_key').unique(),
    passwordHash: text('password_hash'),
    contactPhone: text('contact_phone'),
    /** Second sign-in key for imported accounts that have both a phone and an email. */
    emailKey: text('email_key').unique(),
    contactEmail: text('contact_email'),
    /** Granted only by a staff import: this account may create one family. */
    canCreateFamily: boolean('can_create_family').notNull().default(false),
    memorialPublicId: text('memorial_public_id'),
    relationship: text('relationship').notNull().default(''),
    locale: text('locale').notNull().default('ar'),
    status: familyAccessStatus('status').notNull().default('pending_review'),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    suspendedReason: text('suspended_reason').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
  },
  (t) => [index('family_members_status_idx').on(t.status)],
);

export const familyReferenceCodes = pgTable('family_reference_codes', {
  issuerId: uuid('issuer_id').primaryKey().references(() => familyMembers.id, { onDelete: 'cascade' }),
  codeHash: text('code_hash').notNull().unique(),
  memorialPublicId: text('memorial_public_id').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
});

/** One pending activation link per imported account. Only the token's hash is stored. */
export const familyActivations = pgTable('family_activations', {
  memberId: uuid('member_id').primaryKey().references(() => familyMembers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

/** Outgoing activation messages. The payload is encrypted, and erased once handled. */
export const familyDeliveries = pgTable('family_deliveries', {
  id: uuid('id').primaryKey(),
  memberId: uuid('member_id').notNull().references(() => familyMembers.id, { onDelete: 'cascade' }),
  channel: text('channel').notNull(), // email | sms
  payload: text('payload').notNull(),
  status: text('status').notNull().default('queued'), // queued | sent | failed | expired
  attempts: integer('attempts').notNull().default(0),
  dueAt: timestamp('due_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [index('family_deliveries_due_idx').on(t.status, t.dueAt), index('family_deliveries_member_idx').on(t.memberId)]);

/** Who imported what, without keeping the file or its contents. */
export const familyImportBatches = pgTable('family_import_batches', {
  id: uuid('id').primaryKey().defaultRandom(),
  actor: text('actor').notNull(),
  fileHash: text('file_hash').notNull(),
  total: integer('total').notNull(),
  created: integer('created').notNull(),
  skipped: integer('skipped').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/** One family per creator and per martyr. */
export const familyUnits = pgTable('family_units', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  memorialPublicId: text('memorial_public_id').notNull().unique(),
  creatorId: uuid('creator_id').notNull().unique().references(() => familyMembers.id, { onDelete: 'restrict' }),
  /** Keyed digest for lookup, plus an encrypted copy so the creator can read the code again. */
  codeHash: text('code_hash').notNull().unique(),
  codeSealed: text('code_sealed').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const familyUnitMembers = pgTable('family_unit_members', {
  unitId: uuid('unit_id').notNull().references(() => familyUnits.id, { onDelete: 'cascade' }),
  memberId: uuid('member_id').notNull().references(() => familyMembers.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('member'), // creator | deputy | member
  status: text('status').notNull().default('pending'), // pending | joined | declined | removed
  relationship: text('relationship').notNull(),
  requestedAt: timestamp('requested_at', { withTimezone: true }).notNull().defaultNow(),
  decidedAt: timestamp('decided_at', { withTimezone: true }),
}, t => [
  primaryKey({ columns: [t.unitId, t.memberId] }),
  uniqueIndex('family_unit_members_one_family_idx').on(t.memberId).where(sql`${t.status} in ('pending', 'joined')`),
]);

/** Family chat. The body is encrypted, and deleting a message erases its row. */
export const familyUnitMessages = pgTable('family_unit_messages', {
  id: uuid('id').primaryKey(),
  unitId: uuid('unit_id').notNull().references(() => familyUnits.id, { onDelete: 'cascade' }),
  senderId: uuid('sender_id').notNull().references(() => familyMembers.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  clientMessageId: uuid('client_message_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
}, t => [
  uniqueIndex('family_unit_messages_client_idx').on(t.senderId, t.clientMessageId),
  index('family_unit_messages_unit_idx').on(t.unitId, t.createdAt),
]);

export const familyMemories = pgTable('family_memories', {
  id: uuid('id').primaryKey().defaultRandom(),
  memberId: uuid('member_id').notNull().references(() => familyMembers.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  sharedAt: timestamp('shared_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [index('family_memories_member_idx').on(t.memberId, t.createdAt)]);

export const familyMemoryMedia = pgTable('family_memory_media', {
  memoryId: uuid('memory_id').primaryKey().references(() => familyMemories.id, { onDelete: 'cascade' }),
  mime: text('mime').notNull(),
  ciphertext: text('ciphertext').notNull(),
});

export const familyMediaUploads = pgTable('family_media_uploads', {
  id: uuid('id').primaryKey().defaultRandom(),
  memberId: uuid('member_id').notNull().references(() => familyMembers.id, { onDelete: 'cascade' }),
  bytes: integer('bytes').notNull(),
  uploadedAt: timestamp('uploaded_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [index('family_media_uploads_member_time_idx').on(t.memberId, t.uploadedAt)]);

export const familyRecoveryGrants = pgTable('family_recovery_grants', {
  memberId: uuid('member_id').primaryKey().references(() => familyMembers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const familyFactors = pgTable('family_factors', {
  memberId: uuid('member_id').primaryKey().references(() => familyMembers.id, { onDelete: 'cascade' }),
  secret: text('secret').notNull(),
  enabled: boolean('enabled').notNull().default(false),
  lastStep: integer('last_step').notNull().default(-1),
  recoveryHashes: text('recovery_hashes').array().notNull().default([]),
});

export const familySessions = pgTable(
  'family_sessions',
  {
    id: text('id').primaryKey(), // sha256 of the bearer token
    memberId: uuid('member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('family_sessions_member_idx').on(t.memberId)],
);

export const familyAccessRequests = pgTable(
  'family_access_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    status: familyAccessStatus('status').notNull().default('pending_review'),
    relationshipType: text('relationship_type').notNull(),
    memorialPublicId: text('memorial_public_id'),
    note: text('note').notNull().default(''),
    reference: text('reference').notNull().unique(),
    reviewerNote: text('reviewer_note').notNull().default(''),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('family_access_requests_member_idx').on(t.memberId),
    index('family_access_requests_status_idx').on(t.status),
  ],
);

/* ----------------------------------------------------------------- groups */

export const familyGroups = pgTable('family_groups', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  rules: text('rules').array().notNull().default([]),
  joinPolicy: familyJoinPolicy('join_policy').notNull().default('approval_required'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const familyGroupMembers = pgTable(
  'family_group_members',
  {
    groupId: uuid('group_id')
      .notNull()
      .references(() => familyGroups.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    role: text('role').notNull().default('member'), // member | moderator
    status: familyGroupMemberStatus('status').notNull().default('joined'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.groupId, t.memberId] }),
    index('family_group_members_member_idx').on(t.memberId),
  ],
);

/* ----------------------------------------------------------------- content */

export const familyPosts = pgTable(
  'family_posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    authorId: uuid('author_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    title: text('title').notNull().default(''),
    body: text('body').notNull(),
    audience: familyAudience('audience').notNull(),
    groupId: uuid('group_id').references(() => familyGroups.id, { onDelete: 'cascade' }),
    contentNote: text('content_note').notNull().default(''),
    status: familyContentStatus('status').notNull().default('pending_review'),
    clientRequestId: uuid('client_request_id').notNull(),
    removedAt: timestamp('removed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('family_posts_client_idx').on(t.authorId, t.clientRequestId),
    index('family_posts_created_idx').on(t.createdAt),
    index('family_posts_audience_idx').on(t.audience, t.createdAt),
    index('family_posts_group_idx').on(t.groupId, t.createdAt),
    index('family_posts_author_idx').on(t.authorId),
    index('family_posts_status_idx').on(t.status),
  ],
);

export const familyComments = pgTable(
  'family_comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    postId: uuid('post_id')
      .notNull()
      .references(() => familyPosts.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    status: familyContentStatus('status').notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('family_comments_post_idx').on(t.postId, t.createdAt),
    index('family_comments_author_idx').on(t.authorId),
  ],
);

/* ----------------------------------------------------------- conversations */

export const familyConversations = pgTable('family_conversations', {
  id: uuid('id').primaryKey().defaultRandom(),
  kind: familyConversationKind('kind').notNull(),
  groupId: uuid('group_id').references(() => familyGroups.id, { onDelete: 'set null' }),
  title: text('title').notNull().default(''),
  lastMessage: text('last_message').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const familyConversationMembers = pgTable(
  'family_conversation_members',
  {
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => familyConversations.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    muted: boolean('muted').notNull().default(false),
    archived: boolean('archived').notNull().default(false),
    lastReadAt: timestamp('last_read_at', { withTimezone: true }),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
    leftAt: timestamp('left_at', { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.conversationId, t.memberId] }),
    index('family_conversation_members_member_idx').on(t.memberId),
  ],
);

export const familyConversationRequests = pgTable(
  'family_conversation_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    fromMemberId: uuid('from_member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    toMemberId: uuid('to_member_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    note: text('note').notNull().default(''),
    status: familyRequestStatus('status').notNull().default('pending'),
    conversationId: uuid('conversation_id').references(() => familyConversations.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    respondedAt: timestamp('responded_at', { withTimezone: true }),
  },
  (t) => [
    index('family_conversation_requests_to_idx').on(t.toMemberId, t.status),
    index('family_conversation_requests_from_idx').on(t.fromMemberId, t.status),
  ],
);

export const familyMessages = pgTable(
  'family_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => familyConversations.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    clientMessageId: uuid('client_message_id').notNull(),
    removedAt: timestamp('removed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('family_messages_client_idx').on(t.senderId, t.clientMessageId),
    index('family_messages_conversation_idx').on(t.conversationId, t.createdAt),
  ],
);

/* --------------------------------------------------------------- safety */

export const familyReports = pgTable(
  'family_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reporterId: uuid('reporter_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    targetType: familyReportTarget('target_type').notNull(),
    targetId: uuid('target_id').notNull(),
    reasonCode: familyReportReason('reason_code').notNull(),
    details: text('details').notNull().default(''),
    status: familyReportStatus('status').notNull().default('open'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    resolution: text('resolution').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('family_reports_status_idx').on(t.status, t.createdAt),
    index('family_reports_target_idx').on(t.targetType, t.targetId),
  ],
);

export const familyBlocks = pgTable(
  'family_blocks',
  {
    blockerId: uuid('blocker_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    blockedId: uuid('blocked_id')
      .notNull()
      .references(() => familyMembers.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.blockerId, t.blockedId] }), index('family_blocks_blocked_idx').on(t.blockedId)],
);

export const familyPreferences = pgTable('family_preferences', {
  memberId: uuid('member_id')
    .primaryKey()
    .references(() => familyMembers.id, { onDelete: 'cascade' }),
  notificationPreview: text('notification_preview').notNull().default('generic'),
  discoverable: boolean('discoverable').notNull().default(true),
  push: boolean('push').notNull().default(false),
  groupNotifications: boolean('group_notifications').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/* -------------------------------------------------------- audit + limits */

/**
 * Hash-chained audit trail for every staff action on family data, mirroring
 * the public site's audit_log. Content is never stored here: ids, actions and
 * short reasons only.
 */
export const familyAuditLog = pgTable(
  'family_audit_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    actorId: text('actor_id').notNull().default(''),
    actorKind: text('actor_kind').notNull().default('staff'), // staff | member | system
    action: text('action').notNull(),
    entity: text('entity').notNull().default(''),
    entityId: text('entity_id').notNull().default(''),
    summary: text('summary').notNull().default(''),
    prevHash: text('prev_hash').notNull().default(''),
    hash: text('hash').notNull(),
  },
  (t) => [uniqueIndex('family_audit_hash_idx').on(t.hash), index('family_audit_at_idx').on(t.at)],
);

export const familyRateHits = pgTable(
  'family_rate_hits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bucket: text('bucket').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('family_rate_hits_idx').on(t.bucket, t.at)],
);
