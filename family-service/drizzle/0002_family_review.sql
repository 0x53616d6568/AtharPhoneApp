CREATE TABLE "family_memories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "family_access_requests" ADD COLUMN "memorial_public_id" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "contact_phone" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "memorial_public_id" text;--> statement-breakpoint
ALTER TABLE "family_memories" ADD CONSTRAINT "family_memories_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "family_memories_member_idx" ON "family_memories" USING btree ("member_id","created_at");