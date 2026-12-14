CREATE TYPE "public"."family_access_status" AS ENUM('pending_review', 'needs_information', 'approved', 'rejected', 'suspended', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."family_audience" AS ENUM('verified_community', 'group');--> statement-breakpoint
CREATE TYPE "public"."family_content_status" AS ENUM('published', 'pending_review', 'removed');--> statement-breakpoint
CREATE TYPE "public"."family_conversation_kind" AS ENUM('direct', 'group');--> statement-breakpoint
CREATE TYPE "public"."family_group_member_status" AS ENUM('pending', 'joined', 'left');--> statement-breakpoint
CREATE TYPE "public"."family_join_policy" AS ENUM('approval_required', 'open_to_verified');--> statement-breakpoint
CREATE TYPE "public"."family_report_reason" AS ENUM('harassment', 'privacy', 'impersonation', 'partisan', 'spam', 'other');--> statement-breakpoint
CREATE TYPE "public"."family_report_status" AS ENUM('open', 'reviewing', 'resolved', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."family_report_target" AS ENUM('post', 'comment', 'message', 'member', 'group');--> statement-breakpoint
CREATE TYPE "public"."family_request_status" AS ENUM('pending', 'accepted', 'declined');--> statement-breakpoint
CREATE TABLE "family_access_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" uuid NOT NULL,
	"status" "family_access_status" DEFAULT 'pending_review' NOT NULL,
	"relationship_type" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"reference" text NOT NULL,
	"reviewer_note" text DEFAULT '' NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_access_requests_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
CREATE TABLE "family_audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"actor_id" text DEFAULT '' NOT NULL,
	"actor_kind" text DEFAULT 'staff' NOT NULL,
	"action" text NOT NULL,
	"entity" text DEFAULT '' NOT NULL,
	"entity_id" text DEFAULT '' NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"prev_hash" text DEFAULT '' NOT NULL,
	"hash" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_blocks" (
	"blocker_id" uuid NOT NULL,
	"blocked_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_blocks_blocker_id_blocked_id_pk" PRIMARY KEY("blocker_id","blocked_id")
);
--> statement-breakpoint
CREATE TABLE "family_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"status" "family_content_status" DEFAULT 'published' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_conversation_members" (
	"conversation_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"muted" boolean DEFAULT false NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	"last_read_at" timestamp with time zone,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone,
	CONSTRAINT "family_conversation_members_conversation_id_member_id_pk" PRIMARY KEY("conversation_id","member_id")
);
--> statement-breakpoint
CREATE TABLE "family_conversation_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"from_member_id" uuid NOT NULL,
	"to_member_id" uuid NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"status" "family_request_status" DEFAULT 'pending' NOT NULL,
	"conversation_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "family_conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "family_conversation_kind" NOT NULL,
	"group_id" uuid,
	"title" text DEFAULT '' NOT NULL,
	"last_message" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_group_members" (
	"group_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"status" "family_group_member_status" DEFAULT 'joined' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_group_members_group_id_member_id_pk" PRIMARY KEY("group_id","member_id")
);
--> statement-breakpoint
CREATE TABLE "family_groups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"rules" text[] DEFAULT '{}' NOT NULL,
	"join_policy" "family_join_policy" DEFAULT 'approval_required' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_name" text NOT NULL,
	"relationship" text DEFAULT '' NOT NULL,
	"locale" text DEFAULT 'ar' NOT NULL,
	"status" "family_access_status" DEFAULT 'pending_review' NOT NULL,
	"verified_at" timestamp with time zone,
	"suspended_reason" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "family_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversation_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"body" text NOT NULL,
	"client_message_id" uuid NOT NULL,
	"removed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"body" text NOT NULL,
	"audience" "family_audience" NOT NULL,
	"group_id" uuid,
	"content_note" text DEFAULT '' NOT NULL,
	"status" "family_content_status" DEFAULT 'pending_review' NOT NULL,
	"client_request_id" uuid NOT NULL,
	"removed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_preferences" (
	"member_id" uuid PRIMARY KEY NOT NULL,
	"notification_preview" text DEFAULT 'generic' NOT NULL,
	"discoverable" boolean DEFAULT true NOT NULL,
	"push" boolean DEFAULT false NOT NULL,
	"group_notifications" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_rate_hits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bucket" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reporter_id" uuid NOT NULL,
	"target_type" "family_report_target" NOT NULL,
	"target_id" uuid NOT NULL,
	"reason_code" "family_report_reason" NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"status" "family_report_status" DEFAULT 'open' NOT NULL,
	"reviewed_at" timestamp with time zone,
	"resolution" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"member_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "family_access_requests" ADD CONSTRAINT "family_access_requests_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_blocks" ADD CONSTRAINT "family_blocks_blocker_id_family_members_id_fk" FOREIGN KEY ("blocker_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_blocks" ADD CONSTRAINT "family_blocks_blocked_id_family_members_id_fk" FOREIGN KEY ("blocked_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_comments" ADD CONSTRAINT "family_comments_post_id_family_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."family_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_comments" ADD CONSTRAINT "family_comments_author_id_family_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversation_members" ADD CONSTRAINT "family_conversation_members_conversation_id_family_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."family_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversation_members" ADD CONSTRAINT "family_conversation_members_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversation_requests" ADD CONSTRAINT "family_conversation_requests_from_member_id_family_members_id_fk" FOREIGN KEY ("from_member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversation_requests" ADD CONSTRAINT "family_conversation_requests_to_member_id_family_members_id_fk" FOREIGN KEY ("to_member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversation_requests" ADD CONSTRAINT "family_conversation_requests_conversation_id_family_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."family_conversations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_conversations" ADD CONSTRAINT "family_conversations_group_id_family_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."family_groups"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_group_members" ADD CONSTRAINT "family_group_members_group_id_family_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."family_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_group_members" ADD CONSTRAINT "family_group_members_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_messages" ADD CONSTRAINT "family_messages_conversation_id_family_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."family_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_messages" ADD CONSTRAINT "family_messages_sender_id_family_members_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_posts" ADD CONSTRAINT "family_posts_author_id_family_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_posts" ADD CONSTRAINT "family_posts_group_id_family_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."family_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_preferences" ADD CONSTRAINT "family_preferences_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_reports" ADD CONSTRAINT "family_reports_reporter_id_family_members_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_sessions" ADD CONSTRAINT "family_sessions_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "family_access_requests_member_idx" ON "family_access_requests" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "family_access_requests_status_idx" ON "family_access_requests" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "family_audit_hash_idx" ON "family_audit_log" USING btree ("hash");--> statement-breakpoint
CREATE INDEX "family_audit_at_idx" ON "family_audit_log" USING btree ("at");--> statement-breakpoint
CREATE INDEX "family_blocks_blocked_idx" ON "family_blocks" USING btree ("blocked_id");--> statement-breakpoint
CREATE INDEX "family_comments_post_idx" ON "family_comments" USING btree ("post_id","created_at");--> statement-breakpoint
CREATE INDEX "family_comments_author_idx" ON "family_comments" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "family_conversation_members_member_idx" ON "family_conversation_members" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "family_conversation_requests_to_idx" ON "family_conversation_requests" USING btree ("to_member_id","status");--> statement-breakpoint
CREATE INDEX "family_conversation_requests_from_idx" ON "family_conversation_requests" USING btree ("from_member_id","status");--> statement-breakpoint
CREATE INDEX "family_group_members_member_idx" ON "family_group_members" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "family_members_status_idx" ON "family_members" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "family_messages_client_idx" ON "family_messages" USING btree ("sender_id","client_message_id");--> statement-breakpoint
CREATE INDEX "family_messages_conversation_idx" ON "family_messages" USING btree ("conversation_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "family_posts_client_idx" ON "family_posts" USING btree ("author_id","client_request_id");--> statement-breakpoint
CREATE INDEX "family_posts_created_idx" ON "family_posts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "family_posts_audience_idx" ON "family_posts" USING btree ("audience","created_at");--> statement-breakpoint
CREATE INDEX "family_posts_group_idx" ON "family_posts" USING btree ("group_id","created_at");--> statement-breakpoint
CREATE INDEX "family_posts_author_idx" ON "family_posts" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "family_posts_status_idx" ON "family_posts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "family_rate_hits_idx" ON "family_rate_hits" USING btree ("bucket","at");--> statement-breakpoint
CREATE INDEX "family_reports_status_idx" ON "family_reports" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "family_reports_target_idx" ON "family_reports" USING btree ("target_type","target_id");--> statement-breakpoint
CREATE INDEX "family_sessions_member_idx" ON "family_sessions" USING btree ("member_id");