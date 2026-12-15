CREATE TABLE "family_reference_codes" (
	"issuer_id" uuid PRIMARY KEY NOT NULL,
	"code_hash" text NOT NULL,
	"memorial_public_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "family_reference_codes_code_hash_unique" UNIQUE("code_hash")
);
--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "requires_reference" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "joined_through_member_id" uuid;--> statement-breakpoint
ALTER TABLE "family_reference_codes" ADD CONSTRAINT "family_reference_codes_issuer_id_family_members_id_fk" FOREIGN KEY ("issuer_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_members" ADD CONSTRAINT "family_members_joined_through_member_id_family_members_id_fk" FOREIGN KEY ("joined_through_member_id") REFERENCES "public"."family_members"("id") ON DELETE set null ON UPDATE no action;