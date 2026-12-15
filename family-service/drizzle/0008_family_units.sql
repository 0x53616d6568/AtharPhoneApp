CREATE TABLE "family_activations" (
	"member_id" uuid PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "family_activations_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "family_deliveries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"member_id" uuid NOT NULL,
	"channel" text NOT NULL,
	"payload" text NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"due_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_import_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor" text NOT NULL,
	"file_hash" text NOT NULL,
	"total" integer NOT NULL,
	"created" integer NOT NULL,
	"skipped" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_unit_members" (
	"unit_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"relationship" text NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "family_unit_members_unit_id_member_id_pk" PRIMARY KEY("unit_id","member_id")
);
--> statement-breakpoint
CREATE TABLE "family_units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"memorial_public_id" text NOT NULL,
	"creator_id" uuid NOT NULL,
	"code_hash" text NOT NULL,
	"code_sealed" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_units_memorial_public_id_unique" UNIQUE("memorial_public_id"),
	CONSTRAINT "family_units_creator_id_unique" UNIQUE("creator_id"),
	CONSTRAINT "family_units_code_hash_unique" UNIQUE("code_hash")
);
--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "email_key" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "contact_email" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "can_create_family" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "family_activations" ADD CONSTRAINT "family_activations_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_deliveries" ADD CONSTRAINT "family_deliveries_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_unit_members" ADD CONSTRAINT "family_unit_members_unit_id_family_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."family_units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_unit_members" ADD CONSTRAINT "family_unit_members_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_units" ADD CONSTRAINT "family_units_creator_id_family_members_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."family_members"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "family_deliveries_due_idx" ON "family_deliveries" USING btree ("status","due_at");--> statement-breakpoint
CREATE INDEX "family_deliveries_member_idx" ON "family_deliveries" USING btree ("member_id");--> statement-breakpoint
CREATE UNIQUE INDEX "family_unit_members_one_family_idx" ON "family_unit_members" USING btree ("member_id") WHERE "family_unit_members"."status" in ('pending', 'joined');--> statement-breakpoint
ALTER TABLE "family_members" ADD CONSTRAINT "family_members_email_key_unique" UNIQUE("email_key");